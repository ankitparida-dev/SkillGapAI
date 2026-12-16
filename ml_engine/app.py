import sys
import json
import os
import joblib
import pandas as pd
import pdfplumber
import re
from sklearn.metrics.pairwise import cosine_similarity
from scipy.sparse import vstack
import warnings

warnings.filterwarnings("ignore", category=UserWarning)

from modules.parser import extract_skills
from modules.gap_analyzer import analyze_skill_gap, generate_roadmap
from modules.dataset_expander import add_new_role_to_dataset, is_technical_role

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

def extract_role_from_jd(jd_text: str, roles_records: list) -> str:
    if not jd_text:
        return ""
    
    header = jd_text[:200].lower()
    
    for row in roles_records:
        role_name = str(row.get('base_devtype', '')).lower().strip()
        clean_role = re.sub(r'\b(junior|mid-level|mid|senior|sr|jr|lead|principal|intern)\b', '', role_name).strip()
        clean_role = re.sub(r'\s+', ' ', clean_role)
        if not clean_role:
            continue
        if clean_role in header:
            return role_name
    
    title_keywords = [
        ("software development engineer", "Software Development Engineer"),
        ("software engineer", "Software Engineer"),
        ("sde", "Software Development Engineer"),
        ("data analyst", "Data Analyst"),
        ("data scientist", "Data Scientist"),
        ("machine learning", "Machine Learning Engineer"),
        ("frontend", "Frontend Developer"),
        ("front end", "Frontend Developer"),
        ("backend", "Backend Developer"),
        ("back end", "Backend Developer"),
        ("full stack", "Full Stack Developer"),
        ("fullstack", "Full Stack Developer"),
        ("devops", "DevOps Engineer"),
        ("site reliability", "Site Reliability Engineer"),
        ("cloud engineer", "Cloud Engineer"),
        ("security engineer", "Security Engineer"),
        ("mobile developer", "Mobile Developer"),
        ("ios developer", "iOS Developer"),
        ("android developer", "Android Developer"),
        ("product manager", "Product Manager"),
        ("ux designer", "UX Designer"),
        ("qa engineer", "QA Engineer"),
    ]
    
    for keyword, role in title_keywords:
        if keyword in header:
            return role
    
    lines = [l.strip() for l in jd_text.split('\n') if l.strip()]
    if lines:
        return lines[0]
    
    return ""


def add_persisted_roles(roles_records, roles_tfidf_matrix, tfidf_vectorizer):
    roles_csv_path = os.path.join(BASE_DIR, 'data', 'processed', 'roles.csv')
    if not os.path.exists(roles_csv_path):
        return roles_records, roles_tfidf_matrix

    persisted_roles = pd.read_csv(roles_csv_path)
    known_roles = {
        str(row.get('base_devtype', '')).strip().casefold()
        for row in roles_records
    }
    new_records = []
    for row in persisted_roles.to_dict('records'):
        role_name = str(row.get('base_devtype', '')).strip()
        if not role_name or role_name.casefold() in known_roles:
            continue
        known_roles.add(role_name.casefold())
        new_records.append(row)

    if new_records:
        role_texts = [
            f"{row.get('base_devtype', '')} {row.get('top_required_skills', '')}"
            for row in new_records
        ]
        roles_tfidf_matrix = vstack([
            roles_tfidf_matrix,
            tfidf_vectorizer.transform(role_texts)
        ])
        roles_records.extend(new_records)

    return roles_records, roles_tfidf_matrix


def get_known_skills(roles_df, skills_csv_path=None):
    skills = {
        skill.strip().lower()
        for value in roles_df['top_required_skills'].fillna('')
        for skill in re.split(r'[,;]', str(value))
        if skill.strip()
    }
    if skills_csv_path is None:
        return sorted(skills)
    if os.path.exists(skills_csv_path):
        skills_df = pd.read_csv(skills_csv_path)
        skill_column = 'skill_name' if 'skill_name' in skills_df.columns else skills_df.columns[0]
        skills.update(
            str(skill).strip().lower()
            for skill in skills_df[skill_column].dropna()
            if str(skill).strip()
        )
    return sorted(skills)


def main():
    try:
        pdf_path = sys.argv[1]
        github_skills = json.loads(sys.argv[2]) if len(sys.argv) > 2 else []
        target_role = sys.argv[3].strip() if len(sys.argv) > 3 else ""
        jd_pdf_path = sys.argv[4] if len(sys.argv) > 4 else "none"

        tfidf_vectorizer = joblib.load(os.path.join(MODEL_DIR, 'tfidf_vectorizer.pkl'))
        roles_tfidf_matrix = joblib.load(os.path.join(MODEL_DIR, 'roles_tfidf_matrix.pkl'))
        roles_df = joblib.load(os.path.join(MODEL_DIR, 'roles_processed.pkl'))
        roles_records = roles_df.to_dict('records')
        roles_records, roles_tfidf_matrix = add_persisted_roles(
            roles_records, roles_tfidf_matrix, tfidf_vectorizer
        )

        jd_text = ""
        if jd_pdf_path != "none" and os.path.exists(jd_pdf_path):
            jd_text = extract_text_from_pdf(jd_pdf_path)
            jd_role = extract_role_from_jd(jd_text, roles_records)
            if not target_role and jd_role:
                target_role = jd_role

        with open(pdf_path, 'rb') as f:
            resume_skills = extract_skills(f)

        if not resume_skills and not github_skills:
            print(json.dumps({"error": "No skills detected"}))
            sys.exit(0)

        raw_combined = [str(s).lower().strip() for s in resume_skills] + [str(s).lower().strip() for s in github_skills]
        unique_skills_lower = list(set(raw_combined))
        resume_set = set(unique_skills_lower)
        formatted_skills = [s.title() for s in unique_skills_lower]

        known_skills_list = get_known_skills(
            roles_df, os.path.join(BASE_DIR, 'data', 'processed', 'skills.csv')
        )
        jd_skills = extract_skills_from_text(jd_text, known_skills_list) if jd_text else []

        raw_role = target_role.strip()
        forced_idx = None
        in_dataset = False
        
        for i, row in enumerate(roles_records):
            row_role = str(row.get('base_devtype', '')).lower().strip()
            if row_role == raw_role.lower():
                forced_idx = i
                in_dataset = True
                break

        query_text = f"{raw_role} {jd_text}".strip()
        if query_text:
            q_vec = tfidf_vectorizer.transform([query_text])
        else:
            q_vec = tfidf_vectorizer.transform(["; ".join(unique_skills_lower)])

        all_scores = cosine_similarity(q_vec, roles_tfidf_matrix)[0]
        all_ranked = list(enumerate(all_scores))
        all_ranked.sort(key=lambda x: x[1], reverse=True)

        top_matches = []
        added_names = set()
        
        if forced_idx is not None:
            target_name = roles_records[forced_idx]['base_devtype']
            top_matches.append((forced_idx, 1.0))
            added_names.add(target_name)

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
        
        for i, (idx, score) in enumerate(top_matches):
            row = roles_records[idx]
            
            if jd_skills and i == 0:
                req_skills_raw = jd_skills
            else:
                req_skills_raw = [s.strip().lower() for s in str(row["top_required_skills"]).split(",") if s.strip()]
            
            # 🚨 SPLIT combined skills like "html/css" or "html / css" into separate items
            expanded_req_skills = []
            for skill in req_skills_raw:
                parts = re.split(r'\s*[/;&|]\s*', skill)
                for part in parts:
                    part = part.strip().lower()
                    if part:
                        expanded_req_skills.append(part)
            
            # 🚨 Check if skill is found in resume_set or as substring
            missing_for_cat = []
            for skill in expanded_req_skills:
                if skill in resume_set:
                    continue
                if any(skill in s for s in resume_set):
                    continue
                missing_for_cat.append(skill.title())
            
            missing_for_cat = sorted(list(set(missing_for_cat)))
            
            total_required = len(expanded_req_skills)
            matched_count = total_required - len(missing_for_cat)
            skill_match_ratio = (matched_count / total_required) if total_required > 0 else 0
            
            gap = analyze_skill_gap(unique_skills_lower, expanded_req_skills)
            missing_lower = [skill.lower() for skill in gap["missing_skills"]]
            roadmap = generate_roadmap(missing_lower, target_role=row["base_devtype"])
            
            if not roadmap and missing_lower:
                for w, skill in enumerate(missing_lower[:4]):
                    roadmap.append({"week": w + 1, "topic": f"Master {str(skill).title()}", "skill": str(skill).title()})

            # 🚨 SCORING LOGIC
            tfidf_score = min(0.98, 0.35 + (float(score) * 1.3)) * 100
            
            if i == 0:
                final_score = round((tfidf_score * 0.4) + (skill_match_ratio * 100 * 0.6), 2)
            elif i == 1:
                base_score = round((tfidf_score * 0.7) + (skill_match_ratio * 100 * 0.3), 2)
                if len(closest_matches) > 0:
                    top_score = closest_matches[0]["score"]
                    final_score = min(top_score - 5, base_score)
                else:
                    final_score = base_score
            else:
                base_score = round((tfidf_score * 0.7) + (skill_match_ratio * 100 * 0.3), 2)
                if len(closest_matches) > 0:
                    top_score = closest_matches[0]["score"]
                    final_score = min(top_score - 10, base_score)
                else:
                    final_score = base_score
            
            final_score = round(max(30.0, min(98.0, final_score)), 2)
            
            closest_matches.append({
                "role": row["base_devtype"],
                "score": final_score,
                "role_gaps": missing_for_cat,
                "roadmap": roadmap
            })

        primary_match = closest_matches[0] if closest_matches else None
        out_of_domain = bool(raw_role and not in_dataset and not is_technical_role(raw_role))
        if jd_text and raw_role and is_technical_role(raw_role):
            saved = add_new_role_to_dataset(
                raw_role,
                jd_skills,
                primary_match["roadmap"] if primary_match else []
            )
            if not saved:
                raise RuntimeError(f"Unable to save job-description data for role '{raw_role}'")

        if jd_skills:
            matched_jd_skills = [s for s in jd_skills if s in resume_set]
            missing_jd_skills = [s for s in jd_skills if s not in resume_set]
            jd_match_pct = round((len(matched_jd_skills) / len(jd_skills)) * 100, 2) if jd_skills else 0
        else:
            matched_jd_skills = []
            missing_jd_skills = closest_matches[0]["role_gaps"] if closest_matches else []
            jd_match_pct = closest_matches[0]["score"] if closest_matches else 0

        response_data = {
            "status": "success",
            "ats_score": int(primary_match["score"]) if primary_match else 0,
            "match_score": int(primary_match["score"]) if primary_match else 0,
            "matched_role": raw_role or (primary_match["role"] if primary_match else "General Technical Role"),
            "inDataset": in_dataset,
            "outOfDomain": out_of_domain,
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