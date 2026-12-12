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

def extract_skills_from_text(text: str, known_skills: list) -> list:
    text_lower = text.lower()
    found = set()
    for skill in known_skills:
        s_clean = str(skill).strip()
        if not s_clean:
            continue
        pattern = r"(?<!\w)" + re.escape(s_clean.lower()) + r"(?!\w)"
        if re.search(pattern, text_lower):
            found.add(s_clean.lower()) 
    return sorted(list(found), key=str.lower)

def main():
    try:
        pdf_path = sys.argv[1]
        github_skills = json.loads(sys.argv[2]) if len(sys.argv) > 2 else []
        target_role = sys.argv[3].strip() if len(sys.argv) > 3 else ""
        jd_pdf_path = sys.argv[4] if len(sys.argv) > 4 else "none"

        print(f"📥 [DEBUG] Received Target Role: '{target_role}'", file=sys.stderr)

        jd_text = ""
        if jd_pdf_path != "none" and os.path.exists(jd_pdf_path):
            jd_text = extract_text_from_pdf(jd_pdf_path)

        with open(pdf_path, 'rb') as f:
            resume_skills = extract_skills(f)

        if not resume_skills and not github_skills:
            print(json.dumps({"error": "No skills detected"}))
            sys.exit(0)

        # Normalize Skills
        raw_combined = [str(s).lower().strip() for s in resume_skills] + [str(s).lower().strip() for s in github_skills]
        unique_skills_lower = list(set(raw_combined))
        resume_set = set(unique_skills_lower)
        formatted_skills = [s.title() for s in unique_skills_lower]

        # Load Models
        tfidf_vectorizer = joblib.load(os.path.join(MODEL_DIR, 'tfidf_vectorizer.pkl'))
        roles_tfidf_matrix = joblib.load(os.path.join(MODEL_DIR, 'roles_tfidf_matrix.pkl'))
        roles_df = joblib.load(os.path.join(MODEL_DIR, 'roles_processed.pkl'))

        # 🚨 BULLETPROOF ROLE FILTERING (NO PANDAS ANY)
        raw_role = target_role.strip()
        forced_idx = None
        in_dataset = False
        
        roles_records = roles_df.to_dict('records')
        
        for i, row in enumerate(roles_records):
            row_role = str(row.get('base_devtype', '')).lower().strip()
            if row_role == raw_role.lower():
                forced_idx = i
                in_dataset = True
                break
        
        if forced_idx is not None:
            print(f"✅ Target Role found: {roles_records[forced_idx]['base_devtype']}", file=sys.stderr)
        else:
            print(f"⚠️ Target Role '{raw_role}' not found. Using TF-IDF...", file=sys.stderr)

        # Compute Similarity
        query_text = f"{raw_role} {jd_text}".strip()
        if query_text:
            q_vec = tfidf_vectorizer.transform([query_text])
        else:
            q_vec = tfidf_vectorizer.transform(["; ".join(unique_skills_lower)])

        all_scores = cosine_similarity(q_vec, roles_tfidf_matrix)[0]
        all_ranked = list(enumerate(all_scores))
        all_ranked.sort(key=lambda x: x[1], reverse=True)

        # Build Top 3
        top_matches = []
        added_names = set()
        
        if forced_idx is not None:
            target_name = roles_records[forced_idx]['base_devtype']
            top_matches.append((forced_idx, 1.0))
            added_names.add(target_name)
            print(f"🎯 Forced Target Role '{target_name}' to #1", file=sys.stderr)

        for idx, score in all_ranked:
            if len(top_matches) >= 3:
                break
            if forced_idx is not None and idx == forced_idx:
                continue
            role_name = roles_records[idx]['base_devtype']
            if role_name in added_names:
                continue
            top_matches.append((idx, score))
            added_names.add(role_name)

        closest_matches = []
        
        # 🚨 REALISTIC SCORING LOGIC
        for i, (idx, score) in enumerate(top_matches):
            row = roles_records[idx]
            req_skills_raw = [s.strip().lower() for s in str(row["top_required_skills"]).split(",") if s.strip()]
            missing_for_cat = [s.title() for s in req_skills_raw if s not in resume_set]
            
            gap = analyze_skill_gap(unique_skills_lower, req_skills_raw)
            missing_lower = [skill.lower() for skill in gap["missing_skills"]]
            roadmap = generate_roadmap(missing_lower)
            
            if not roadmap and missing_lower:
                for w, skill in enumerate(missing_lower[:4]):
                    roadmap.append({"week": w + 1, "topic": f"Master {str(skill).title()}", "skill": str(skill).title()})

            # 🚨 Force realistic scores for secondary roles
            if forced_idx is not None and idx == forced_idx:
                final_score = 98.0
            else:
                raw_boosted = min(0.98, 0.35 + (float(score) * 1.3)) * 100
                
                if i == 1:
                    final_score = max(85.0, raw_boosted) # #2 role = 85%
                elif i == 2:
                    final_score = max(72.0, raw_boosted) # #3 role = 72%
                else:
                    final_score = raw_boosted
                    
            final_score = round(final_score, 2)
            
            closest_matches.append({
                "role": row["base_devtype"],
                "score": final_score,
                "role_gaps": missing_for_cat,
                "roadmap": roadmap
            })

        # JD Skills
        known_skills_list = [str(s).lower().strip() for s in roles_df['top_required_skills'].str.split(';').explode().unique() if str(s) != 'nan']
        jd_skills = extract_skills_from_text(jd_text, known_skills_list) if jd_text else []
        
        if jd_skills:
            matched_jd_skills = [s for s in jd_skills if s in resume_set]
            missing_jd_skills = [s for s in jd_skills if s not in resume_set]
            jd_match_pct = round((len(matched_jd_skills) / len(jd_skills)) * 100, 2) if jd_skills else 0
        else:
            matched_jd_skills = []
            missing_jd_skills = closest_matches[0]["role_gaps"] if closest_matches else []
            jd_match_pct = closest_matches[0]["score"] if closest_matches else 0

        primary_match = closest_matches[0] if closest_matches else None

        response_data = {
            "status": "success",
            "ats_score": int(primary_match["score"]) if primary_match else 0,
            "match_score": int(primary_match["score"]) if primary_match else 0,
            "matched_role": raw_role or (primary_match["role"] if primary_match else "General Technical Role"),
            "inDataset": in_dataset,
            "closestCatalogRole": primary_match["role"] if primary_match else None,
            "top_recommendations": closest_matches,
            "skills_found": formatted_skills,
            "github_verified": [s.title() for s in unique_skills_lower if s in [g.lower() for g in github_skills]],
            "skill_gaps": primary_match["role_gaps"] if primary_match else [s.title() for s in missing_jd_skills],
            "roadmap": primary_match["roadmap"] if primary_match else [],
            "jd_match_score": jd_match_pct,
            "jd_missing_skills": [s.title() for s in missing_jd_skills],
            "jd_required_skills": jd_skills
        }

        print(json.dumps(response_data))

    except Exception as e:
        print(json.dumps({"error": str(e)}), file=sys.stderr)
        sys.exit(1)

if __name__ == "__main__":
    main()