import sys
import json
import os
import joblib
import pandas as pd
from sklearn.metrics.pairwise import cosine_similarity

from modules.parser import extract_skills
from modules.gap_analyzer import analyze_skill_gap, generate_roadmap

def custom_skill_tokenizer(text):
    return [skill.strip().lower() for skill in text.split(';')]

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_DIR = os.path.join(BASE_DIR, 'models')

def main():
    try:
        pdf_path = sys.argv[1]
        
        # 1. Get GitHub skills
        github_skills = []
        if len(sys.argv) > 2:
            try:
                github_skills = json.loads(sys.argv[2])
            except:
                github_skills = []
                
        # 2. Get Target Role (REQUIRED)
        target_role = ""
        if len(sys.argv) > 3:
            target_role = sys.argv[3].strip().lower()

        with open(pdf_path, 'rb') as f:
            resume_skills = extract_skills(f)

        if not resume_skills and not github_skills:
            print(json.dumps({"error": "No skills detected"}))
            sys.exit(0)

        combined_skills = list(set([s.lower() for s in resume_skills] + [s.lower() for s in github_skills]))

        # 3. Load Models
        tfidf_vectorizer = joblib.load(os.path.join(MODEL_DIR, 'tfidf_vectorizer.pkl'))
        roles_tfidf_matrix = joblib.load(os.path.join(MODEL_DIR, 'roles_tfidf_matrix.pkl'))
        roles_df = joblib.load(os.path.join(MODEL_DIR, 'roles_processed.pkl'))

        # 4. FILTER BY TARGET ROLE (if provided)
        filtered_indices = range(len(roles_df))
        if target_role:
            # Find roles that contain the target role keyword
            mask = roles_df['base_devtype'].str.lower().str.contains(target_role, na=False)
            if mask.any():
                filtered_indices = roles_df[mask].index.tolist()
                print(f"🎯 Filtering analysis for: {target_role}", file=sys.stderr)

        # 5. Calculate Similarity
        input_text = "; ".join(combined_skills)
        input_vector = tfidf_vectorizer.transform([input_text])
        similarity_scores = cosine_similarity(input_vector, roles_tfidf_matrix).flatten()

        # Filter scores to only the target role indices
        filtered_scores = [(idx, similarity_scores[idx]) for idx in filtered_indices]
        filtered_scores.sort(key=lambda x: x[1], reverse=True) # Sort by score

        # 6. Get Top 3 Matches
        top_recommendations = []
        for idx, raw_score in filtered_scores[:3]:
            role_name = str(roles_df.iloc[idx]['base_devtype'])
            boosted_score = min(0.98, float(raw_score) * 1.6)
            final_score = round(boosted_score * 100, 2)
            
            if final_score > 0:
                top_recommendations.append({
                    "role": role_name,
                    "score": final_score
                })
                print(f"🎯 Match: {role_name} | Raw: {round(float(raw_score)*100,1)}% | Boosted: {final_score}%", file=sys.stderr)

        if not top_recommendations:
             print(json.dumps({"error": f"No roles found matching '{target_role}'"}))
             sys.exit(0)

        # 7. Top Match for Gap Analysis
        top_idx = filtered_scores[0][0]
        top_score = top_recommendations[0]['score']
        top_role_name = top_recommendations[0]['role']

        # 8. Gap Analysis
        required_skills_str = str(roles_df.iloc[top_idx]['top_required_skills'])
        required_skills = [s.strip().lower() for s in required_skills_str.replace(';', ',').split(',') if s.strip()]
        gap = analyze_skill_gap(combined_skills, required_skills)

        # 9. Roadmap
        missing_lower = [skill.lower() for skill in gap["missing_skills"]]
        roadmap = generate_roadmap(missing_lower)

        # 10. Verified Skills
        verified_skills = [skill for skill in combined_skills if skill in [g.lower() for g in github_skills]]

        # 11. Build JSON Response
        response_data = {
            "status": "success",
            "ats_score": int(top_score),
            "match_score": int(top_score),
            "matched_role": top_role_name,
            "top_recommendations": top_recommendations,
            "skills_found": combined_skills,
            "github_verified": verified_skills,
            "skill_gaps": gap["missing_skills"],
            "roadmap": roadmap
        }

        print(json.dumps(response_data))

    except Exception as e:
        print(json.dumps({"error": str(e)}), file=sys.stderr)
        sys.exit(1)

if __name__ == "__main__":
    main()