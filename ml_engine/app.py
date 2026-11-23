import sys
import json
import os
import joblib
import pandas as pd
from sklearn.metrics.pairwise import cosine_similarity
import warnings

warnings.filterwarnings("ignore", category=UserWarning)

from modules.parser import extract_skills
from modules.gap_analyzer import analyze_skill_gap, generate_roadmap

def custom_skill_tokenizer(text):
    return [skill.strip().lower() for skill in text.split(';')]

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_DIR = os.path.join(BASE_DIR, 'models')

def main():
    try:
        pdf_path = sys.argv[1]
        github_skills = json.loads(sys.argv[2]) if len(sys.argv) > 2 else []
        target_role = sys.argv[3].strip().lower() if len(sys.argv) > 3 else ""

        with open(pdf_path, 'rb') as f:
            resume_skills = extract_skills(f)

        if not resume_skills and not github_skills:
            print(json.dumps({"error": "No skills detected"}))
            sys.exit(0)

        combined_skills = list(set([s.lower() for s in resume_skills] + [s.lower() for s in github_skills]))

        # Load Models
        tfidf_vectorizer = joblib.load(os.path.join(MODEL_DIR, 'tfidf_vectorizer.pkl'))
        roles_tfidf_matrix = joblib.load(os.path.join(MODEL_DIR, 'roles_tfidf_matrix.pkl'))
        roles_df = joblib.load(os.path.join(MODEL_DIR, 'roles_processed.pkl'))

        # Calculate Similarity
        input_text = "; ".join(combined_skills)
        input_vector = tfidf_vectorizer.transform([input_text])
        similarity_scores = cosine_similarity(input_vector, roles_tfidf_matrix).flatten()

        all_ranked_roles = [(idx, float(score)) for idx, score in enumerate(similarity_scores)]
        all_ranked_roles.sort(key=lambda x: x[1], reverse=True)

        # Build Top 3
        final_recommendations = []
        
        # A. Target Role Match
        if target_role:
            for idx, raw_score in all_ranked_roles:
                role_name = str(roles_df.iloc[idx]['base_devtype']).lower()
                if target_role in role_name:
                    boosted_score = min(0.98, 0.35 + (raw_score * 1.3))
                    final_recommendations.append({
                        "role": str(roles_df.iloc[idx]['base_devtype']),
                        "score": round(boosted_score * 100, 2),
                        "idx": idx
                    })
                    break 

        # B. Fill remaining slots
        counter = 0
        while len(final_recommendations) < 3 and counter < len(all_ranked_roles):
            idx, raw_score = all_ranked_roles[counter]
            role_name = str(roles_df.iloc[idx]['base_devtype'])
            
            if raw_score > 0.01 and not any(rec['role'] == role_name for rec in final_recommendations):
                boosted_score = min(0.98, 0.35 + (raw_score * 1.3))
                final_recommendations.append({
                    "role": role_name,
                    "score": round(boosted_score * 100, 2),
                    "idx": idx
                })
            counter += 1

        # Force fill if less than 3
        fallback_roles = ["Full Stack Developer", "Frontend Developer", "Data Analyst", "Backend Developer"]
        f_idx = 0
        while len(final_recommendations) < 3:
            r_name = fallback_roles[f_idx % len(fallback_roles)]
            if not any(rec['role'] == r_name for rec in final_recommendations):
                final_recommendations.append({"role": r_name, "score": 45.0, "idx": 0})
            f_idx += 1

        # Generate UNIQUE Roadmaps and Gaps for ALL 3
        for rec in final_recommendations:
            idx = rec['idx']
            
            if idx != 0:
                required_skills_str = str(roles_df.iloc[idx]['top_required_skills'])
                required_skills = [s.strip().lower() for s in required_skills_str.replace(';', ',').split(',') if s.strip()]
                
                gap = analyze_skill_gap(combined_skills, required_skills)
                missing_lower = [skill.lower() for skill in gap["missing_skills"]]
                
                roadmap = generate_roadmap(missing_lower)
                
                if not roadmap and missing_lower:
                    for i, skill in enumerate(missing_lower[:4]):
                        roadmap.append({
                            "week": i + 1,
                            "topic": f"Master {str(skill).title()}",
                            "skill": str(skill).title()
                        })
                
                rec['roadmap'] = roadmap
                rec['role_gaps'] = gap["missing_skills"] # 👈 NEW: Specific gaps for this role
            else:
                rec['roadmap'] = [{"week": 1, "topic": "Learn the basics", "skill": "General"}]
                rec['role_gaps'] = ["General Skills"]

        # Cleanup
        for rec in final_recommendations:
            if 'idx' in rec:
                del rec['idx']

        response_data = {
            "status": "success",
            "ats_score": int(final_recommendations[0]['score']),
            "match_score": int(final_recommendations[0]['score']),
            "matched_role": final_recommendations[0]['role'],
            "top_recommendations": final_recommendations,
            "skills_found": combined_skills,
            "github_verified": [s for s in combined_skills if s in github_skills],
            "skill_gaps": final_recommendations[0]['role_gaps'], # Keep for backward compatibility
            "roadmap": final_recommendations[0]['roadmap']
        }

        print(json.dumps(response_data))

    except Exception as e:
        print(json.dumps({"error": str(e)}), file=sys.stderr)
        sys.exit(1)

if __name__ == "__main__":
    main()