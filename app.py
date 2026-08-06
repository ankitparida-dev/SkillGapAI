import streamlit as st
import pandas as pd
import matplotlib.pyplot as plt

from modules.parser import extract_skills
from modules.recommender import calculate_recommendations
from modules.gap_analyzer import analyze_skill_gap, generate_roadmap, get_100_percent_suggestions

# Page Configuration
st.set_page_config(page_title="Career Recommendation System", page_icon="🚀", layout="wide")

st.title("🚀 Resume-Based Career Recommendation System")

# Sidebar Configuration
st.sidebar.header("User Profile Settings")
experience_type = st.sidebar.selectbox("Experience Level", ["Fresher", "Experienced"])

# Load Specializations
df_specs = pd.read_csv("data/specializations.csv")
selected_spec = st.sidebar.selectbox("Preferred Specialization", df_specs['Specialization'].tolist())

if experience_type == "Experienced":
    current_role = st.sidebar.text_input("Current Role", "Software Engineer")
    years_exp = st.sidebar.number_input("Years of Experience", min_value=1, max_value=30, value=2)

st.divider()

# File Upload
uploaded_file = st.file_uploader("Upload your Resume (PDF)", type=["pdf"])

if uploaded_file is not None:
    st.success("Resume uploaded successfully!")
    
    with st.spinner("Parsing resume and analyzing skills..."):
        user_skills = extract_skills(uploaded_file)
        
    if not user_skills:
        st.warning("No skills detected matching canonical dataset.")
    else:
        # Section 1: Detected Skills
        st.subheader("1. Detected Skills")
        st.write(", ".join([f"`{s.title()}`" for s in user_skills]))
        
        st.divider()
        
        # Section 2: Career Recommendations & Bar Chart
        st.subheader("2. Recommended Roles & Match Percentage")
        recommendations = calculate_recommendations(user_skills)
        top_recs = recommendations[:5]  # Top 5 recommended roles
        
        # Create Bar Chart using Matplotlib
        roles = [r["role"] for r in top_recs]
        scores = [r["match_percentage"] for r in top_recs]
        
        fig_bar, ax_bar = plt.subplots(figsize=(8, 3.5))
        bars = ax_bar.barh(roles, scores, color="#3182bd")
        ax_bar.set_xlabel("Match Percentage (%)")
        ax_bar.set_xlim(0, 100)
        ax_bar.invert_yaxis()  # Highest score on top
        
        # Annotate percentages on bars
        for bar in bars:
            width = bar.get_width()
            ax_bar.text(width + 1, bar.get_y() + bar.get_height()/2, f"{width}%", 
                        va='center', ha='left', fontsize=9, fontweight='bold')
            
        plt.tight_layout()
        st.pyplot(fig_bar)  # Display graph in Streamlit
        
        st.divider()
        
        # Section 3: Skill Gap Analysis & Pie Chart
        st.subheader("3. Skill Gap Analysis")
        role_options = [r["role"] for r in recommendations]
        selected_role_name = st.selectbox("Choose Target Role for Analysis:", role_options)
        
        target_role = next(r for r in recommendations if r["role"] == selected_role_name)
        gap = analyze_skill_gap(user_skills, target_role["required_skills"])
        
        col_matched, col_missing, col_chart = st.columns([1, 1, 1.2])
        
        with col_matched:
            st.success("✅ Matched Skills")
            if gap["matched_skills"]:
                for s in gap["matched_skills"]:
                    st.write(f"- {s.title()}")
            else:
                st.write("None")
                
        with col_missing:
            st.error("⚠️ Missing Skills")
            if gap["missing_skills"]:
                for s in gap["missing_skills"]:
                    st.write(f"- {s.title()}")
            else:
                st.write("None")
                
        with col_chart:
            # Create Pie Chart for Skill Match Ratio
            matched_count = len(gap["matched_skills"])
            missing_count = len(gap["missing_skills"])
            
            if matched_count + missing_count > 0:
                fig_pie, ax_pie = plt.subplots(figsize=(3.5, 3.5))
                labels = ['Matched', 'Missing']
                sizes = [matched_count, missing_count]
                colors = ['#2ca02c', '#d62728']
                
                ax_pie.pie(sizes, labels=labels, autopct='%1.1f%%', startangle=90, colors=colors, wedgeprops=dict(width=0.4))
                ax_pie.set_title("Skill Match Breakdown", fontsize=10, fontweight='bold')
                
                plt.tight_layout()
                st.pyplot(fig_pie)  # Display pie chart in Streamlit
                
        st.divider()
        
        # Section 4: Roadmap & Actionable Suggestions
        st.subheader("4. Career Roadmap & Projects")
        roadmap_str = generate_roadmap(target_role["role"])
        st.info(f"**Learning Flow:** {roadmap_str}")
        
        suggestions = get_100_percent_suggestions(target_role["role"], gap["missing_skills"])
        st.write("**Action Plan to Reach 100% Match:**")
        for sug in suggestions:
            st.write(f"✔ {sug}")