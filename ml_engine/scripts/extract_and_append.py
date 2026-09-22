import os
from pathlib import Path
import pandas as pd

# Define paths relative to the script directory
SCRIPT_DIR = Path(__file__).resolve().parent
BASE_DIR = SCRIPT_DIR.parent
RAW_DIR = BASE_DIR / "data" / "raw"
PROCESSED_DIR = BASE_DIR / "data" / "processed"

PROCESSED_DIR.mkdir(parents=True, exist_ok=True)


def append_to_existing_datasets():
    print("🚀 Extracting raw ONET 27.2 and GitHub data to append to existing CSVs...\n")

    # =========================================================================
    # 1. APPEND TO SKILLS.CSV
    # Target Schema: skill_id, skill_name, survey_mention_count, market_adoption_pct, source
    # =========================================================================
    skills_file = PROCESSED_DIR / "skills.csv"
    existing_skills_df = pd.DataFrame()

    if skills_file.exists():
        existing_skills_df = pd.read_csv(skills_file)
        print(f"  - Loaded existing skills.csv ({len(existing_skills_df)} rows)")

    existing_skill_names = (
        set(existing_skills_df["skill_name"].astype(str).str.lower())
        if not existing_skills_df.empty
        else set()
    )
    new_skills = []

    # Parse GitHub Innovation Graph
    for gh_filename in ["topics.csv", "languages.csv"]:
        gh_path = RAW_DIR / gh_filename
        if gh_path.exists():
            print(f"  - Parsing GitHub Graph: {gh_filename}...")
            gh_df = pd.read_csv(gh_path)
            tech_col = [c for c in gh_df.columns if "topic" in c or "lang" in c]
            if tech_col:
                counts = gh_df[tech_col[0]].value_counts()
                for tech_name, count in counts.items():
                    tech_clean = str(tech_name).strip()
                    if tech_clean.lower() not in existing_skill_names:
                        existing_skill_names.add(tech_clean.lower())
                        new_skills.append({
                            "skill_name": tech_clean,
                            "survey_mention_count": int(count),
                            "market_adoption_pct": round(min((count / 500) * 100, 99.9), 2),
                            "source": "GitHub_Graph",
                        })

    # Parse ONET 27.2 Technology Skills with Encoding Fallbacks
    onet_file = RAW_DIR / "Technology Skills.csv"
    if not onet_file.exists():
        onet_file = RAW_DIR / "Technology Skills.txt"

    onet_df = None
    if onet_file.exists():
        print("  - Parsing ONET 27.2 Technology Skills...")
        encodings_to_try = ["utf-8", "latin1", "cp1252", "utf-16"]

        for encoding in encodings_to_try:
            try:
                onet_df = pd.read_csv(onet_file, sep="\t", encoding=encoding)
                if len(onet_df.columns) < 2:
                    onet_df = pd.read_csv(onet_file, sep=",", encoding=encoding)
                print(f"    ✓ Loaded O*NET file using '{encoding}' encoding.")
                break
            except (UnicodeDecodeError, Exception):
                continue

        if onet_df is not None:
            col_name = "Example" if "Example" in onet_df.columns else onet_df.columns[1]
            onet_skills = onet_df[col_name].dropna().astype(str).str.strip().unique()

            for skill in onet_skills:
                if skill.lower() not in existing_skill_names:
                    existing_skill_names.add(skill.lower())
                    new_skills.append({
                        "skill_name": skill,
                        "survey_mention_count": 100,
                        "market_adoption_pct": 15.0,
                        "source": "ONET_27.2",
                    })

    # Append new skills and re-index IDs
    if new_skills:
        new_skills_df = pd.DataFrame(new_skills)
        combined_skills = pd.concat([existing_skills_df, new_skills_df], ignore_index=True)
        combined_skills["skill_id"] = [
            f"SKILL_{i+1:03d}" for i in range(len(combined_skills))
        ]
        combined_skills = combined_skills[
            ["skill_id", "skill_name", "survey_mention_count", "market_adoption_pct", "source"]
        ]
        combined_skills.to_csv(skills_file, index=False)
        print(f"  ✅ Appended {len(new_skills)} new skills to skills.csv (Total: {len(combined_skills)})\n")
    else:
        print("  ℹ️ No new skills to append to skills.csv\n")

    # =========================================================================
    # 2. APPEND TO ROLES.CSV
    # Target Schema: role_id, base_devtype, experience_level, respondent_sample_size, top_required_skills
    # =========================================================================
    roles_file = PROCESSED_DIR / "roles.csv"
    existing_roles_df = pd.DataFrame()

    if roles_file.exists():
        existing_roles_df = pd.read_csv(roles_file)
        print(f"  - Loaded existing roles.csv ({len(existing_roles_df)} rows)")

    existing_role_names = (
        set(existing_roles_df["base_devtype"].astype(str).str.lower())
        if ("base_devtype" in existing_roles_df.columns and not existing_roles_df.empty)
        else set()
    )
    new_roles = []

    if onet_df is not None:
        print("  - Generating ONET roles...")
        role_col = "Title" if "Title" in onet_df.columns else "O*NET-SOC Title"
        col_name = "Example" if "Example" in onet_df.columns else onet_df.columns[1]

        if role_col in onet_df.columns:
            onet_grouped = (
                onet_df.groupby(role_col)[col_name]
                .apply(lambda x: ", ".join(x.unique()[:8]))
                .reset_index()
            )
            for _, row in onet_grouped.iterrows():
                role_title = str(row[role_col]).strip()
                if role_title.lower() not in existing_role_names:
                    existing_role_names.add(role_title.lower())
                    new_roles.append({
                        "base_devtype": role_title,
                        "experience_level": "Mid-Level",
                        "respondent_sample_size": 1500,
                        "top_required_skills": row[col_name],
                    })

    if new_roles:
        new_roles_df = pd.DataFrame(new_roles)
        combined_roles = pd.concat([existing_roles_df, new_roles_df], ignore_index=True)
        combined_roles["role_id"] = [
            f"ROLE_{i+1:03d}" for i in range(len(combined_roles))
        ]
        combined_roles = combined_roles[
            ["role_id", "base_devtype", "experience_level", "respondent_sample_size", "top_required_skills"]
        ]
        combined_roles.to_csv(roles_file, index=False)
        print(f"  ✅ Appended {len(new_roles)} new roles to roles.csv (Total: {len(combined_roles)})\n")
    else:
        print("  ℹ️ No new roles to append to roles.csv\n")

    # =========================================================================
    # 3. APPEND TO ROADMAPS.CSV
    # Target Schema: roadmap_id, role_id, target_role, week_number, milestone_title, learning_action, practical_deliverable
    # =========================================================================
    roadmaps_file = PROCESSED_DIR / "roadmaps.csv"
    existing_roadmaps_df = pd.DataFrame()

    if roadmaps_file.exists():
        existing_roadmaps_df = pd.read_csv(roadmaps_file)
        print(f"  - Loaded existing roadmaps.csv ({len(existing_roadmaps_df)} rows)")

    current_roles_df = pd.read_csv(roles_file) if roles_file.exists() else pd.DataFrame()
    new_roadmaps = []

    if not current_roles_df.empty and new_roles:
        for _, role_row in current_roles_df.tail(len(new_roles)).iterrows():
            r_id = role_row["role_id"]
            r_title = role_row["base_devtype"]
            skills_list = [
                s.strip() for s in str(role_row["top_required_skills"]).split(",") if s.strip()
            ]

            skill_1 = skills_list[0] if len(skills_list) > 0 else "Core Technology"
            skill_2 = skills_list[1] if len(skills_list) > 1 else "Advanced Concepts"

            new_roadmaps.extend([
                {
                    "role_id": r_id,
                    "target_role": r_title,
                    "week_number": 1,
                    "milestone_title": f"Fundamentals of {skill_1}",
                    "learning_action": f"Study core architecture, syntaxes, and best practices of {skill_1}.",
                    "practical_deliverable": f"Build a baseline application implementing {skill_1}.",
                },
                {
                    "role_id": r_id,
                    "target_role": r_title,
                    "week_number": 2,
                    "milestone_title": f"Integration & Implementation of {skill_2}",
                    "learning_action": f"Integrate {skill_2} with automated testing and deployment pipelines.",
                    "practical_deliverable": f"Deploy a production-ready module utilizing {skill_2}.",
                },
            ])

    if new_roadmaps:
        new_roadmaps_df = pd.DataFrame(new_roadmaps)
        combined_roadmaps = pd.concat([existing_roadmaps_df, new_roadmaps_df], ignore_index=True)
        combined_roadmaps["roadmap_id"] = [
            f"RMAP_{i+1:03d}" for i in range(len(combined_roadmaps))
        ]
        combined_roadmaps = combined_roadmaps[
            ["roadmap_id", "role_id", "target_role", "week_number", "milestone_title", "learning_action", "practical_deliverable"]
        ]
        combined_roadmaps.to_csv(roadmaps_file, index=False)
        print(f"  ✅ Appended {len(new_roadmaps)} new roadmap modules to roadmaps.csv (Total: {len(combined_roadmaps)})\n")
    else:
        print("  ℹ️ No new roadmaps to append to roadmaps.csv\n")


if __name__ == "__main__":
    append_to_existing_datasets()