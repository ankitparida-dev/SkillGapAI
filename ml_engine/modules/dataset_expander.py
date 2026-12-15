import pandas as pd
import os
import sys

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA_DIR = os.path.join(BASE_DIR, 'data', 'processed')

ROLES_CSV = os.path.join(DATA_DIR, 'roles.csv')
SKILLS_CSV = os.path.join(DATA_DIR, 'skills.csv')
ROADMAPS_CSV = os.path.join(DATA_DIR, 'roadmaps.csv')

# 🚨 Technical domain keywords
TECH_KEYWORDS = [
    'developer', 'engineer', 'software', 'data', 'machine learning', 'ai', 
    'devops', 'cloud', 'backend', 'frontend', 'full stack', 'android', 'ios',
    'blockchain', 'security', 'qa', 'test', 'sde', 'programmer', 'architect',
    'cyber', 'system', 'network', 'database', 'scientist', 'analyst'
]

def is_technical_role(role_name: str) -> bool:
    """Check if the role is technical before adding it to the dataset."""
    if not role_name:
        return False
    role_lower = role_name.lower()
    return any(kw in role_lower for kw in TECH_KEYWORDS)

def role_exists(role_name):
    """Check if the role already exists in roles.csv"""
    if not os.path.exists(ROLES_CSV):
        return False
    try:
        df = pd.read_csv(ROLES_CSV)
        return df['base_devtype'].str.lower().str.strip().eq(role_name.lower().strip()).any()
    except Exception:
        return False

def add_new_role_to_dataset(role_name, jd_skills, roadmap):
    """
    Append a new technical role, its skills, and its roadmap to the CSV files.
    """
    # 🚨 BLOCK: Don't add non-technical roles
    if not is_technical_role(role_name):
        print(f"🚫 [AUTO-LEARN] Skipping non-technical role: '{role_name}'", file=sys.stderr)
        return False
    
    try:
        # 1. roles.csv
        roles_df = pd.read_csv(ROLES_CSV) if os.path.exists(ROLES_CSV) else pd.DataFrame()
        new_role_id = len(roles_df) + 1
        new_role = {
            'role_id': new_role_id,
            'base_devtype': role_name,
            'experience_level': 'Not Specified',
            'respondent_sample_size': 0,
            'top_required_skills': ';'.join(jd_skills) if jd_skills else '',
            'source': 'auto-learned-from-jd'
        }
        roles_df = pd.concat([roles_df, pd.DataFrame([new_role])], ignore_index=True)
        roles_df.to_csv(ROLES_CSV, index=False)

        # 2. skills.csv
        skills_df = pd.read_csv(SKILLS_CSV) if os.path.exists(SKILLS_CSV) else pd.DataFrame()
        existing_skills = set(skills_df['skill_name'].str.lower().str.strip()) if not skills_df.empty else set()
        new_skills = [s for s in jd_skills if s.lower().strip() not in existing_skills]
        for skill in new_skills:
            skill_row = {
                'skill_name': skill,
                'market_adoption_pct': 50.0,
                'source': 'auto-learned-from-jd'
            }
            skills_df = pd.concat([skills_df, pd.DataFrame([skill_row])], ignore_index=True)
        skills_df.to_csv(SKILLS_CSV, index=False)

        # 3. roadmaps.csv
        roadmaps_df = pd.read_csv(ROADMAPS_CSV) if os.path.exists(ROADMAPS_CSV) else pd.DataFrame()
        for step in roadmap:
            new_roadmap = {
                'role_id': new_role_id,
                'week_number': step.get('week', 1),
                'milestone_title': step.get('topic', ''),
                'learning_action': step.get('skill', ''),
                'practical_deliverable': f"Build a project using {step.get('skill', '')}"
            }
            roadmaps_df = pd.concat([roadmaps_df, pd.DataFrame([new_roadmap])], ignore_index=True)
        roadmaps_df.to_csv(ROADMAPS_CSV, index=False)

        print(f"✅ New technical role '{role_name}' added to dataset with {len(jd_skills)} skills and {len(roadmap)} roadmap steps.", file=sys.stderr)
        return True

    except Exception as e:
        print(f"❌ Failed to expand dataset: {e}", file=sys.stderr)
        return False