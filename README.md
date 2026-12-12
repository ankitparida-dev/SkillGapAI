# 🚀 SkillGapAI: Resume-Based Career Recommendation System

![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Node.js](https://img.shields.io/badge/Node.js-43853D?style=for-the-badge&logo=node.js&logoColor=white)
![Express.js](https://img.shields.io/badge/Express.js-404D59?style=for-the-badge)
![MongoDB](https://img.shields.io/badge/MongoDB-4EA94B?style=for-the-badge&logo=mongodb&logoColor=white)
![Python](https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white)
![Scikit-Learn](https://img.shields.io/badge/scikit--learn-%23F7931E.svg?style=for-the-badge&logo=scikit-learn&logoColor=white)

**SkillGapAI** is a full-stack, AI-powered **Resume-Based Career Recommendation System**. It analyzes a candidate's resume against real-world job market data to generate accurate career matches, identify skill gaps, and provide actionable learning roadmaps.

🔗 **Live Demo:** [https://skill-gap-ai-one.vercel.app/](https://skill-gap-ai-one.vercel.app/) 

---

## 💡 The Problem & Solution

**The Problem:** Job seekers often apply blindly, not knowing which roles match their current skills, or what specific skills they are missing for their target job descriptions. Generic resume scanners fail to provide quantitative analysis or actionable next steps.

**The Solution:** SkillGapAI parses a PDF resume, extracts technical skills, and uses a **TF-IDF + Cosine Similarity** model to recommend the **Top 3 Career Roles**. It calculates an ATS match score, identifies precise skill gaps, and generates a week-by-week learning roadmap. It also features a **Job Description Matcher** and a **Kanban Application Tracker**.

---

## 🏗️ System Architecture (MERN + Python Microservice)

One of the core engineering challenges was integrating a high-performance REST API with a heavy Python Machine Learning engine.

1. **React (Frontend):** Handles UI state, dynamic charts (Recharts), and secure routing.
2. **Node.js/Express (Backend):** Acts as the API Gateway. Handles JWT Auth, MongoDB transactions, and file uploads (Multer).
3. **The Bridge:** When a resume is uploaded, Node.js uses **`child_process.spawn()`** to execute the Python ML script asynchronously. This ensures the **Node.js Event Loop remains non-blocking** during heavy ML computations.
4. **Python (ML Engine):** Loads serialized `.pkl` models, parses the PDF using `pdfplumber`, computes similarity, and returns JSON via `stdout`.
5. **MongoDB (Database):** Stores user data, analysis history, and application tracking.

---

## ✨ Key Engineering Features

### 🧠 Recommendation Engine & Machine Learning
*   **Custom TF-IDF Pipeline:** Trained on 100+ tech roles from real-world survey data. Computes Cosine Similarity to rank the Top 3 career matches.
*   **Smart JD Matcher:** Upload a Job Description (PDF). The Python engine extracts text, auto-detects the role, and calculates an exact match score.
*   **Out-of-Catalog Handling:** If a JD asks for a niche role not in the dataset, the engine extracts skills directly from the JD text and maps it to the closest catalog role.
*   **Dynamic Roadmap Generation:** Maps missing skills to a week-by-week upskilling curriculum.

### 💻 Backend Engineering
*   **JWT Authentication:** Secure login/register flow with protected routes via custom middleware.
*   **Role-Based Access Control (RBAC):** A custom `isAdmin` middleware protects the Admin Analytics dashboard.
*   **MongoDB Aggregation:** Used `$group`, `$sort`, and `$limit` pipelines to generate platform-wide analytics (most matched roles, recent signups).
*   **Observability:** Implemented **Winston + Morgan** for production-grade logging (HTTP request latency, error tracking, and file transport).
*   **File Handling:** Used Multer to validate and handle multipart/form-data (Resume + JD), with automated file cleanup after processing.

### 🎨 Frontend & UX
*   **Interactive Simulator:** A "What-If" simulator where users can click missing skills to see their ATS score increase in real-time (React State).
*   **Kanban Tracker:** A full CRUD Application Tracker with status updates and specific interview round tracking (OA, Technical, HR).
*   **Premium UI:** Fully responsive, glassmorphism design, with Dark/Light mode support using Tailwind CSS.

---

## 🛠️ Tech Stack

| Category | Technologies |
| :--- | :--- |
| **Frontend** | React 18, Vite, Tailwind CSS, React Router, Axios, Recharts, Lucide Icons |
| **Backend** | Node.js, Express.js, MongoDB Atlas, Mongoose, JWT, Multer, Morgan, Winston |
| **Machine Learning** | Python, Scikit-Learn, Pandas, Joblib, pdfplumber |
| **DevOps & APIs** | Docker, Render, Vercel, GitHub REST API, Postman |

---

## 📂 Project Structure

```text
SkillGapAI/
├── client/                 # React Frontend (Vite)
│   ├── src/
│   │   ├── components/     # Reusable UI (Layout, Dashboard, Results)
│   │   ├── pages/          # App Routes (Home, Tracker, Admin, etc.)
│   │   ├── hooks/          # Custom Hooks (useAuth, useTheme)
│   │   └── services/       # Axios API configuration
│   └── vercel.json         # SPA Routing fix for Vercel
│
├── server/                 # Node.js Backend
│   ├── controllers/        # Business Logic
│   ├── middleware/         # JWT Auth, Multer, Admin checks
│   ├── models/             # Mongoose Schemas (User, Analysis, Application)
│   ├── routes/             # REST API Endpoints
│   ├── services/           # pythonBridge.js (child_process)
│   ├── utils/              # Winston Logger
│   ├── logs/               # Error and Combined logs
│   └── Dockerfile          # For Render deployment (Node + Python)
│
├── ml_engine/              # Python ML Engine
│   ├── app.py              # Main inference script
│   ├── models/             # Serialized .pkl models
│   ├── modules/            # parser.py, gap_analyzer.py
│   ├── data/               # Cleaned CSV datasets
│   └── requirements.txt
│
└── README.md
