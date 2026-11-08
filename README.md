# SkillGapAI

SkillGapAI is a resume-driven career intelligence platform that helps users discover suitable job roles, identify skill gaps, and build a personalized learning roadmap toward their target career path.

It combines resume parsing, skill extraction, role matching, and career planning into one interactive web application.

## Overview

Many professionals and students struggle to understand:

- Which roles match their current skills
- Which skills are missing for a target job profile
- What they should learn next to improve employability

SkillGapAI solves this by analyzing a resume and comparing it against curated role and skill datasets to provide actionable recommendations.

## Features

- PDF resume upload and parsing
- Automatic technical skill extraction
- Career role recommendations based on skill similarity
- Experience-based filtering for fresher and experienced candidates
- Skill gap analysis for target roles
- Personalized learning roadmap generation
- Practical project suggestions to close missing skills
- Interactive dashboard experience built with Streamlit

## Tech Stack

- Python
- Streamlit
- pandas
- scikit-learn
- pdfplumber
- matplotlib
- Plotly

## Project Structure

```text
SkillGapAI/
├── app.py
├── requirements.txt
├── README.md
├── data/
│   └── processed/
│       ├── roles.csv
│       ├── roadmaps.csv
│       └── skills.csv
├── modules/
│   ├── parser.py
│   ├── recommender.py
│   ├── gap_analyzer.py
│   └── __init__.py
├── tests/
│   ├── test_parser.py
│   ├── test_recommender.py
│   └── test_full_pipeline.py
├── client/
├── ml_engine/
├── server/
├── scripts/
└── .gitignore
```

## How It Works

1. Upload a resume PDF.
2. Extract skills from the resume text.
3. Compare those skills against role requirements.
4. Rank the best-fitting career roles.
5. Identify missing skills required for the target job.
6. Generate a learning roadmap and project suggestions.

## Getting Started

### Prerequisites

- Python 3.10+
- pip
- Virtual environment recommended

### Installation

```bash
git clone https://github.com/ankitparida-dev/SkillGapAI.git
cd SkillGapAI
python -m venv .venv
```

Activate the environment:

Windows:
```bash
.venv\Scripts\activate
```

macOS/Linux:
```bash
source .venv/bin/activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

### Run the app

```bash
streamlit run app.py
```

Then open the local URL displayed in the terminal, usually:

```text
http://localhost:8501
```

## Testing

Run the project tests with:

```bash
pytest
```

## Contributing

Contributions are welcome. To contribute:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run the relevant tests
5. Open a pull request

## License

This project does not currently include a formal license file. Please verify repository ownership and licensing requirements before public or commercial use.

## Footer

Built with ❤️ for career growth, resume optimization, and personalized learning.

SkillGapAI helps candidates bridge the gap between their current experience and the next role they want to achieve.

Developers working on this project:
- Ankit Parida
- Rajat Semwal

## Future Improvements

- Improve resume parsing for different formats and languages
- Add deeper market-trend analytics
- Expand role and roadmap datasets
- Introduce AI-generated resume improvement suggestions
- Improve recommendation accuracy with richer job-market data
