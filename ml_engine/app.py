import sys
import json
import os

# Import your custom modules
from modules.parser import extract_skills
from modules.recommender import calculate_recommendations
from modules.gap_analyzer import analyze_skill_gap, generate_roadmap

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
        # Using set() removes duplicates, then convert back to list
        combined_skills = list(set([s.lower() for s in resume_skills] + [s.lower() for s in github_skills]))

        # 5. Get Recommendations (using default settings)
        recommendations = calculate_recommendations(
            combined_skills, 
            experience_filter="Fresher", 
            selected_spec="Full-Stack"
        )
        
        if not recommendations:
            print(json.dumps({"error": "No matching roles found"}))
            sys.exit(0)

        top_role = recommendations[0]
        
        # 6. Analyze Gap
        gap = analyze_skill_gap(combined_skills, top_role["required_skills"])
        
        # 7. Generate Roadmap (using lowercase skills for better matching)
        missing_lower = [skill.lower() for skill in gap["missing_skills"]]
        roadmap = generate_roadmap(missing_lower)

        # 8. Identify which skills were verified by GitHub
        # (Check if the lowercase skill exists in the github_skills list)
        verified_skills = [skill for skill in combined_skills if skill in [g.lower() for g in github_skills]]

        # 9. Build the JSON response
        response_data = {
            "status": "success",
            "ats_score": int(top_role.get("match_percentage", 0)), 
            "match_score": int(top_role.get("match_percentage", 0)),
            "matched_role": top_role["role"],
            "skills_found": combined_skills,
            "github_verified": verified_skills, # Send verified skills back to React
            "skill_gaps": gap["missing_skills"],
            "roadmap": roadmap
        }

        # 10. Print JSON to stdout
        print(json.dumps(response_data))

    except Exception as e:
        print(json.dumps({"error": str(e)}), file=sys.stderr)
        sys.exit(1)

if __name__ == "__main__":
    main()