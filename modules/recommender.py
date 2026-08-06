import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

def calculate_recommendations(user_skills, roles_csv_path="data/roles.csv"):
    """
    Computes career role match percentages using TF-IDF and Cosine Similarity.
    
    Args:
        user_skills (list): List of skill strings extracted from the user's resume.
        roles_csv_path (str): Path to roles.csv containing required skills per role.
        
    Returns:
        list: Sorted list of dictionaries containing role names, match percentages,
              and required skill lists.
    """
    if not user_skills:
        return []

    # Load target job roles
    df_roles = pd.read_csv(roles_csv_path)
    
    # Convert list of skills into a space-separated string for TF-IDF
    user_skills_str = " ".join(user_skills)
    
    # Prepare corpus: index 0 is user skills, remaining indices are role requirements
    corpus = [user_skills_str] + df_roles['required_skills'].tolist()
    
    # Vectorize text corpus
    vectorizer = TfidfVectorizer()
    tfidf_matrix = vectorizer.fit_transform(corpus)
    
    # Separate user vector from role vectors
    user_vector = tfidf_matrix[0]
    role_vectors = tfidf_matrix[1:]
    
    # Compute Cosine Similarity distance
    similarities = cosine_similarity(user_vector, role_vectors)[0]
    
    # Structure output results
    results = []
    for idx, score in enumerate(similarities):
        match_percentage = round(score * 100, 2)
        required_skills_list = [s.strip() for s in df_roles.iloc[idx]['required_skills'].split(",")]
        
        results.append({
            "role": df_roles.iloc[idx]['role'],
            "match_percentage": match_percentage,
            "required_skills": required_skills_list
        })
        
    # Sort roles from highest match score to lowest
    return sorted(results, key=lambda x: x['match_percentage'], reverse=True)