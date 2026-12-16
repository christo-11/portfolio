export const techGroups = {
  "Languages & Tools": ["Python", "JavaScript", "TypeScript", "SQL", "HTML5", "CSS3", "Git", "GitHub", "Linux"],
  "ML & Data": ["Scikit-learn", "XGBoost", "LightGBM", "CatBoost", "Pandas", "NumPy", "SHAP", "Plotly", "Jupyter"],
  "GenAI & RAG": ["FAISS", "Ollama", "Vector Embeddings", "FastAPI", "REST APIs"],
  "Full Stack": ["React", "Next.js", "Tailwind CSS", "Flask", "PostgreSQL", "Supabase", "SQLAlchemy", "JWT"],
} as const;

export const allTech = [...new Set(Object.values(techGroups).flat())];
