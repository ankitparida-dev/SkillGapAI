import os
import glob
import pandas as pd
from collections import Counter

# 1. Locate Survey Dataset
BASE_DIR = os.path.dirname(__file__) if '__file__' in locals() else '.'
DATA_DIR = os.path.join(BASE_DIR, 'data')
os.makedirs(DATA_DIR, exist_ok=True)

search_paths = [
    os.path.join(DATA_DIR, "survey_results_public.csv"),
    "survey_results_public.csv",
    os.path.expanduser("~/.cache/kagglehub/datasets/berkayalan/stack-overflow-annual-developer-survey-2024/versions/*/*.csv")
]

csv_files = []
for p in search_paths:
    csv_files.extend(glob.glob(p))

if not csv_files:
    raise FileNotFoundError("Missing survey_results_public.csv! Place it in data/ or current directory.")

survey_path = csv_files[0]
print(f"--> Extracting from survey dataset: {survey_path}")

# 2. Tech Stack Columns in Stack Overflow Survey
TECH_COLS = [
    'LanguageHaveWorkedWith', 
    'DatabaseHaveWorkedWith', 
    'PlatformHaveWorkedWith',
    'WebframeHaveWorkedWith', 
    'MiscTechHaveWorkedWith', 
    'ToolsTechHaveWorkedWith',
    'NEWCollabToolsHaveWorkedWith'
]

REQUIRED_COLS = ['DevType', 'YearsCodePro', 'Student'] + TECH_COLS

# 3. Load Dataset
df = pd.read_csv(survey_path, usecols=lambda c: c in REQUIRED_COLS, low_memory=False)

# Convert YearsCodePro to numeric (handle "Less than 1 year")
df['YearsCodePro_num'] = pd.to_numeric(df['YearsCodePro'].replace('Less than 1 year', '0.5'), errors='coerce')

# --- SECTION A: EXTRACT 100+ UNIQUE SKILLS ---
skill_counts = Counter()
for col in TECH_COLS:
    if col in df.columns:
        for val in df[col].dropna():
            for s in str(val).split(';'):
                clean_skill = s.strip()
                if clean_skill:
                    skill_counts[clean_skill] += 1

# Extract top 120 skills
top_skills = skill_counts.most_common(120)
total_respondents = len(df)

skills_records = []
for idx, (skill_name, count) in enumerate(top_skills, start=1):
    skills_records.append({
        "skill_id": f"SKILL_{idx:03d}",
        "skill_name": skill_name,
        "survey_mention_count": count,
        "market_adoption_pct": round((count / total_respondents) * 100, 2),
        "source": "StackOverflow 2024 Survey"
    })

skills_df = pd.DataFrame(skills_records)
skills_df.to_csv(os.path.join(DATA_DIR, 'skills.csv'), index=False)
print(f"[✓] Successfully generated `skills.csv` with {len(skills_df)} real skills.")

# --- SECTION B: EXTRACT 50+ UNIQUE ROLES ---
# Group DevTypes with experience levels & focus areas to generate >= 50 real role profiles
df['Experience_Level'] = df['YearsCodePro_num'].apply(
    lambda x: 'Entry-Level / Fresher (0-2 YOE)' if x <= 2 else ('Mid-Level (3-5 YOE)' if x <= 5 else 'Senior (6+ YOE)')
)

# Extract combinations of DevType + Experience Level
role_groups = df.dropna(subset=['DevType', 'Experience_Level']).groupby(['DevType', 'Experience_Level'])

roles_records = []
roadmaps_records = []

role_counter = 1
for (dev_type, exp_level), group in role_groups:
    if len(group) < 10:  # Skip tiny sample sizes
        continue

    # Extract top skills specifically used by this role + exp level
    role_skills = Counter()
    for col in TECH_COLS:
        if col in group.columns:
            for val in group[col].dropna():
                for s in str(val).split(';'):
                    if s.strip():
                        role_skills[s.strip()] += 1

    top_role_skills = [s for s, _ in role_skills.most_common(8)]
    if len(top_role_skills) < 4:
        continue

    role_id = f"ROLE_{role_counter:03d}"
    role_title = f"{dev_type} ({exp_level.split(' ')[0]})"

    roles_records.append({
        "role_id": role_id,
        "base_devtype": dev_type,
        "experience_level": exp_level,
        "respondent_sample_size": len(group),
        "top_required_skills": ", ".join(top_role_skills)
    })

    # Generate 6-step dynamic roadmap for each role
    for week_num, skill in enumerate(top_role_skills[:6], start=1):
        roadmaps_records.append({
            "roadmap_id": f"RM_{role_id}_W{week_num}",
            "role_id": role_id,
            "target_role": dev_type,
            "week_number": week_num,
            "milestone_title": f"Phase {week_num}: {skill} Mastery",
            "learning_action": f"Master fundamental concepts, patterns, and production usage of {skill} according to real-world developer usage.",
            "practical_deliverable": f"Implement a practical project module using {skill} for the {dev_type} workflow."
        })

    role_counter += 1
    if role_counter > 55:  # Ensure target of >= 50 roles
        break

roles_df = pd.DataFrame(roles_records)
roadmaps_df = pd.DataFrame(roadmaps_records)

roles_df.to_csv(os.path.join(DATA_DIR, 'roles.csv'), index=False)
roadmaps_df.to_csv(os.path.join(DATA_DIR, 'roadmaps.csv'), index=False)

print(f"[✓] Successfully generated `roles.csv` with {len(roles_df)} real roles.")
print(f"[✓] Successfully generated `roadmaps.csv` with {len(roadmaps_df)} roadmap steps.")