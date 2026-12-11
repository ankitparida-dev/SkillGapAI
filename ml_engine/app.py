import sys
import json
import os
import joblib
import pandas as pd
import pdfplumber
import re
from sklearn.metrics.pairwise import cosine_similarity
import warnings

warnings.filterwarnings("ignore", category=UserWarning)

from modules.parser import extract_skills
from modules.gap_analyzer import analyze_skill_gap, generate_roadmap

def custom_skill_tokenizer(text):
    return [skill.strip().lower() for skill in text.split(';')]

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_DIR = os.path.join(BASE_DIR, 'models')

def extract_text_from_pdf(pdf_path):
    text = ""
    try:
        with pdfplumber.open(pdf_path) as pdf:
            for page in pdf.pages:
                text += page.extract_text() or ""
    except Exception as e:
        print(f"Error reading PDF: {e}", file=sys.stderr)
    return text.lower()

def normalize_role_text(text: str) -> str:
    cleaned = re.sub(r"\b(junior|mid-level|mid|senior|sr|jr|lead|principal|intern)\b", "", text.lower())
    cleaned = re.sub(r"[^a-z0-9\s/+-]", " ", cleaned)
    return re.sub(r"\s+", " ", cleaned).strip()

def extract_skills_from_text(text: str, known_skills: list) -> list:
    text_lower = text.lower()
    found = []
    for skill in known_skills:
        s_clean = str(skill).strip()
        if not s_clean:
            continue
        pattern = r"(?<!\w)" + re.escape(s_clean.lower()) + r"(?!\w)"
        if re.search(pattern, text_lower):
            found.append(s_clean)
    return sorted(set(found), key=str.lower)

def main():
    try:
        pdf_path = sys.argv[1]
        github_skills = json.loads(sys.argv[2]) if len(sys.argv) > 2 else []
        target_role = sys.argv[3].strip() if len(sys.argv) > 3 else ""
        jd_pdf_path = sys.argv[4] if len(sys.argv) > 4 else "none"

        # 1. Read JD First (if provided)
        jd_text = ""
        if jd_pdf_path != "none" and os.path.exists(jd_pdf_path):
            print(f"📄 Reading JD from: {jd_pdf_path}", file=sys.stderr)
            jd_text = extract_text_from_pdf(jd_pdf_path)

        # 2. Extract Resume Skills
        with open(pdf_path, 'rb') as f:
            resume_skills = extract_skills(f)

        if not resume_skills and not github_skills:
            print(json.dumps({"error": "No skills detected"}))
            sys.exit(0)

        combined_skills = list(set([s.lower() for s in resume_skills] + [s.lower() for s in github_skills]))
        resume_set = {s.lower() for s in combined_skills}

        # 3. Load Models
        tfidf_vectorizer = joblib.load(os.path.join(MODEL_DIR, 'tfidf_vectorizer.pkl'))
        roles_tfidf_matrix = joblib.load(os.path.join(MODEL_DIR, 'roles_tfidf_matrix.pkl'))
        roles_df = joblib.load(os.path.join(MODEL_DIR, 'roles_processed.pkl'))

        # 4. Detect if target role exists in dataset
        raw_role = target_role.strip() if target_role else ""
        norm_query = normalize_role_text(raw_role)
        
        exact_mask = roles_df["base_devtype"].astype(str).str.lower().str.strip() == raw_role.lower()
        contains_mask = (
            norm_query != "" and 
            roles_df["base_devtype"].astype(str).apply(lambda r: norm_query in normalize_role_text(r))
        )
        in_dataset = bool(exact_mask.any() or contains_mask.any())

        # 5. Compute closest catalog matches via TF-IDF
        query_text = f"{raw_role} {jd_text}".strip()
        
        if query_text:
            q_vec = tfidf_vectorizer.transform([query_text])
            scores = cosine_similarity(q_vec, roles_tfidf_matrix)[0]
        else:
            # Fallback to resume skills if no JD and no target role
            q_vec = tfidf_vectorizer.transform(["; ".join(combined_skills)])
            scores = cosine_similarity(q_vec, roles_tfidf_matrix)[0]
            
        top_indices = scores.argsort()[::-1][:3]

        closest_matches = []
        for idx in top_indices:
            row = roles_df.iloc[idx]
            req_skills = [s.strip() for s in str(row["top_required_skills"]).split(",") if s.strip()]
            missing_for_cat = [s for s in req_skills if s.lower() not in resume_set]
            
            # Generate roadmap for this catalog role
            gap = analyze_skill_gap(combined_skills, req_skills)
            missing_lower = [skill.lower() for skill in gap["missing_skills"]]
            roadmap = generate_roadmap(missing_lower)
            if not roadmap and missing_lower:
                for i, skill in enumerate(missing_lower[:4]):
                    roadmap.append({"week": i + 1, "topic": f"Master {str(skill).title()}", "skill": str(skill).title()})

            boosted_score = min(0.98, 0.35 + (float(scores[idx]) * 1.3))
            
            closest_matches.append({
                "role": row["base_devtype"],
                "score": round(boosted_score * 100, 2),
                "role_gaps": missing_for_cat,
                "roadmap": roadmap
            })

        # 6. Extract JD-specific skills for custom/unseen roles
        known_skills_list = [str(s).lower().strip() for s in roles_df['top_required_skills'].str.split(';').explode().unique() if str(s) != 'nan']
        jd_skills = extract_skills_from_text(jd_text, known_skills_list) if jd_text else []
        
        if jd_skills:
            matched_jd_skills = [s for s in jd_skills if s.lower() in resume_set]
            missing_jd_skills = [s for s in jd_skills if s.lower() not in resume_set]
            jd_match_pct = round((len(matched_jd_skills) / len(jd_skills)) * 100, 2) if jd_skills else 0
        else:
            matched_jd_skills = []
            missing_jd_skills = closest_matches[0]["role_gaps"] if closest_matches else []
            jd_match_pct = closest_matches[0]["score"] if closest_matches else 0

        # 7. Build Final Response
        primary_match = closest_matches[0] if closest_matches else None

        response_data = {
            "status": "success",
            "ats_score": int(primary_match["score"]) if primary_match else 0,
            "match_score": int(primary_match["score"]) if primary_match else 0,
            "matched_role": raw_role or (primary_match["role"] if primary_match else "General Technical Role"),
            "inDataset": in_dataset,
            "closestCatalogRole": primary_match["role"] if primary_match else None,
            "top_recommendations": closest_matches,
            "skills_found": combined_skills,
            "github_verified": [s for s in combined_skills if s in github_skills],
            "skill_gaps": primary_match["role_gaps"] if primary_match else missing_jd_skills,
            "roadmap": primary_match["roadmap"] if primary_match else [],
            "jd_match_score": jd_match_pct,
            "jd_missing_skills": missing_jd_skills,
            "jd_required_skills": jd_skills
        }

        print(json.dumps(response_data))

    except Exception as e:
        print(json.dumps({"error": str(e)}), file=sys.stderr)
        sys.exit(1)

if __name__ == "__main__":
    main()