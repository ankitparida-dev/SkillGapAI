import os
import zipfile
import pandas as pd

# -------------------------------------------------------------
# 1. SETUP PATHS
# -------------------------------------------------------------
RAW_DIR = os.path.join("data", "raw")
PROCESSED_DIR = os.path.join("data", "processed")
os.makedirs(PROCESSED_DIR, exist_ok=True)

raw_csv = os.path.join(RAW_DIR, "survey_results_public.csv")
zip_file = os.path.join(RAW_DIR, "archive.zip")

if not os.path.exists(raw_csv) and os.path.exists(zip_file):
    print(f"Extracting {zip_file} to {RAW_DIR}...")
    with zipfile.ZipFile(zip_file, 'r') as zip_ref:
        zip_ref.extractall(RAW_DIR)

print(f"Reading survey data from {raw_csv}...")
df_2025 = pd.read_csv(raw_csv, low_memory=False)

# Helper for Experience Level mapping
def get_exp_level(yoe):
    try:
        yoe = float(yoe)
        if yoe <= 2:
            return "Entry-Level / Fresher (0-2 YOE)"
        elif yoe <= 5:
            return "Mid-Level (3-5 YOE)"
        else:
            return "Senior (6+ YOE)"
    except (ValueError, TypeError):
        return None

exp_col = "YearsCodePro" if "YearsCodePro" in df_2025.columns else "YearsCode"
if exp_col in df_2025.columns:
    df_2025["exp_level"] = df_2025[exp_col].apply(get_exp_level)
else:
    df_2025["exp_level"] = "All Levels"

tech_cols = [c for c in df_2025.columns if "HaveWorkedWith" in c or "TechHaveWorkedWith" in c]

# -------------------------------------------------------------
# 2. APPEND DEVELOPER ROLES (roles.csv)
# -------------------------------------------------------------
existing_roles_file = os.path.join(PROCESSED_DIR, "roles.csv")

if os.path.exists(existing_roles_file):
    df_existing_roles = pd.read_csv(existing_roles_file)
    role_key_col = "base_devtype" if "base_devtype" in df_existing_roles.columns else "role_name"
    
    existing_role_tuples = set(
        zip(
            df_existing_roles[role_key_col].astype(str).str.strip().str.lower(),
            df_existing_roles["experience_level"].astype(str).str.strip().str.lower() if "experience_level" in df_existing_roles.columns else [""] * len(df_existing_roles)
        )
    )
    extracted_role_ids = [
        int(str(rid).replace("ROLE_", "")) 
        for rid in df_existing_roles.get("role_id", []) 
        if str(rid).startswith("ROLE_") and str(rid).replace("ROLE_", "").isdigit()
    ]
    last_role_id = max(extracted_role_ids) if extracted_role_ids else 0
else:
    df_existing_roles = pd.DataFrame(columns=["role_id", "base_devtype", "experience_level", "respondent_sample_size", "top_required_skills"])
    existing_role_tuples = set()
    last_role_id = 0

new_roles_list = []
if "DevType" in df_2025.columns:
    df_roles = df_2025.dropna(subset=["DevType"]).copy()
    df_roles["base_devtype"] = df_roles["DevType"].str.split(";")
    df_exploded = df_roles.explode("base_devtype")
    df_exploded["base_devtype"] = df_exploded["base_devtype"].str.strip()

    grouped = df_exploded.groupby(["base_devtype", "exp_level"])

    for (role_name, exp_level), group in grouped:
        if (role_name.lower(), str(exp_level).lower()) not in existing_role_tuples:
            all_tech = group[tech_cols].values.flatten()
            
            # Safe parsing checking for non-null strings
            parsed_skills = [
                t.strip() 
                for sub in all_tech 
                if isinstance(sub, str) 
                for t in sub.split(";") 
                if t.strip() and t.strip() != "nan"
            ]
            
            tech_series = pd.Series(parsed_skills)
            top_skills = tech_series.value_counts().head(8).index.tolist()

            if top_skills:
                last_role_id += 1
                new_roles_list.append({
                    "role_id": f"ROLE_{last_role_id:03d}",
                    "base_devtype": role_name,
                    "experience_level": exp_level,
                    "respondent_sample_size": len(group),
                    "top_required_skills": ", ".join(top_skills)
                })

df_new_roles = pd.DataFrame(new_roles_list)
df_final_roles = pd.concat([df_existing_roles, df_new_roles], ignore_index=True)
df_final_roles.to_csv(existing_roles_file, index=False)
print(f"Added {len(df_new_roles)} new developer roles -> Saved to {existing_roles_file}")

# -------------------------------------------------------------
# 3. APPEND ROLE-BASED ROADMAPS (roadmaps.csv)
# -------------------------------------------------------------
existing_roadmaps_file = os.path.join(PROCESSED_DIR, "roadmaps.csv")

if os.path.exists(existing_roadmaps_file):
    df_existing_roadmaps = pd.read_csv(existing_roadmaps_file)
    existing_rm_role_ids = set(df_existing_roadmaps.get("role_id", []).astype(str))
else:
    df_existing_roadmaps = pd.DataFrame(columns=["roadmap_id", "role_id", "target_role", "week_number", "milestone_title", "learning_action", "practical_deliverable"])
    existing_rm_role_ids = set()

new_roadmap_list = []
for _, role_row in df_new_roles.iterrows():
    role_id = role_row["role_id"]
    role_name = role_row["base_devtype"]
    skills = [s.strip() for s in role_row["top_required_skills"].split(",") if s.strip()]

    if role_id not in existing_rm_role_ids:
        for week_idx, skill in enumerate(skills[:6], start=1):
            new_roadmap_list.append({
                "roadmap_id": f"RM_{role_id}_W{week_idx}",
                "role_id": role_id,
                "target_role": role_name,
                "week_number": week_idx,
                "milestone_title": f"Phase {week_idx}: {skill} Mastery",
                "learning_action": f"Master fundamental concepts, patterns, and production usage of {skill} according to real-world developer usage.",
                "practical_deliverable": f"Implement a practical project module using {skill} for the {role_name} workflow."
            })

df_new_roadmaps = pd.DataFrame(new_roadmap_list)
df_final_roadmaps = pd.concat([df_existing_roadmaps, df_new_roadmaps], ignore_index=True)
df_final_roadmaps.to_csv(existing_roadmaps_file, index=False)
print(f"Added {len(df_new_roadmaps)} new roadmap steps -> Saved to {existing_roadmaps_file}")