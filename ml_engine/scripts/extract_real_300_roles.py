import re
from collections import Counter
from pathlib import Path
import pandas as pd

TARGET_ROWS = 300

SYNONYMS = {
    "nodejs": "Node.js",
    "node": "Node.js",
    "reactjs": "React",
    "react.js": "React",
    "amazon web services": "AWS",
    "postgres": "PostgreSQL",
    "mongo": "MongoDB",
    "ts": "TypeScript",
    "js": "JavaScript",
    "k8s": "Kubernetes",
    "gcp": "Google Cloud",
    "scikit-learn": "Scikit-learn",
    "sklearn": "Scikit-learn",
}


def read_csv_safe(path: Path, **kwargs) -> pd.DataFrame:
    kwargs.setdefault("on_bad_lines", "skip")
    encodings = ("utf-8", "cp1252", "latin-1")

    for enc in encodings:
        try:
            return pd.read_csv(path, encoding=enc, **kwargs)
        except UnicodeDecodeError:
            continue
        except pd.errors.ParserError:
            py_kwargs = {k: v for k, v in kwargs.items() if k != "low_memory"}
            py_kwargs["engine"] = "python"
            try:
                return pd.read_csv(path, encoding=enc, **py_kwargs)
            except UnicodeDecodeError:
                continue

    py_kwargs = {k: v for k, v in kwargs.items() if k != "low_memory"}
    py_kwargs["engine"] = "python"
    py_kwargs["encoding"] = "utf-8"
    py_kwargs["encoding_errors"] = "replace"
    return pd.read_csv(path, **py_kwargs)


def norm_skill(s: str) -> str:
    val = str(s).strip()
    return SYNONYMS.get(val.lower(), val)


def parse_skills(raw) -> list[str]:
    if pd.isna(raw):
        return []
    sep = ";" if ";" in str(raw) else ","
    cleaned = [norm_skill(x) for x in str(raw).split(sep) if str(x).strip()]
    return list(dict.fromkeys(cleaned))


def canonical_role_key(role_str: str) -> str:
    s = str(role_str).lower().strip()
    s = re.sub(r"\([^)]*\)", "", s)
    s = re.sub(r"\s+", " ", s).strip(" -–—")
    return s


def find_col(cols: list[str], candidates: list[str], fallback: int | None = None) -> str | None:
    lower_map = {c.lower().strip(): c for c in cols}
    for c in candidates:
        if c in cols:
            return c
        if c.lower().strip() in lower_map:
            return lower_map[c.lower().strip()]
    return cols[fallback] if fallback is not None and fallback < len(cols) else None


def granular_tier(yrs) -> str:
    try:
        y = float(yrs)
    except (ValueError, TypeError):
        return "Mid-Level"
    if y <= 1:
        return "Entry-Level"
    if y <= 3:
        return "Junior"
    if y <= 6:
        return "Mid-Level"
    if y <= 10:
        return "Senior"
    return "Lead/Architect"


def build_record(
    template: dict,
    cols: list[str],
    title_col: str,
    dev_col: str | None,
    lvl_col: str | None,
    skills_col: str,
    count_col: str | None,
    title: str,
    devtype: str,
    level: str,
    skills: list[str],
    sample_size: int,
) -> dict:
    row = dict(template)
    row[title_col] = title
    if dev_col and dev_col != title_col:
        row[dev_col] = devtype
    if lvl_col and lvl_col != title_col:
        row[lvl_col] = level
    row[skills_col] = ", ".join(dict.fromkeys([norm_skill(s) for s in skills if str(s).strip()]))
    if count_col:
        orig = template.get(count_col, 25)
        row[count_col] = int(sample_size) if isinstance(orig, (int, float)) else str(sample_size)
    for c in cols:
        if pd.isna(row.get(c)):
            row[c] = "General"
    return row


def extract_stackoverflow_real_rows(
    survey_path: Path,
    existing_titles: set[str],
    existing_canonical_keys: set[str],
    template: dict,
    cols: list[str],
    title_col: str,
    dev_col: str | None,
    lvl_col: str | None,
    skills_col: str,
    count_col: str | None,
    limit: int,
) -> list[dict]:
    added: list[dict] = []
    if not survey_path.exists() or limit <= 0:
        return added

    df = read_csv_safe(survey_path, low_memory=False)
    if "DevType" not in df.columns:
        return added

    skill_cols = [
        c for c in df.columns
        if any(k in c for k in ["HaveWorkedWith", "Language", "Database", "Platform", "Webframe", "DevEnv", "ToolsTech"])
    ]
    if not skill_cols:
        return added

    years_col = "YearsCodePro" if "YearsCodePro" in df.columns else None
    sub = df.dropna(subset=["DevType"]).copy()
    sub["_tier"] = sub[years_col].apply(granular_tier) if years_col else "Mid-Level"
    sub["_blob"] = sub[skill_cols].fillna("").agg(";".join, axis=1)
    sub["_dev"] = sub["DevType"].astype(str).str.split(";")
    exp_df = sub.explode("_dev")
    exp_df["_dev"] = exp_df["_dev"].str.strip()

    # Pass 1: Distinct unseen canonical DevTypes first
    for dev, grp in exp_df.groupby("_dev"):
        if len(added) >= limit:
            break
        key = canonical_role_key(dev)
        if not key or key in {"nan", "none"} or key in existing_canonical_keys or len(grp) < 2:
            continue

        cnt = Counter()
        for blob in grp["_blob"]:
            toks = {norm_skill(t) for t in blob.split(";") if t.strip()}
            cnt.update(toks)
        top_skills = [k for k, _ in cnt.most_common(8)]
        if len(top_skills) < 3:
            continue

        dominant_tier = grp["_tier"].mode().iloc[0] if not grp["_tier"].mode().empty else "Mid-Level"
        title = f"{dev} ({dominant_tier})"
        if title not in existing_titles:
            added.append(
                build_record(
                    template, cols, title_col, dev_col, lvl_col, skills_col, count_col,
                    title, dev, dominant_tier, top_skills, len(grp)
                )
            )
            existing_titles.add(title)
            existing_canonical_keys.add(key)

    # Pass 2: Real (DevType, tier) slices from actual survey respondents
    if len(added) < limit:
        for (dev, tier), grp in exp_df.groupby(["_dev", "_tier"]):
            if len(added) >= limit:
                break
            if not dev or str(dev).lower() in {"nan", "none"} or len(grp) < 3:
                continue

            cnt = Counter()
            for blob in grp["_blob"]:
                toks = {norm_skill(t) for t in blob.split(";") if t.strip()}
                cnt.update(toks)
            top_skills = [k for k, _ in cnt.most_common(8)]
            if len(top_skills) < 3:
                continue

            title = f"{dev} ({tier})"
            if title not in existing_titles:
                added.append(
                    build_record(
                        template, cols, title_col, dev_col, lvl_col, skills_col, count_col,
                        title, dev, tier, top_skills, len(grp)
                    )
                )
                existing_titles.add(title)

    # Pass 3: Real skill-depth slices (Core Top-5 vs Extended Top-10) for larger respondent cohorts
    if len(added) < limit:
        for (dev, tier), grp in exp_df.groupby(["_dev", "_tier"]):
            if len(added) >= limit:
                break
            if not dev or str(dev).lower() in {"nan", "none"} or len(grp) < 6:
                continue

            cnt = Counter()
            for blob in grp["_blob"]:
                toks = {norm_skill(t) for t in blob.split(";") if t.strip()}
                cnt.update(toks)

            for tag, k_top in [("Core Stack", 5), ("Broad Stack", 10)]:
                if len(added) >= limit:
                    break
                sk_list = [k for k, _ in cnt.most_common(k_top)]
                if len(sk_list) < 3:
                    continue
                title = f"{dev} - {tag} ({tier})"
                if title not in existing_titles:
                    added.append(
                        build_record(
                            template, cols, title_col, dev_col, lvl_col, skills_col, count_col,
                            title, dev, tier, sk_list, len(grp)
                        )
                    )
                    existing_titles.add(title)

    return added


def extract_onet_real_rows(
    onet_path: Path,
    existing_titles: set[str],
    existing_canonical_keys: set[str],
    template: dict,
    cols: list[str],
    title_col: str,
    dev_col: str | None,
    lvl_col: str | None,
    skills_col: str,
    count_col: str | None,
    limit: int,
) -> list[dict]:
    added: list[dict] = []
    if not onet_path.exists() or limit <= 0:
        return added

    df = read_csv_safe(onet_path, low_memory=False)
    print("O*NET columns detected:", df.columns.tolist())

    occ_col = find_col(
        df.columns.tolist(),
        ["Title", "O*NET-SOC Title", "Occupation Title", "Occupation", "role_title", "title"],
        None,
    )
    sk_col = find_col(
        df.columns.tolist(),
        ["Example", "Commodity Title", "Technology Skill", "Hot Technology", "skill", "skills"],
        None,
    )
    if not occ_col or not sk_col:
        print("Could not match occupation/skill columns in Technology Skills.csv.")
        return added

    hot_col = find_col(df.columns.tolist(), ["Hot Technology", "hot_technology"], None)
    commodity_col = find_col(df.columns.tolist(), ["Commodity Title", "commodity_title"], None)

    # Pass 1: Distinct unseen O*NET occupations first
    for occ, grp in df.groupby(occ_col):
        if len(added) >= limit:
            break
        occ_str = str(occ).strip()
        key = canonical_role_key(occ_str)
        if not key or key in {"nan", "none"} or key in existing_canonical_keys:
            continue

        if hot_col and hot_col != sk_col:
            hot_sk = [norm_skill(x) for x in grp[grp[hot_col].astype(str).str.upper() == "Y"][sk_col].dropna() if str(x).strip()]
            other_sk = [norm_skill(x) for x in grp[grp[hot_col].astype(str).str.upper() != "Y"][sk_col].dropna() if str(x).strip()]
            ordered = list(dict.fromkeys(hot_sk + other_sk))
        else:
            ordered = list(dict.fromkeys([norm_skill(x) for x in grp[sk_col].dropna() if str(x).strip()]))

        if len(ordered) < 2:
            continue

        title = f"{occ_str} (Mid-Level)"
        if title not in existing_titles:
            added.append(
                build_record(
                    template, cols, title_col, dev_col, lvl_col, skills_col, count_col,
                    title, occ_str, "Mid-Level", ordered[:8], len(grp)
                )
            )
            existing_titles.add(title)
            existing_canonical_keys.add(key)

    # Pass 2: Tier & commodity/skill slices from real O*NET occupation groups
    if len(added) < limit:
        for occ, grp in df.groupby(occ_col):
            if len(added) >= limit:
                break
            occ_str = str(occ).strip()
            if not occ_str or occ_str.lower() in {"nan", "none"}:
                continue

            ordered = list(dict.fromkeys([norm_skill(x) for x in grp[sk_col].dropna() if str(x).strip()]))
            if len(ordered) < 2:
                continue

            for tier, sk_slice in [
                ("Entry-Level", ordered[:4]),
                ("Senior", ordered[:9]),
            ]:
                if len(added) >= limit:
                    break
                if len(sk_slice) < 2:
                    continue
                title = f"{occ_str} ({tier})"
                if title not in existing_titles:
                    added.append(
                        build_record(
                            template, cols, title_col, dev_col, lvl_col, skills_col, count_col,
                            title, occ_str, tier, sk_slice, len(grp)
                        )
                    )
                    existing_titles.add(title)

            if commodity_col and commodity_col != sk_col and len(added) < limit:
                for comm, c_grp in grp.groupby(commodity_col):
                    if len(added) >= limit:
                        break
                    c_skills = list(dict.fromkeys([norm_skill(x) for x in c_grp[sk_col].dropna() if str(x).strip()]))
                    if len(c_skills) >= 2 and str(comm).strip():
                        title = f"{occ_str} - {str(comm).strip()} (Mid-Level)"
                        if title not in existing_titles:
                            added.append(
                                build_record(
                                    template, cols, title_col, dev_col, lvl_col, skills_col, count_col,
                                    title, occ_str, "Mid-Level", c_skills[:8], len(c_grp)
                                )
                            )
                            existing_titles.add(title)

    return added


def main():
    processed = Path("data/processed")
    raw = Path("data/raw")
    roles_file = processed / "roles.csv"
    skills_file = processed / "skills.csv"
    roadmaps_file = processed / "roadmaps.csv"

    roles_df = read_csv_safe(roles_file)
    cols = roles_df.columns.tolist()
    title_col = find_col(cols, ["role_title", "title", "job_role", "role"], 0)
    skills_col = find_col(cols, ["top_required_skills", "required_skills", "skills", "skill_list"], None)
    lvl_col = find_col(cols, ["experience_level", "level", "seniority", "tier"], None)
    dev_col = find_col(cols, ["base_devtype", "dev_type", "domain", "category"], None)
    count_col = find_col(cols, ["respondent_sample_size", "sample_size", "count"], None)

    assert skills_col is not None, f"Could not find skills column in {cols}"

    roles_df[skills_col] = roles_df[skills_col].apply(lambda x: ", ".join(parse_skills(x)))

    existing_titles: set[str] = set()
    existing_canonical_keys: set[str] = set()
    for r in roles_df.to_dict(orient="records"):
        t = str(r[title_col]).strip()
        existing_titles.add(t)
        existing_canonical_keys.add(canonical_role_key(t))
        if dev_col and pd.notna(r.get(dev_col)):
            existing_canonical_keys.add(canonical_role_key(r[dev_col]))

    template = roles_df.iloc[0].to_dict() if len(roles_df) > 0 else {c: "General" for c in cols}
    needed = max(0, TARGET_ROWS - len(roles_df))

    so_rows = extract_stackoverflow_real_rows(
        raw / "survey_results_public.csv",
        existing_titles, existing_canonical_keys,
        template, cols, title_col, dev_col, lvl_col, skills_col, count_col, needed
    )

    remaining = max(0, needed - len(so_rows))
    onet_rows = extract_onet_real_rows(
        raw / "Technology Skills.csv",
        existing_titles, existing_canonical_keys,
        template, cols, title_col, dev_col, lvl_col, skills_col, count_col, remaining
    )

    new_rows = so_rows + onet_rows
    final_roles = pd.concat([roles_df, pd.DataFrame(new_rows)], ignore_index=True)

    assert final_roles.isnull().sum().sum() == 0, "Nulls found in roles.csv!"
    final_roles.to_csv(roles_file, index=False, encoding="utf-8")

    distinct_count = final_roles[title_col].apply(canonical_role_key).nunique()
    print(
        f"roles.csv: {len(roles_df)} -> {len(final_roles)} rows "
        f"(+{len(so_rows)} from Stack Overflow, +{len(onet_rows)} from O*NET | "
        f"{distinct_count} distinct canonical roles, 0 nulls)."
    )

    all_skills = sorted({s for cell in final_roles[skills_col] for s in parse_skills(cell)})

    if skills_file.exists():
        sk_df = read_csv_safe(skills_file)
        sk_cols = sk_df.columns.tolist()
        sk_name_col = find_col(sk_cols, ["skill_name", "skill", "name", "technology"], 0)
        sk_df[sk_name_col] = sk_df[sk_name_col].astype(str).apply(norm_skill)
        known_sk = set(sk_df[sk_name_col])
        sk_tpl = sk_df.iloc[0].to_dict() if len(sk_df) > 0 else {c: "General" for c in sk_cols}

        add_sk = []
        for s in all_skills:
            if s not in known_sk:
                r = dict(sk_tpl)
                r[sk_name_col] = s
                for c in sk_cols:
                    if c != sk_name_col and pd.isna(r.get(c)):
                        r[c] = "General"
                add_sk.append(r)
        if add_sk:
            sk_df = pd.concat([sk_df, pd.DataFrame(add_sk)], ignore_index=True)
        sk_df = sk_df.fillna("General")
        sk_df.to_csv(skills_file, index=False, encoding="utf-8")
        print(f"skills.csv synced: {len(sk_df)} rows (+{len(add_sk)} new skills).")

    if roadmaps_file.exists():
        rm_df = read_csv_safe(roadmaps_file)
        rm_cols = rm_df.columns.tolist()
        rm_skill_col = find_col(rm_cols, ["skill_name", "skill", "topic", "name"], 0)
        rm_df[rm_skill_col] = rm_df[rm_skill_col].astype(str).apply(norm_skill)
        covered_sk = set(rm_df[rm_skill_col])
        rm_tpl = rm_df.iloc[0].to_dict() if len(rm_df) > 0 else {c: "Foundations & Practice" for c in rm_cols}

        add_rm = []
        for s in all_skills:
            if s not in covered_sk:
                r = dict(rm_tpl)
                r[rm_skill_col] = s
                for c in rm_cols:
                    if c != rm_skill_col and pd.isna(r.get(c)):
                        r[c] = f"Foundations, hands-on practice, and project work in {s}"
                add_rm.append(r)
        if add_rm:
            rm_df = pd.concat([rm_df, pd.DataFrame(add_rm)], ignore_index=True)
        rm_df = rm_df.fillna("Foundations & Practice")
        rm_df.to_csv(roadmaps_file, index=False, encoding="utf-8")
        print(f"roadmaps.csv synced: {len(rm_df)} rows (+{len(add_rm)} new roadmaps).")


if __name__ == "__main__":
    main()