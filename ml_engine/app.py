import sys
import json
import os
import joblib
import pandas as pd
from sklearn.metrics.pairwise import cosine_similarity

# Import your custom modules
from modules.parser import extract_skills
from modules.gap_analyzer import analyze_skill_gap, generate_roadmap

# ============================================================
# 🚨 CRITICAL FIX: The Custom Tokenizer
# This MUST match the function you used in Google Colab exactly.
# ============================================================
def custom_skill_tokenizer(text):
    return [skill.strip().lower() for skill in text.split(';')]

# Path to your serialized models (created in Colab)
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_DIR = os.path.join(BASE_DIR, 'models')

def main():
    try:
        # 1. Get the PDF path from Node.js
        if len(sys.argv) < 2:
            raise ValueError("No file path provided")
        
        pdf_path = sys.argv[1]
        
        # 2. Get GitHub skills from Node.js (if provided)
        github_skills = []
        if len(sys.argv) > 2:
            try:
                github_skills = json.loads(sys.argv[2])
            except json.JSONDecodeError:
                github_skills = []

        # 3. Extract skills from the PDF Resume
        with open(pdf_path, 'rb') as f:
            resume_skills = extract_skills(f)

        if not resume_skills and not github_skills:
            print(json.dumps({"error": "No skills detected in resume or GitHub"}))
            sys.exit(0)

        # 4. COMBINE RESUME + GITHUB SKILLS
        combined_skills = list(set([s.lower() for s in resume_skills] + [s.lower() for s in github_skills]))

        # 5. LOAD YOUR COLAB MODELS (.pkl files)
        print("📦 Loading serialized models...", file=sys.stderr)
        
        try:
            tfidf_vectorizer = joblib.load(os.path.join(MODEL_DIR, 'tfidf_vectorizer.pkl'))
            roles_tfidf_matrix = joblib.load(os.path.join(MODEL_DIR, 'roles_tfidf_matrix.pkl'))
            roles_df = joblib.load(os.path.join(MODEL_DIR, 'roles_processed.pkl'))
        except FileNotFoundError as e:
            raise Exception(f"Model file missing in 'ml_engine/models/': {e}")
        except AttributeError as e:
            raise Exception(f"Tokenizer mismatch. Error: {e}")

        # 6. TRANSFORM USER SKILLS TO VECTOR & CALCULATE SIMILARITY
        print("🔍 Computing cosine similarity...", file=sys.stderr)
        
        # We join with '; ' because that is what the tokenizer and CSV expect
        input_text = "; ".join(combined_skills)
        
        input_vector = tfidf_vectorizer.transform([input_text])
        similarity_scores = cosine_similarity(input_vector, roles_tfidf_matrix).flatten()

        # ============================================================
        # 🖨️ PRINT THE TOP 3 MATCHES TO TERMINAL (For Debugging & Demo)
        # ============================================================
        print("\n--- 🧠 AI MODEL CALCULATIONS ---", file=sys.stderr)
        top_3_indices = similarity_scores.argsort()[-3:][::-1]
        for idx in top_3_indices:
            role_name = str(roles_df.iloc[idx]['base_devtype'])
            score = round(float(similarity_scores[idx]) * 100, 2)
            print(f"🎯 Match: {role_name} | Cosine Similarity Score: {score}%", file=sys.stderr)
        print("--------------------------------\n", file=sys.stderr)

        # 7. GET TOP MATCH
        top_idx = similarity_scores.argsort()[-1]
        top_score = round(float(similarity_scores[top_idx]) * 100, 2)
        
        top_role_name = str(roles_df.iloc[top_idx]['base_devtype'])
        
        # 8. GAP ANALYSIS (FIXED SPLITTING LOGIC)
        required_skills_str = str(roles_df.iloc[top_idx]['top_required_skills'])
        
        # Check if the CSV separates by semicolon or comma
        if ';' in required_skills_str:
            required_skills_raw = required_skills_str.split(';')
        else:
            required_skills_raw = required_skills_str.split(',')
            
        required_skills = [s.strip().lower() for s in required_skills_raw if s.strip()]
        
        gap = analyze_skill_gap(combined_skills, required_skills)

        # 9. GENERATE ROADMAP
        missing_lower = [skill.lower() for skill in gap["missing_skills"]]
        roadmap = generate_roadmap(missing_lower)

        # 10. IDENTIFY GITHUB VERIFIED SKILLS
        verified_skills = [skill for skill in combined_skills if skill in [g.lower() for g in github_skills]]

        # 11. BUILD THE FINAL JSON RESPONSE
        response_data = {
            "status": "success",
            "ats_score": int(top_score), 
            "match_score": int(top_score),
            "matched_role": top_role_name,
            "skills_found": combined_skills,
            "github_verified": verified_skills,
            "skill_gaps": gap["missing_skills"],
            "roadmap": roadmap
        }

        # 12. Print JSON to stdout for Node.js to read
        print(json.dumps(response_data))

    except Exception as e:
        print(json.dumps({"error": str(e)}), file=sys.stderr)
        sys.exit(1)

if __name__ == "__main__":
    main()