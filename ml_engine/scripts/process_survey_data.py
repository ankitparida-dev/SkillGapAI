import os
import pandas as pd
from collections import Counter

BASE_DIR = os.path.dirname(__file__) if '__file__' in locals() else '.'
DATA_DIR = os.path.join(BASE_DIR, 'data')

SURVEY_CSV = os.path.join(DATA_DIR, 'survey_results_public.csv')
SKILLS_CSV = os.path.join(DATA_DIR, 'skills.csv')
ROLES_CSV = os.path.join(DATA_DIR, 'roles.csv')
ROADMAPS_CSV = os.path.join(DATA_DIR, 'roadmaps.csv')

def process_so_survey():
    if not os.path.exists(SURVEY_CSV):
        print(f"❌ Could not find {SURVEY_CSV}. Run download_so2024.py first.")
        return

    print("📊 Step 1: Processing Stack Overflow 2024 Survey Data...")
    
    # Load primary tech columns
    cols = ['DevType', 'LanguageHaveWorkedWith', 'DatabaseHaveWorkedWith', 'WebframeHaveWorkedWith']
    df = pd.read_csv(SURVEY_CSV, usecols=lambda c: c in cols, low_memory=False).dropna()

    # 1. Generate skills.csv (Extract most popular tech stacks)
    all_tech = []
    for col in ['LanguageHaveWorkedWith', 'DatabaseHaveWorkedWith', 'WebframeHaveWorkedWith']:
        for row in df[col].dropna():
            all_tech.extend([tech.strip() for tech in row.split(';')])

    tech_counts = Counter(all_tech).most_common(30)
    
    skills_records = []
    for tech, count in tech_counts:
        skills_records.append({
            "skill_name": tech,
            "demand_score": min(99, int((count / len(df)) * 200)),
            "source": "StackOverflow 2024 Survey"
        })

    pd.DataFrame(skills_records).to_csv(SKILLS_CSV, index=False)
    print(f"✅ Generated top 30 real-world skills in {SKILLS_CSV}")

    # 2. Generate roles.csv (Map developer job titles to required skills)
    top_roles = df['DevType'].value_counts().head(5).index.tolist()
    roles_records = []
    
    for idx, role in enumerate(top_roles, start=1):
        role_df = df[df['DevType'] == role]
        role_tech = []
        for col in ['LanguageHaveWorkedWith', 'DatabaseHaveWorkedWith', 'WebframeHaveWorkedWith']:
            for row in role_df[col].dropna():
                role_tech.extend([t.strip() for t in row.split(';')])
        
        common_skills = [t for t, _ in Counter(role_tech).most_common(7)]
        
        roles_records.append({
            "role_id": f"ROLE_SO_{idx}",
            "role_title": role,
            "required_skills": ", ".join(common_skills)
        })

    pd.DataFrame(roles_records).to_csv(ROLES_CSV, index=False)
    print(f"✅ Generated top roles and required skills in {ROLES_CSV}")

    # 3. Generate roadmaps.csv (Sequence skills into weekly milestones)
    roadmap_records = []
    for role_info in roles_records:
        skills_list = [s.strip() for s in role_info["required_skills"].split(",")]
        role_name = role_info["role_title"]
        slug = role_name.lower().replace(" ", "-").replace("/", "")[:6]

        for week, skill in enumerate(skills_list, start=1):
            roadmap_records.append({
                "roadmap_id": f"RM_{slug.upper()}_W{week}",
                "target_skill": role_name,
                "week_number": week,
                "milestone_title": f"Master {skill}",
                "learning_action": f"Learn syntax, architecture, and core patterns of {skill}.",
                "project_deliverable": f"Build a practical module demonstrating proficiency in {skill}."
            })

    pd.DataFrame(roadmap_records).to_csv(ROADMAPS_CSV, index=False)
    print(f"✅ Generated weekly milestones in {ROADMAPS_CSV}")

    print("\n🎉 ALL CSV DATASETS READY FOR APPLICATION USE!")

if __name__ == "__main__":
    process_so_survey()