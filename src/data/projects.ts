/*
  Edit repository names here:
  - nexus-crm
  - documind-ai
  - ecommerce-intelligence
  - orbitguard
  - cart-abandonment-nudge
*/
export type Project = {
  id: string;
  title: string;
  subtitle: string;
  category: "Full Stack" | "AI/ML" | "RAG";
  tags: string[];
  description: string;
  highlights: string[];
  stack: string[];
  githubUrl: string;
  liveUrl?: string;
  image: string;
  imageAlt: string;
  metrics?: { label: string; value: string }[];
};

export const projects: Project[] = [
  {
    id: "nexus",
    title: "Nexus-CRM",
    subtitle: "Full-stack customer and operations portal",
    category: "Full Stack",
    tags: ["React", "Flask"],
    description: "A full-stack operations portal for customer onboarding, ticket management and team collaboration. The application combines a modular API with a focused dashboard for keeping customer work moving.",
    highlights: [
      "Customer onboarding, ticket management and real-time messaging",
      "Modular REST APIs built with SQLAlchemy",
      "JWT role-based access control",
    ],
    stack: ["React", "Tailwind", "Flask", "SQLAlchemy", "PostgreSQL", "Supabase", "JWT"],
    githubUrl: "https://github.com/christo-11/Nexus-CRM",
    image: "/projects/nexus.jpg",
    imageAlt: "Nexus-CRM dashboard showing customer tickets and status filters",
  },
  {
    id: "documind",
    title: "DocuMind-AI",
    subtitle: "Local RAG document Q&A",
    category: "RAG",
    tags: ["FastAPI", "FAISS"],
    description: "A private document Q&A application that retrieves relevant context before generating answers. It is designed for PDF, DOCX and text documents with local model inference.",
    highlights: [
      "Upload PDF, DOCX and TXT documents",
      "Chunking, embeddings and FAISS similarity search",
      "Answers grounded in context from local LLMs",
    ],
    stack: ["Python", "FastAPI", "FAISS", "Ollama", "Vector Embeddings"],
    githubUrl: "https://github.com/christo-11/DocuMind-AI",
    image: "/projects/documind.jpg",
    imageAlt: "DocuMind-AI document question answering interface",
  },
  {
    id: "commerce",
    title: "E-Commerce-Intelligence",
    subtitle: "Retail predictive analytics and recommendations",
    category: "AI/ML",
    tags: ["Scikit-learn", "Plotly"],
    description: "A retail analytics platform that applies predictive models to purchasing behavior and inventory decisions using Retailrocket session data.",
    highlights: [
      "Demand forecasting and purchase propensity",
      "Session feature engineering for recommendations",
      "Interactive dashboards for trend exploration",
    ],
    stack: ["Python", "Flask", "Scikit-learn", "Pandas", "NumPy", "SQLite", "Plotly"],
    githubUrl: "https://github.com/christo-11/E-Commerce-Intelligence",
    image: "/projects/commerce.jpg",
    imageAlt: "E-Commerce Intelligence dashboard displaying retail analytics",
  },
  {
    id: "orbitguard",
    title: "OrbitGuard",
    subtitle: "Explainable satellite anomaly detection",
    category: "AI/ML",
    tags: ["XGBoost", "SHAP"],
    description: "An explainable satellite telemetry anomaly detector built around the OPSSAT-AD dataset. It combines anomaly scoring with model-level explanations.",
    highlights: [
      "XGBoost models for satellite telemetry anomalies",
      "SHAP explanations for individual predictions",
      "Interactive Streamlit and Plotly dashboard",
    ],
    stack: ["Python", "XGBoost", "SHAP", "Streamlit", "Plotly"],
    githubUrl: "https://github.com/christo-11/orbit-guard",
    image: "/projects/orbitguard.jpg",
    imageAlt: "OrbitGuard satellite telemetry anomaly detection dashboard",
  },
  {
    id: "cart-abandonment",
    title: "Cart Abandonment Prediction",
    subtitle: "Profit-based nudge optimization",
    category: "AI/ML",
    tags: ["XGBoost", "FastAPI"],
    description: "A predictive service that estimates cart abandonment risk and uses a profit-based threshold to decide who should receive a nudge.",
    highlights: [
      "Compares AdaBoost, XGBoost and CatBoost",
      "Uses a profit-based nudge threshold",
      "Exposes predictions through FastAPI",
    ],
    stack: ["Python", "AdaBoost", "XGBoost", "CatBoost", "FastAPI"],
    githubUrl: "https://github.com/christo-11/cart-abandonment-prediction",
    image: "/projects/cart-abandonment.jpg",
    imageAlt: "Cart abandonment prediction dashboard with nudge recommendations",
  },
];
