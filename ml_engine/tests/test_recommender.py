from ml_engine.modules.parser import extract_skills
from ml_engine.modules.recommender import calculate_recommendations

sample_pdf = "Resume.pdf"

# 1. Extract skills from PDF
user_skills = extract_skills(sample_pdf)
print("Detected User Skills:", user_skills)

# 2. Compute career recommendations
recommendations = calculate_recommendations(user_skills)

print("\n--- Career Recommendations ---")
for rec in recommendations:
    print(f"🎯 {rec['role']}: {rec['match_percentage']}% Match")