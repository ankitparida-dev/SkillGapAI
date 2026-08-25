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
df_2025["exp_level"] = df_2025[exp_col].apply(get_exp_level) if exp_col in df_2025.columns else "All Levels"
tech_cols = [c for c in df_2025.columns if "HaveWorkedWith" in c or "TechHaveWorkedWith" in c]

# -------------------------------------------------------------
# 2. SEED CUSTOM DOMAINS (AI/ML, Cyber, iOS, Game Dev)
# -------------------------------------------------------------
custom_roles_data = [
    {"base_devtype": "AI / Machine Learning Engineer", "experience_level": "Entry-Level / Fresher (0-2 YOE)", "respondent_sample_size": 1200, "top_required_skills": "Python, PyTorch, TensorFlow, Scikit-learn, Pandas, NumPy, OpenCV, Git"},
    {"base_devtype": "AI / Machine Learning Engineer", "experience_level": "Mid-Level (3-5 YOE)", "respondent_sample_size": 1800, "top_required_skills": "Python, PyTorch, Hugging Face, MLOps, Docker, CUDA, FastAPI, MLflow"},
    {"base_devtype": "Cybersecurity Engineer", "experience_level": "Entry-Level / Fresher (0-2 YOE)", "respondent_sample_size": 950, "top_required_skills": "Linux, Python, Wireshark, Bash, Networking, Metasploit, Cryptography, Nmap"},
    {"base_devtype": "Cybersecurity Engineer", "experience_level": "Mid-Level (3-5 YOE)", "respondent_sample_size": 1400, "top_required_skills": "Python, Bash, SIEM, AWS Security, Penetration Testing, Kubernetes, Docker, Burp Suite"},
    {"base_devtype": "iOS Developer", "experience_level": "Entry-Level / Fresher (0-2 YOE)", "respondent_sample_size": 800, "top_required_skills": "Swift, SwiftUI, Xcode, UIKit, Git, CoreData, REST APIs, TestFlight"},
    {"base_devtype": "iOS Developer", "experience_level": "Mid-Level (3-5 YOE)", "respondent_sample_size": 1100, "top_required_skills": "Swift, SwiftUI, Combine, Architecture Patterns (MVVM), CI/CD, CoreData, Firebase, Fastlane"},
    {"base_devtype": "Game Developer", "experience_level": "Entry-Level / Fresher (0-2 YOE)", "respondent_sample_size": 750, "top_required_skills": "C#, Unity, C++, Unreal Engine, Git, Blender, ShaderLab, Physics Engines"},
    {"base_devtype": "Game Developer", "experience_level": "Mid-Level (3-5 YOE)", "respondent_sample_size": 1050, "top_required_skills": "C++, Unreal Engine, C#, Unity, HLSL/GLSL, Computer Graphics, Multiplayer Networking, Profiling"}
]

# -------------------------------------------------------------
# 3. APPEND DEVELOPER ROLES (roles.csv)
# -------------------------------------------------------------
existing_roles_file = os.path.join(PROCESSED_DIR, "roles.csv")

if os.path.exists(existing_roles_file):
    df_existing_roles = pd.read_csv(existing_roles_file)
    role_key_col = "base_devtype" if "base_devtype" in df_existing_roles.columns else "role_name"
    existing_role_tuples = set(zip(
        df_existing_roles[role_key_col].astype(str).str.strip().str.lower(),
        df_existing_roles["experience_level"].astype(str).str.strip().str.lower() if "experience_level" in df_existing_roles.columns else [""] * len(df_existing_roles)
    ))
    extracted_role_ids = [int(str(rid).replace("ROLE_", "")) for rid in df_existing_roles.get("role_id", []) if str(rid).startswith("ROLE_") and str(rid).replace("ROLE_", "").isdigit()]
    last_role_id = max(extracted_role_ids) if extracted_role_ids else 0
else:
    df_existing_roles = pd.DataFrame(columns=["role_id", "base_devtype", "experience_level", "respondent_sample_size", "top_required_skills"])
    existing_role_tuples = set()
    last_role_id = 0

new_roles_list = []

# Add Custom Domains
for crole in custom_roles_data:
    if (crole["base_devtype"].lower(), crole["experience_level"].lower()) not in existing_role_tuples:
        last_role_id += 1
        crole["role_id"] = f"ROLE_{last_role_id:03d}"
        new_roles_list.append(crole)
        existing_role_tuples.add((crole["base_devtype"].lower(), crole["experience_level"].lower()))

# Add Survey Domains
if "DevType" in df_2025.columns:
    df_roles = df_2025.dropna(subset=["DevType"]).copy()
    df_roles["base_devtype"] = df_roles["DevType"].str.split(";")
    df_exploded = df_roles.explode("base_devtype")
    df_exploded["base_devtype"] = df_exploded["base_devtype"].str.strip()

    grouped = df_exploded.groupby(["base_devtype", "exp_level"])
    for (role_name, exp_level), group in grouped:
        if (role_name.lower(), str(exp_level).lower()) not in existing_role_tuples:
            all_tech = group[tech_cols].values.flatten()
            parsed_skills = [t.strip() for sub in all_tech if isinstance(sub, str) for t in sub.split(";") if t.strip() and t.strip() != "nan"]
            top_skills = pd.Series(parsed_skills).value_counts().head(8).index.tolist()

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
print(f"Roles updated -> Saved to {existing_roles_file}")

# -------------------------------------------------------------
# 4. APPEND ROLE-BASED ROADMAPS (roadmaps.csv)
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
    skills = [s.strip() for s in str(role_row["top_required_skills"]).split(",") if s.strip()]

    if role_id not in existing_rm_role_ids:
        for week_idx, skill in enumerate(skills[:6], start=1):
            new_roadmap_list.append({
                "roadmap_id": f"RM_{role_id}_W{week_idx}",
                "role_id": role_id,
                "target_role": role_name,
                "week_number": week_idx,
                "milestone_title": f"Phase {week_idx}: {skill} Mastery",
                "learning_action": f"Master fundamental concepts, patterns, and production usage of {skill} required for {role_name}.",
                "practical_deliverable": f"Implement a functional project module or feature leveraging {skill}."
            })

df_new_roadmaps = pd.DataFrame(new_roadmap_list)
df_final_roadmaps = pd.concat([df_existing_roadmaps, df_new_roadmaps], ignore_index=True)
df_final_roadmaps.to_csv(existing_roadmaps_file, index=False)
print(f"Roadmaps updated -> Saved to {existing_roadmaps_file}")