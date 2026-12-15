const projects = [
  {
    id: "nexus",
    title: "Nexus-CRM",
    subtitle: "Full Stack CRM Portal",
    category: "Full Stack",
    tag: "React · Flask",
    stack: "React + Flask",
    db: "PostgreSQL",
    image: "assets/images/card-1.jpg",
    panelImage: "assets/images/panel-main.jpg",
    description: "Nexus-CRM brings customer onboarding, ticket management and team messaging into one focused operations portal. Modular REST APIs use SQLAlchemy ORM with Supabase PostgreSQL. JWT role-based access keeps every workflow secure, while automated status tracking helps teams move work forward."
  },
  {
    id: "documind",
    title: "DocuMind-AI",
    subtitle: "Local RAG Q&A App",
    category: "RAG",
    tag: "FastAPI · FAISS",
    stack: "FAISS + Ollama",
    db: "Vector Embeddings",
    image: "assets/images/card-2.jpg",
    panelImage: "assets/images/card-2.jpg",
    description: "DocuMind-AI lets users upload PDF, DOCX and TXT documents and ask precise questions through a local RAG pipeline. FastAPI coordinates document chunking, vector embeddings and FAISS similarity search. Ollama serves the local language model, keeping document Q&A private and responsive."
  },
  {
    id: "commerce",
    title: "E-Commerce Intelligence",
    subtitle: "Retail Predictive Analytics",
    category: "AI/ML",
    tag: "Scikit-learn · Plotly",
    stack: "Python + Flask",
    db: "SQLite",
    image: "assets/images/card-3.jpg",
    panelImage: "assets/images/card-3.jpg",
    description: "E-Commerce Intelligence analyzes Retailrocket session data to forecast demand and purchase propensity. Feature engineering and Scikit-learn models surface inventory insights and personalized recommendations. Interactive Plotly dashboards make conversion, sales and customer trends easy to explore."
  }
];

const grid = document.getElementById("projectGrid");
const detailTitle = document.getElementById("detailTitle");
const detailDescription = document.getElementById("detailDescription");
const detailStack = document.getElementById("detailStack");
const detailDb = document.getElementById("detailDb");
const detailImage = document.getElementById("detailImage");

function renderProjects(filter = "All") {
  const visible = filter === "All" ? projects : projects.filter(project => project.category === filter);
  grid.innerHTML = visible.map(project => `
    <article class="project-card ${project.id === "nexus" ? "selected" : ""}" data-project="${project.id}" tabindex="0">
      <div class="project-image">
        <img src="${project.image}" alt="${project.title} project artwork">
        <span class="tech-pill">${project.tag}</span>
        <button class="card-heart" aria-label="Favorite ${project.title}">
          <svg viewBox="0 0 24 24"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 0 0 0-7.78z"/></svg>
        </button>
      </div>
      <div class="project-author">
        <span class="card-avatar">CV</span>
        <div><h3>${project.title}</h3><p>Christo Varghese</p></div>
      </div>
      <div class="project-meta">
        <div class="meta-left"><span>Primary Stack</span><strong>${project.stack}</strong></div>
        <div class="meta-right"><span>Category</span><strong>${project.category}</strong></div>
      </div>
    </article>
  `).join("");

  grid.querySelectorAll(".project-card").forEach(card => {
    const activate = () => selectProject(card.dataset.project);
    card.addEventListener("click", activate);
    card.addEventListener("keydown", event => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        activate();
      }
    });
  });
}

function selectProject(id) {
  const project = projects.find(item => item.id === id);
  if (!project) return;
  detailTitle.textContent = project.title;
  detailDescription.textContent = project.description;
  detailStack.textContent = project.stack;
  detailDb.textContent = project.db;
  detailImage.src = project.panelImage;
  detailImage.alt = `${project.title} project artwork`;
  grid.querySelectorAll(".project-card").forEach(card => card.classList.toggle("selected", card.dataset.project === id));
}

document.querySelectorAll(".project-tab").forEach(tab => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".project-tab").forEach(item => item.classList.remove("active"));
    tab.classList.add("active");
    renderProjects(tab.dataset.filter);
  });
});

document.querySelectorAll(".side-icon").forEach(icon => {
  icon.addEventListener("click", () => {
    document.querySelectorAll(".side-icon").forEach(item => item.classList.remove("active"));
    icon.classList.add("active");
  });
});

document.getElementById("techArrow").addEventListener("click", () => {
  document.getElementById("techRow").scrollBy({ left: 180, behavior: "smooth" });
});

document.querySelector(".search-box input").addEventListener("input", event => {
  const query = event.target.value.trim().toLowerCase();
  document.querySelectorAll(".project-card").forEach(card => {
    card.hidden = query.length > 0 && !card.textContent.toLowerCase().includes(query);
  });
});

renderProjects();
selectProject("nexus");
