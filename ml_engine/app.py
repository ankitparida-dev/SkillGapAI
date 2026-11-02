import sys
import json
import os

# Import your custom modules (ensure your folder structure is correct)
from modules.parser import extract_skills
from modules.recommender import calculate_recommendations
from modules.gap_analyzer import analyze_skill_gap, generate_roadmap

def main():
    try:
        # 1. Get the PDF path from Node.js
        if len(sys.argv) < 2:
            raise ValueError("No file path provided")
        
        pdf_path = sys.argv[1]
        
        # 2. Extract skills
        # We open the file here because Streamlit handles uploads differently 
        # than Node.js (which saves a physical file to disk).
        with open(pdf_path, 'rb') as f:
            user_skills = extract_skills(f)

        if not user_skills:
            print(json.dumps({"error": "No skills detected in resume"}))
            sys.exit(0)

        # 3. Get Recommendations (using default settings for the API)
        recommendations = calculate_recommendations(
            user_skills, 
            experience_filter="Fresher", 
            selected_spec="Full-Stack"
        )
        
        if not recommendations:
            print(json.dumps({"error": "No matching roles found"}))
            sys.exit(0)

        top_role = recommendations[0]
        
        # 4. Analyze Gap
        gap = analyze_skill_gap(user_skills, top_role["required_skills"])
        
        # 5. Generate Roadmap
                # 5. Generate Roadmap
        # Convert all missing skills to lowercase to match the CSV dataset
        missing_lower = [skill.lower() for skill in gap["missing_skills"]]
        roadmap = generate_roadmap(missing_lower)

        # 6. Build the JSON response for Node.js and React
        response_data = {
            "status": "success",
            "ats_score": int(top_role.get("match_percentage", 0)), 
            "match_score": int(top_role.get("match_percentage", 0)),
            "matched_role": top_role["role"],
            "skills_found": user_skills,
            "skill_gaps": gap["missing_skills"],
            "roadmap": roadmap
        }

        # 7. Print JSON to stdout
        print(json.dumps(response_data))

    except Exception as e:
        print(json.dumps({"error": str(e)}), file=sys.stderr)
        sys.exit(1)

if __name__ == "__main__":
    main()