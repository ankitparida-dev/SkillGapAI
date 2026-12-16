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


def _read_csv(path, columns):
    if os.path.exists(path):
        return pd.read_csv(path)
    return pd.DataFrame(columns=columns)


def _split_skills(value):
    if pd.isna(value):
        return []
    return [skill.strip() for skill in str(value).replace(",", ";").split(";") if skill.strip()]


def add_new_role_to_dataset(role_name, jd_skills, roadmap):
    """
    Save a role learned from a job description and merge new skills and roadmap
    steps into the existing processed CSV datasets.
    """
    if not is_technical_role(role_name):
        print(f"🚫 [AUTO-LEARN] Skipping non-technical role: '{role_name}'", file=sys.stderr)
        return False
    
    try:
        roles_df = _read_csv(ROLES_CSV, [
            'role_id', 'base_devtype', 'experience_level',
            'respondent_sample_size', 'top_required_skills'
        ])
        for column in ('role_id', 'base_devtype', 'top_required_skills'):
            if column not in roles_df.columns:
                roles_df[column] = ''

        role_matches = roles_df['base_devtype'].fillna('').astype(str).str.strip().str.casefold() == role_name.strip().casefold()
        if role_matches.any():
            role_index = roles_df.index[role_matches][0]
            role_id = str(roles_df.at[role_index, 'role_id'])
            existing_skills = _split_skills(roles_df.at[role_index, 'top_required_skills'])
            known_role_skills = {skill.casefold() for skill in existing_skills}
            merged_skills = existing_skills + [
                str(skill).strip() for skill in jd_skills
                if str(skill).strip() and str(skill).strip().casefold() not in known_role_skills
            ]
            roles_df.at[role_index, 'top_required_skills'] = ';'.join(merged_skills)
        else:
            ids = roles_df['role_id'].fillna('').astype(str).str.extract(r'(\d+)$', expand=False)
            next_id = max((int(value) for value in ids.dropna()), default=0) + 1
            role_id = f'ROLE_{next_id:03d}'
            new_role = {column: '' for column in roles_df.columns}
            new_role.update({
                'role_id': role_id,
                'base_devtype': role_name.strip(),
                'experience_level': 'Not Specified',
                'respondent_sample_size': 0,
                'top_required_skills': ';'.join(dict.fromkeys(str(skill).strip() for skill in jd_skills if str(skill).strip()))
            })
            roles_df = pd.concat([roles_df, pd.DataFrame([new_role])], ignore_index=True)
        roles_df.to_csv(ROLES_CSV, index=False, encoding='utf-8')

        skills_df = _read_csv(SKILLS_CSV, [
            'skill_id', 'skill_name', 'survey_mention_count',
            'market_adoption_pct', 'source'
        ])
        if 'skill_name' not in skills_df.columns:
            skills_df['skill_name'] = ''
        existing_skills = set(skills_df['skill_name'].fillna('').astype(str).str.strip().str.casefold())
        skill_ids = skills_df.get('skill_id', pd.Series(dtype=str)).fillna('').astype(str)
        parsed_ids = skill_ids.str.extract(r'(\d+)$', expand=False)
        next_skill_id = max((int(value) for value in parsed_ids.dropna()), default=0) + 1
        for skill in jd_skills:
            skill_name = str(skill).strip()
            if not skill_name or skill_name.casefold() in existing_skills:
                continue
            skill_row = {column: '' for column in skills_df.columns}
            skill_row.update({
                'skill_id': f'SKILL_{next_skill_id:04d}',
                'skill_name': skill_name,
                'survey_mention_count': 0,
                'market_adoption_pct': 0,
                'source': 'auto-learned-from-jd'
            })
            skills_df = pd.concat([skills_df, pd.DataFrame([skill_row])], ignore_index=True)
            existing_skills.add(skill_name.casefold())
            next_skill_id += 1
        skills_df.to_csv(SKILLS_CSV, index=False, encoding='utf-8')

        roadmaps_df = _read_csv(ROADMAPS_CSV, [
            'roadmap_id', 'role_id', 'target_role', 'week_number',
            'milestone_title', 'learning_action', 'practical_deliverable'
        ])
        for column in ('roadmap_id', 'role_id', 'target_role', 'week_number',
                       'milestone_title', 'learning_action', 'practical_deliverable'):
            if column not in roadmaps_df.columns:
                roadmaps_df[column] = ''

        for step in roadmap:
            skill = str(step.get('skill', '')).strip()
            week = step.get('week', 1)
            same_step = (
                roadmaps_df['role_id'].fillna('').astype(str).eq(role_id)
                & pd.to_numeric(roadmaps_df['week_number'], errors='coerce').eq(pd.to_numeric(week, errors='coerce'))
                & roadmaps_df['learning_action'].fillna('').astype(str).str.strip().str.casefold().eq(skill.casefold())
            )
            if same_step.any():
                continue

            roadmap_id = f'RM_{role_id}_W{week}'
            existing_ids = set(roadmaps_df['roadmap_id'].fillna('').astype(str))
            suffix = 2
            while roadmap_id in existing_ids:
                roadmap_id = f'RM_{role_id}_W{week}_{suffix}'
                suffix += 1
            new_roadmap = {column: '' for column in roadmaps_df.columns}
            new_roadmap.update({
                'roadmap_id': roadmap_id,
                'role_id': role_id,
                'target_role': role_name.strip(),
                'week_number': week,
                'milestone_title': step.get('topic', ''),
                'learning_action': skill,
                'practical_deliverable': f'Build a project using {skill}'
            })
            roadmaps_df = pd.concat([roadmaps_df, pd.DataFrame([new_roadmap])], ignore_index=True)
        roadmaps_df.to_csv(ROADMAPS_CSV, index=False, encoding='utf-8')

        print(f"✅ Saved JD data for '{role_name}' with {len(jd_skills)} skills and {len(roadmap)} roadmap steps.", file=sys.stderr)
        return True

    except Exception as e:
        print(f"❌ Failed to save JD data: {e}", file=sys.stderr)
        return False