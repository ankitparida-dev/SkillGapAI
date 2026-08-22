from modules.parser import extract_skills
from modules.recommender import calculate_recommendations
from modules.gap_analyzer import analyze_skill_gap, generate_roadmap, get_100_percent_suggestions

sample_pdf = "Resume.pdf"

# 1. Parse PDF
user_skills = extract_skills(sample_pdf)
print("1. Extracted Skills:", user_skills)

# 2. Get Recommendations
recommendations = calculate_recommendations(user_skills)
top_role = recommendations[0]
print(f"\n2. Top Recommendation: {top_role['role']} ({top_role['match_percentage']}%)")

# 3. Gap Analysis for Top Role
gap = analyze_skill_gap(user_skills, top_role['required_skills'])
print("\n3. Matched Skills:", gap['matched_skills'])
print("   Missing Skills:", gap['missing_skills'])

# 4. Roadmap Generation
roadmap = generate_roadmap(gap['missing_skills'])
print("\n4. Learning Roadmap:")
for step in roadmap:
    print(f"   - {step['week']}: {step['topic']} ({step['skill']})")

# 5. 100% Match Suggestions
suggestions = get_100_percent_suggestions(top_role['role'], gap['missing_skills'])
print("\n5. Suggestions to reach 100%:")
for sug in suggestions:
    print(f"   ✔ {sug}")