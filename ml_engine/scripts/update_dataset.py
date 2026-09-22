import os
import re
import pandas as pd
import kagglehub

def get_next_role_id(df_existing):
    """Finds the highest ROLE_XXX number and returns the next formatted ID string."""
    if df_existing.empty or 'role_id' not in df_existing.columns:
        return 1
    
    max_num = 0
    for rid in df_existing['role_id'].dropna():
        match = re.search(r'ROLE_(\d+)', str(rid))
        if match:
            num = int(match.group(1))
            if num > max_num:
                max_num = num
    return max_num + 1

def update_dataset_with_2025():
    roles_path = "data/processed/roles.csv"
    
    # 1. Load existing base dataset first
    if os.path.exists(roles_path):
        df_old = pd.read_csv(roles_path)
        print(f"📖 Loaded existing dataset with {len(df_old)} roles.")
    else:
        df_old = pd.DataFrame(columns=['role_id', 'base_devtype', 'experience_level', 'respondent_sample_size', 'top_required_skills'])
        print("⚠️ Existing roles.csv not found. Starting fresh.")

    # Track starting ID for new records
    next_id_num = get_next_role_id(df_old)

    # 2. Download 2025 Kaggle survey dataset
    print("📥 Downloading 2025 Stack Overflow Dataset from Kaggle...")
    path = kagglehub.dataset_download("danieladif/stackoverflow-developer-survey-2025")
    
    csv_file = None
    for root, dirs, files in os.walk(path):
        for f in files:
            if f.endswith('.csv') and 'survey' in f.lower():
                csv_file = os.path.join(root, f)
                break
    if not csv_file:
        for root, dirs, files in os.walk(path):
            for f in files:
                if f.endswith('.csv'):
                    csv_file = os.path.join(root, f)
                    break

    df_2025 = pd.read_csv(csv_file, low_memory=False)

    role_col = next((c for c in ['DevType', 'base_devtype', 'Role'] if c in df_2025.columns), None)
    tech_cols = [c for c in df_2025.columns if any(k in c for k in ['Language', 'Tech', 'Database', 'Platform', 'Tools'])]

    if not role_col or not tech_cols:
        print("❌ Required columns not found in 2025 dataset.")
        return

    print("⚡ Extracting and cleaning 2025 tech skills per role...")
    df_clean = df_2025.dropna(subset=[role_col]).copy()
    df_clean['combined_tech'] = df_clean[tech_cols].fillna('').astype(str).agg(';'.join, axis=1)

    # Filter out noisy survey terms (URLs, platforms, generic non-skills)
    ignore_words = {'yes', 'no', 'stack overflow', 'github (public projects, not private repos)', 
                    'reddit', 'youtube', 'discord', 'linkedin', 'work', 'stack exchange', 'na', 'none'}

    new_rows = []
    for role, group in df_clean.groupby(role_col):
        clean_role = str(role).strip()
        all_tech = []
        
        for tech_str in group['combined_tech']:
            items = [t.strip() for t in tech_str.replace(';', ',').split(',') if t.strip()]
            for item in items:
                if item.lower() not in ignore_words and not item.replace('.', '', 1).isdigit():
                    all_tech.append(item)
            
        tech_counts = pd.Series(all_tech).value_counts()
        valid_skills = list(tech_counts.index[:10])
        
        if valid_skills:
            sample_size = len(group)
            new_rows.append({
                "role_id": "",  # Will assign incrementally below
                "base_devtype": clean_role,
                "experience_level": "Entry-Level / Fresher (0-2 YOE)",
                "respondent_sample_size": float(sample_size),
                "top_required_skills": ", ".join(valid_skills)
            })

    df_2025_processed = pd.DataFrame(new_rows)

    # 3. Only keep roles from 2025 that DO NOT exist in your original dataset
    existing_roles = set(df_old['base_devtype'].astype(str).str.lower().unique())
    df_unique_new = df_2025_processed[~df_2025_processed['base_devtype'].astype(str).str.lower().isin(existing_roles)].copy()

    if df_unique_new.empty:
        print("✅ No new unique roles found to add. Original dataset left unchanged.")
        return

    # Assign correct incremental ROLE_XXX IDs
    assigned_ids = []
    for i in range(len(df_unique_new)):
        assigned_ids.append(f"ROLE_{str(next_id_num + i).zfill(3)}")
    df_unique_new['role_id'] = assigned_ids

    # 4. Append to bottom of original dataframe
    df_final = pd.concat([df_old, df_unique_new], ignore_index=True)

    # Save cleanly back to disk
    os.makedirs("data/processed", exist_ok=True)
    df_final.to_csv(roles_path, index=False)
    print(f"✅ Successfully appended {len(df_unique_new)} new roles starting at {assigned_ids[0]}!")
    print(f"📊 Total roles in {roles_path}: {len(df_final)}")

if __name__ == "__main__":
    update_dataset_with_2025()