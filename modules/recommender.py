import os
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

def calculate_recommendations(user_skills: list[str], roles_csv_path=None, experience_filter="All", selected_spec=None):
    # Dynamic path resolution targeting data/processed/roles.csv relative to this module
    if roles_csv_path is None:
        BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
        roles_csv_path = os.path.join(BASE_DIR, "data", "processed", "roles.csv")

    if not os.path.exists(roles_csv_path):
        print(f"Error: Could not find roles dataset at {roles_csv_path}")
        return []

    df_roles = pd.read_csv(roles_csv_path)

    # Filter roles based on experience level if specified
    if experience_filter != "All" and "experience_level" in df_roles.columns:
        if experience_filter == "Fresher":
            df_roles = df_roles[df_roles["experience_level"].str.contains("Fresher|Entry-Level", case=False, na=False)]
        elif experience_filter == "Experienced":
            df_roles = df_roles[df_roles["experience_level"].str.contains("Mid-Level|Senior", case=False, na=False)]
        df_roles = df_roles.reset_index(drop=True)

    if df_roles.empty:
        return []

    # Prepare texts for TF-IDF Vectorizer
    user_skills_str = " ".join(user_skills)
    roles_skills_str = df_roles["top_required_skills"].fillna("")

    vectorizer = TfidfVectorizer()
    all_texts = [user_skills_str] + list(roles_skills_str)
    tfidf_matrix = vectorizer.fit_transform(all_texts)

    user_vec = tfidf_matrix[0:1]
    role_vecs = tfidf_matrix[1:]

    # Calculate similarity scores
    similarities = cosine_similarity(user_vec, role_vecs)[0]

    recommendations = []
    for idx, score in enumerate(similarities):
        match_percentage = round(float(score) * 100, 2)
        role_title = df_roles.iloc[idx]["base_devtype"] if "base_devtype" in df_roles.columns else df_roles.iloc[idx].get("role", "Developer")
        exp_lvl = df_roles.iloc[idx]["experience_level"] if "experience_level" in df_roles.columns else "N/A"

        # Apply preference multiplier if specialization matches role
        if selected_spec and selected_spec.lower() in role_title.lower():
            match_percentage = min(100.0, match_percentage * 1.3)

        recommendations.append({
            "role": role_title,
            "experience_level": exp_lvl,
            "match": round(match_percentage, 1),
            "match_percentage": round(match_percentage, 1),
            "required_skills": df_roles.iloc[idx]["top_required_skills"]
        })

    # Sort roles by similarity ranking
    recommendations.sort(key=lambda x: x["match"], reverse=True)
    return recommendations