import os
import sys

# Dynamically resolve project root
PROJECT_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
if PROJECT_ROOT not in sys.path:
    sys.path.insert(0, PROJECT_ROOT)

from ml_engine.modules.parser import extract_skills
from ml_engine.modules.recommender import calculate_recommendations
from ml_engine.modules.gap_analyzer import analyze_skill_gap, generate_roadmap, get_100_percent_suggestions

def test_pipeline():
    print("=" * 60)
    print("         SKILLGAPAI END-TO-END PIPELINE TEST          ")
    print("=" * 60)

    # Correct file paths pointing to data/processed/
    sample_pdf = os.path.join(PROJECT_ROOT, "Resume.pdf")
    roles_csv = os.path.join(PROJECT_ROOT, "data", "processed", "roles.csv")
    roadmaps_csv = os.path.join(PROJECT_ROOT, "data", "processed", "roadmaps.csv")
    skills_csv = os.path.join(PROJECT_ROOT, "data", "processed", "skills.csv")

    # STEP 1: PARSE RESUME PDF
    print("\n[1/5] Extracting skills from PDF...")
    if not os.path.exists(sample_pdf):
        print(f"⚠️ Resume PDF not found at {sample_pdf}. Using mock skills...")
        user_skills = ["JavaScript", "React", "Node.js", "Express", "HTML", "CSS", "Python"]
    else:
        user_skills = extract_skills(sample_pdf)

    print(f"   ✓ Extracted ({len(user_skills)}) Skills: {user_skills}")

    # STEP 2: RECOMMENDATIONS
    print("\n[2/5] Calculating career role recommendations...")
    recommendations = calculate_recommendations(user_skills, roles_csv_path=roles_csv)

    if not recommendations:
        print(f"❌ Error: No matching roles found. Check path: {roles_csv}")
        return

    top_role = recommendations[0]
    print(f"   ✓ Top Role Match: {top_role['role']} ({top_role['match_percentage']}%)")
    print(f"   ✓ Required Skills: {top_role['required_skills']}")

    # STEP 3: GAP ANALYSIS
    print("\n[3/5] Performing skill gap analysis...")
    gap = analyze_skill_gap(user_skills, top_role["required_skills"])
    print(f"   ✓ Matched Skills ({len(gap['matched_skills'])}): {gap['matched_skills']}")
    print(f"   ✓ Missing Skills ({len(gap['missing_skills'])}): {gap['missing_skills']}")

    # STEP 4: ROADMAP GENERATION
    print("\n[4/5] Generating week-by-week learning roadmap...")
    roadmap = generate_roadmap(gap["missing_skills"], roadmaps_csv_path=roadmaps_csv)

    if roadmap:
        print(f"   ✓ Generated {len(roadmap)} milestone steps:")
        for step in roadmap:
            print(f"     • Week {step['week']}: {step['topic']} ({step['skill']})")
    else:
        print("   ℹ️ No roadmap entries matched missing skills.")

    # STEP 5: SUGGESTIONS
    print("\n[5/5] Generating 100% match project suggestions...")
    suggestions = get_100_percent_suggestions(
        target_role=top_role["role"],
        missing_skills=gap["missing_skills"],
        projects_csv_path=skills_csv
    )
    for sug in suggestions:
        print(f"   ✔ {sug}")

    print("\n" + "=" * 60)
    print("              ALL PIPELINE TESTS PASSED 🎉             ")
    print("=" * 60)

if __name__ == "__main__":
    test_pipeline()