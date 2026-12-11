from pathlib import Path
import pandas as pd

LEVEL_MAP = {
    "Entry-Level (0-2 YOE)": "Entry-Level",
    "Entry-Level": "Entry-Level",
    "Junior": "Junior",
    "Mid-Level (3-5 YOE)": "Mid-Level",
    "Mid-Level": "Mid-Level",
    "Senior (6+ YOE)": "Senior",
    "Senior": "Senior",
    "Lead/Architect": "Lead/Architect",
}


def clean_skill_csv(val) -> str:
    parts = [p.strip() for p in str(val).split(",") if p.strip()]
    seen: set[str] = set()
    out: list[str] = []
    for p in parts:
        k = p.lower()
        if k not in seen:
            seen.add(k)
            out.append(p)
    return ", ".join(out)


def fix_deliverable(row: pd.Series) -> str:
    d = str(row["practical_deliverable"])
    tr = str(row["target_role"])
    if " for the " in d and " workflow." in d:
        prefix = d.split(" for the ")[0]
        return f"{prefix} for the {tr} workflow."
    return d


def main(processed_dir: Path = Path("data/processed")) -> None:
    roles_path = processed_dir / "roles.csv"
    skills_path = processed_dir / "skills.csv"
    roadmaps_path = processed_dir / "roadmaps.csv"

    # 1. Clean roles.csv: normalize levels, deduplicate (base_devtype, experience_level)
    roles = pd.read_csv(roles_path)
    roles["experience_level"] = (
        roles["experience_level"].astype(str).str.strip().replace(LEVEL_MAP)
    )
    roles["base_devtype"] = roles["base_devtype"].astype(str).str.strip()
    roles["top_required_skills"] = roles["top_required_skills"].apply(clean_skill_csv)

    roles_clean = (
        roles.sort_values("respondent_sample_size", ascending=False)
        .drop_duplicates(subset=["base_devtype", "experience_level"], keep="first")
        .sort_values(["base_devtype", "experience_level"])
        .reset_index(drop=True)
    )
    roles_clean["role_id"] = [f"ROLE_{i + 1:03d}" for i in range(len(roles_clean))]
    roles_clean = roles_clean[
        [
            "role_id",
            "base_devtype",
            "experience_level",
            "respondent_sample_size",
            "top_required_skills",
        ]
    ]
    assert roles_clean.isnull().sum().sum() == 0
    roles_clean.to_csv(roles_path, index=False, encoding="utf-8")

    # 2. Clean skills.csv: case-insensitive deduplication by skill_name
    skills = pd.read_csv(skills_path)
    skills["skill_name"] = skills["skill_name"].astype(str).str.strip()
    skills["_key"] = skills["skill_name"].str.lower()
    skills_clean = (
        skills.sort_values(
            ["survey_mention_count", "market_adoption_pct"], ascending=[False, False]
        )
        .drop_duplicates(subset=["_key"], keep="first")
        .sort_values(["survey_mention_count", "skill_name"], ascending=[False, True])
        .reset_index(drop=True)
    )
    skills_clean["skill_id"] = [
        f"SKILL_{i + 1:04d}" for i in range(len(skills_clean))
    ]
    skills_clean = skills_clean[
        [
            "skill_id",
            "skill_name",
            "survey_mention_count",
            "market_adoption_pct",
            "source",
        ]
    ]
    assert skills_clean.isnull().sum().sum() == 0
    skills_clean.to_csv(skills_path, index=False, encoding="utf-8")

    # 3. Clean roadmaps.csv: valid weeks (1..52), valid role_ids, distinct (role_id, week_number)
    rm = pd.read_csv(roadmaps_path)
    rm["week_number"] = pd.to_numeric(rm["week_number"], errors="coerce")
    rm = rm.dropna(subset=["week_number"]).copy()
    rm["week_number"] = rm["week_number"].astype(int)
    rm = rm[(rm["week_number"] >= 1) & (rm["week_number"] <= 52)]

    valid_roles = roles_clean.set_index("role_id")["base_devtype"].to_dict()
    rm = rm[rm["role_id"].isin(valid_roles.keys())].copy()
    rm["target_role"] = rm["role_id"].map(valid_roles)

    rm_clean = (
        rm.sort_values(["role_id", "week_number", "roadmap_id"])
        .drop_duplicates(subset=["role_id", "week_number"], keep="first")
        .reset_index(drop=True)
    )
    rm_clean["roadmap_id"] = [
        f"RM_{r['role_id']}_W{int(r['week_number'])}" for _, r in rm_clean.iterrows()
    ]
    rm_clean["practical_deliverable"] = rm_clean.apply(fix_deliverable, axis=1)
    rm_clean = rm_clean[
        [
            "roadmap_id",
            "role_id",
            "target_role",
            "week_number",
            "milestone_title",
            "learning_action",
            "practical_deliverable",
        ]
    ]
    assert rm_clean.isnull().sum().sum() == 0
    rm_clean.to_csv(roadmaps_path, index=False, encoding="utf-8")

    print(f"roles.csv: {len(roles_clean)} distinct rows")
    print(f"skills.csv: {len(skills_clean)} distinct rows")
    print(f"roadmaps.csv: {len(rm_clean)} distinct rows")


if __name__ == "__main__":
    main()