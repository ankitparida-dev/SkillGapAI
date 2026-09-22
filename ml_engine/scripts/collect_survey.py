import os
import pandas as pd

BASE_DIR = os.path.dirname(__file__)
DATA_DIR = os.path.join(BASE_DIR, 'data')

csv_path = os.path.join(DATA_DIR, 'survey_results_public.csv')
roles_path = os.path.join(DATA_DIR, 'roles.csv')
skills_path = os.path.join(DATA_DIR, 'skills.csv')

def categorize_skill(skill_name):
    s = skill_name.lower()
    if s in ['javascript', 'typescript', 'react', 'node.js', 'express', 'html/css', 'mongodb', 'postgresql', 'mysql', 'next.js', 'vue.js', 'angular', 'django', 'fastapi', 'flask']:
        return 'Web & Frameworks'
    elif s in ['python', 'r', 'julia', 'scikit-learn', 'pytorch', 'tensorflow', 'pandas', 'numpy']:
        return 'Data & AI/ML'
    elif s in ['swift', 'objective-c', 'kotlin', 'sqlite', 'firebase', 'swiftui']:
        return 'Mobile Engineering'
    elif s in ['c#', 'c++', 'c', 'unity', 'unreal engine', 'opengl']:
        return 'Game Dev & Systems'
    elif s in ['bash/shell', 'go', 'redis', 'security', 'linux']:
        return 'Cloud & Security'
    return 'General Software Engineering'

def extract_roles_and_skills_from_survey():
    if not os.path.exists(csv_path):
        print(f"[Error] {csv_path} not found.")
        return

    # Load required columns and set low_memory=False to avoid DtypeWarning
    target_cols = ['DevType', 'LanguageHaveWorkedWith', 'DatabaseHaveWorkedWith', 'WebframeHaveWorkedWith']
    df = pd.read_csv(
        csv_path,
        usecols=lambda col: col in target_cols,
        low_memory=False,
        on_bad_lines='skip'
    )

    dev_records = []
    all_extracted_skills = set()

    # 1. Parse survey data for roles and skills
    for idx, row in df.iterrows():
        dev_type = str(row.get('DevType', ''))
        if dev_type == 'nan' or not dev_type:
            continue
        
        langs = [s.strip() for s in str(row.get('LanguageHaveWorkedWith', '')).split(';') if s and s != 'nan']
        dbs = [s.strip() for s in str(row.get('DatabaseHaveWorkedWith', '')).split(';') if s and s != 'nan']
        web = [s.strip() for s in str(row.get('WebframeHaveWorkedWith', '')).split(';') if s and s != 'nan']
        
        combined_skills = langs + dbs + web
        all_extracted_skills.update(combined_skills)

        if len(combined_skills) >= 3:
            spec = "Full-Stack"
            dev_lower = dev_type.lower()
            if any(k in dev_lower for k in ['data', 'machine learning', 'ai']):
                spec = "AI/ML"
            elif 'security' in dev_lower:
                spec = "Cybersecurity"
            elif 'mobile' in dev_lower:
                spec = "iOS"
            elif any(k in dev_lower for k in ['game', 'graphics']):
                spec = "Game Dev"

            dev_records.append({
                "dev_type": dev_type,
                "specialization": spec,
                "skills": combined_skills
            })

    # 2. Build skills.csv
    skills_list = []
    for s_id, skill_name in enumerate(sorted(list(all_extracted_skills)), start=1):
        skills_list.append({
            "skill_id": f"SKILL_{s_id:03d}",
            "skill_name": skill_name,
            "category": categorize_skill(skill_name)
        })

    os.makedirs(DATA_DIR, exist_ok=True)
    skills_df = pd.DataFrame(skills_list)
    skills_df.to_csv(skills_path, index=False)
    print(f"SUCCESS! Extracted {len(skills_df)} skills to {skills_path}")

    # 3. Build roles.csv (75 dynamic roles across 5 specializations)
    specs_list = ['Full-Stack', 'AI/ML', 'Cybersecurity', 'iOS', 'Game Dev']
    exp_levels = ['Fresher', 'Junior', 'Mid-Level', 'Senior', 'Lead/Architect']
    final_roles = []
    r_id = 1

    for spec in specs_list:
        spec_base = [r for r in dev_records if r['specialization'] == spec]
        if not spec_base:
            spec_base = dev_records
            
        for i in range(15):
            base_item = spec_base[i % len(spec_base)]
            skills_item = base_item['skills']
            rotated_skills = skills_item[i % len(skills_item):] + skills_item[:i % len(skills_item)]
            
            final_roles.append({
                "role_id": f"ROLE_{r_id:03d}",
                "title": f"{spec} {base_item['dev_type']} (Track {i+1})",
                "specialization": spec,
                "experience_level": exp_levels[i % len(exp_levels)],
                "required_skills": "|".join(rotated_skills[:5])
            })
            r_id += 1

    roles_df = pd.DataFrame(final_roles)
    roles_df.to_csv(roles_path, index=False)
    print(f"SUCCESS! Extracted {len(roles_df)} roles to {roles_path}")

if __name__ == "__main__":
    extract_roles_and_skills_from_survey()