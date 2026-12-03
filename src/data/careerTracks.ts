import {
  CareerOSState,
  CareerRecommendation,
  InternshipItem,
  LearningResource,
  OpportunityItem,
  ProjectItem,
  RoadmapMilestone,
  SkillItem,
} from "../types/careeros";

export interface TrackTemplate {
  role: string;
  skills: SkillItem[];
  roadmap: RoadmapMilestone[];
  projectIdeas: ProjectItem[];
}

export const PRESET_CAREER_TRACKS = [
  "AI/ML Engineer",
  "Full-Stack Software Engineer",
  "Cloud & DevOps Architect",
  "Product Data Scientist",
] as const;

export const TRACK_TEMPLATES: Record<string, TrackTemplate> = {
  "AI/ML Engineer": {
    role: "AI/ML Engineer",
    skills: [
      { id: "sk-py", name: "Python", category: "Language", proficiency: 88, targetLevel: 95, acquired: true },
      { id: "sk-math", name: "Linear Algebra & Probability", category: "Core Theory", proficiency: 76, targetLevel: 85, acquired: true },
      { id: "sk-pt", name: "PyTorch", category: "Framework", proficiency: 72, targetLevel: 88, acquired: true },
      { id: "sk-rag", name: "LLM & RAG Pipelines", category: "Framework", proficiency: 68, targetLevel: 85, acquired: true },
      { id: "sk-sql", name: "SQL & Vector Databases", category: "Tooling", proficiency: 62, targetLevel: 80, acquired: true },
      { id: "sk-mlops", name: "MLOps & Model Serving", category: "Tooling", proficiency: 35, targetLevel: 78, acquired: false },
      { id: "sk-eval", name: "Model Evaluation & Benchmarks", category: "Core Theory", proficiency: 40, targetLevel: 80, acquired: false },
      { id: "sk-cuda", name: "Distributed Training / GPU Profiling", category: "Core Theory", proficiency: 22, targetLevel: 65, acquired: false },
    ],
    roadmap: [
      {
        id: "rm-aiml-1",
        week: 1,
        title: "Mathematical Foundations & Python Vectorization",
        focusArea: "NumPy, Linear Algebra & Gradient Descent",
        deliverable: "From-scratch neural network classifier in NumPy",
        tasks: [
          { id: "t-1-1", label: "Review matrix calculus and backpropagation derivations", completed: true },
          { id: "t-1-2", label: "Implement vectorized mini-batch SGD without deep learning frameworks", completed: true },
          { id: "t-1-3", label: "Benchmark training convergence on MNIST validation split", completed: true },
        ],
      },
      {
        id: "rm-aiml-2",
        week: 2,
        title: "PyTorch Architecture & Experiment Tracking",
        focusArea: "PyTorch nn.Module, DataLoaders & Loss Functions",
        deliverable: "Fine-tuned ResNet / Transformer baseline with experiment logs",
        tasks: [
          { id: "t-2-1", label: "Build custom PyTorch Dataset and mixed-precision training loop", completed: true },
          { id: "t-2-2", label: "Implement early stopping and validation F1 logging", completed: true },
          { id: "t-2-3", label: "Write reproducible training README and hyperparameter table", completed: false },
        ],
      },
      {
        id: "rm-aiml-3",
        week: 3,
        title: "Retrieval-Augmented Generation & Vector Search",
        focusArea: "Embeddings, Chunking Strategies & Grounded LLM APIs",
        deliverable: "Citation-backed technical documentation Q&A engine",
        tasks: [
          { id: "t-3-1", label: "Compare dense vs. hybrid BM25 + semantic retrieval recall", completed: true },
          { id: "t-3-2", label: "Build structured JSON output evaluation harness", completed: false },
          { id: "t-3-3", label: "Deploy FastAPI inference endpoint with latency profiling", completed: false },
        ],
      },
      {
        id: "rm-aiml-4",
        week: 4,
        title: "Evaluation Suites & Guardrails",
        focusArea: "LLM-as-a-Judge, Hallucination Checks & Regression Tests",
        deliverable: "Automated 50-case golden evaluation suite in CI",
        tasks: [
          { id: "t-4-1", label: "Curate 50 adversarial and edge-case test prompts", completed: false },
          { id: "t-4-2", label: "Measure precision, recall, and p95 inference latency", completed: false },
          { id: "t-4-3", label: "Publish architecture write-up on GitHub portfolio", completed: false },
        ],
      },
      {
        id: "rm-aiml-5",
        week: 5,
        title: "MLOps Packaging & Production Inference",
        focusArea: "Docker, Model Quantization & API Observability",
        deliverable: "Containerized ML microservice ready for cloud deployment",
        tasks: [
          { id: "t-5-1", label: "Containerize model inference server with multi-stage Dockerfile", completed: false },
          { id: "t-5-2", label: "Add structured request logging and fallback handling", completed: false },
          { id: "t-5-3", label: "Run load test simulating 50 concurrent inference requests", completed: false },
        ],
      },
      {
        id: "rm-aiml-6",
        week: 6,
        title: "AI/ML Technical Interview Readiness",
        focusArea: "ML System Design, Coding & Portfolio Storytelling",
        deliverable: "3 mock ML system design walkthroughs completed",
        tasks: [
          { id: "t-6-1", label: "Practice 15 Python data structure & tensor manipulation problems", completed: false },
          { id: "t-6-2", label: "Prepare 2-minute STAR stories for each portfolio project", completed: false },
          { id: "t-6-3", label: "Submit tailored AI/ML resume to top 5 internship targets", completed: false },
        ],
      },
    ],
    projectIdeas: [
      {
        id: "proj-aiml-1",
        title: "CiteGuard: Hybrid RAG Research Copilot with Grounding Evaluator",
        difficulty: "Intermediate",
        estimatedTime: "2 Weeks",
        technologies: ["Python", "PyTorch", "Gemini API", "FAISS", "FastAPI"],
        description:
          "Build an academic paper assistant that pairs hybrid BM25 + semantic embeddings with an automated citation verification pass that scores every generated claim against source paragraphs.",
        deliverables: [
          "PDF parser with semantic section chunking",
          "Hybrid retrieval pipeline with top-k reranking",
          "Evaluation dashboard tracking citation precision across 40 queries",
        ],
        impactStatement:
          "Engineered a hybrid RAG pipeline over 1,200+ research chunks, achieving 94% citation grounding accuracy while cutting query latency by 38%.",
        status: "Completed",
        githubUrl: "https://github.com/mayalin-dev/citeguard-rag",
        relevantRoles: ["AI/ML Engineer", "Product Data Scientist"],
      },
      {
        id: "proj-aiml-2",
        title: "PulseML: Real-Time Model Drift & Calibration Monitor",
        difficulty: "Advanced",
        estimatedTime: "3 Weeks",
        technologies: ["Python", "Scikit-Learn", "Docker", "PostgreSQL", "React"],
        description:
          "Create an MLOps observability tool that computes Population Stability Index (PSI) and prediction confidence calibration drift on live tabular inference streams.",
        deliverables: [
          "Streaming drift detector using KS-test and PSI",
          "Containerized scoring API with Prometheus-style metrics",
          "Interactive drift alert UI with retraining trigger",
        ],
        impactStatement:
          "Built an automated ML drift detection service monitoring 12 feature distributions, flagging covariate shift within 60 seconds of synthetic injection.",
        status: "In Progress",
        relevantRoles: ["AI/ML Engineer", "Cloud & DevOps Architect"],
      },
      {
        id: "proj-aiml-3",
        title: "CodeLens: AST-Aware Semantic Codebase Search Engine",
        difficulty: "Intermediate",
        estimatedTime: "10 Days",
        technologies: ["Python", "Tree-sitter", "Vector Embeddings", "TypeScript"],
        description:
          "Parse TypeScript and Python repositories at the function-AST boundary rather than naive line chunks, enabling natural-language search across large codebases.",
        deliverables: [
          "Tree-sitter function & class extractor",
          "Cosine similarity ranking index",
          "Side-by-side comparison vs. naive fixed-window chunking",
        ],
        impactStatement:
          "Implemented AST-boundary code chunking that improved Top-5 retrieval accuracy by 27% compared to fixed-token splitting.",
        status: "Idea",
        relevantRoles: ["AI/ML Engineer", "Full-Stack Software Engineer"],
      },
    ],
  },
  "Full-Stack Software Engineer": {
    role: "Full-Stack Software Engineer",
    skills: [
      { id: "sk-ts", name: "TypeScript & JavaScript", category: "Language", proficiency: 85, targetLevel: 95, acquired: true },
      { id: "sk-react", name: "React & Modern State Architecture", category: "Framework", proficiency: 82, targetLevel: 92, acquired: true },
      { id: "sk-node", name: "Node.js & Express REST APIs", category: "Framework", proficiency: 74, targetLevel: 88, acquired: true },
      { id: "sk-sql2", name: "PostgreSQL & Schema Design", category: "Tooling", proficiency: 65, targetLevel: 85, acquired: true },
      { id: "sk-auth", name: "OAuth, JWT & API Security", category: "Core Theory", proficiency: 54, targetLevel: 82, acquired: false },
      { id: "sk-test", name: "Automated Testing (Vitest / Playwright)", category: "Tooling", proficiency: 42, targetLevel: 80, acquired: false },
      { id: "sk-sys", name: "Caching, Queues & System Design", category: "Core Theory", proficiency: 38, targetLevel: 78, acquired: false },
      { id: "sk-ci", name: "Docker & CI/CD Pipelines", category: "Tooling", proficiency: 45, targetLevel: 75, acquired: false },
    ],
    roadmap: [
      {
        id: "rm-fs-1",
        week: 1,
        title: "Type-Safe Frontend Architecture",
        focusArea: "React 19, TypeScript Generics & Accessible UI Systems",
        deliverable: "Reusable component library with keyboard navigation",
        tasks: [
          { id: "fs-1-1", label: "Eliminate implicit any types across client state hooks", completed: true },
          { id: "fs-1-2", label: "Implement optimistic UI updates with error rollback", completed: true },
          { id: "fs-1-3", label: "Audit WCAG contrast and keyboard focus states", completed: false },
        ],
      },
      {
        id: "rm-fs-2",
        week: 2,
        title: "Relational Modeling & Backend APIs",
        focusArea: "PostgreSQL Indexing, Transactions & Input Validation",
        deliverable: "REST API with Zod validation and parameterized queries",
        tasks: [
          { id: "fs-2-1", label: "Design normalized relational schema with foreign-key constraints", completed: true },
          { id: "fs-2-2", label: "Add pagination, rate limiting, and structured error middleware", completed: false },
          { id: "fs-2-3", label: "Profile N+1 query bottlenecks and add composite indexes", completed: false },
        ],
      },
      {
        id: "rm-fs-3",
        week: 3,
        title: "Authentication & Role-Based Access Control",
        focusArea: "Session Security, RBAC & CSRF Protection",
        deliverable: "Secure multi-role workspace API",
        tasks: [
          { id: "fs-3-1", label: "Implement password hashing and short-lived access tokens", completed: false },
          { id: "fs-3-2", label: "Enforce server-side resource ownership checks on every route", completed: false },
          { id: "fs-3-3", label: "Write integration tests verifying unauthorized access returns 403", completed: false },
        ],
      },
      {
        id: "rm-fs-4",
        week: 4,
        title: "End-to-End Testing & Performance",
        focusArea: "Playwright E2E, Bundle Splitting & Caching",
        deliverable: "Zero-flake E2E test suite in GitHub Actions",
        tasks: [
          { id: "fs-4-1", label: "Write 10 critical-path Playwright tests covering core flows", completed: false },
          { id: "fs-4-2", label: "Add Redis caching layer for expensive read endpoints", completed: false },
          { id: "fs-4-3", label: "Reduce client bundle size via route-level code splitting", completed: false },
        ],
      },
    ],
    projectIdeas: [
      {
        id: "proj-fs-1",
        title: "SprintPulse: Real-Time Collaborative Engineering Triage Board",
        difficulty: "Intermediate",
        estimatedTime: "2 Weeks",
        technologies: ["TypeScript", "React", "Express", "WebSockets", "PostgreSQL"],
        description:
          "Build a multiplayer issue triage board supporting keyboard-first shortcuts, optimistic drag-and-drop transitions, and conflict-safe live synchronization.",
        deliverables: [
          "WebSocket room sync with reconnect replay",
          "Normalized PostgreSQL schema with audit log",
          "Keyboard command palette (Cmd+K)",
        ],
        impactStatement:
          "Architected a real-time collaborative triage board supporting sub-50ms optimistic UI updates and zero-conflict multi-tab state sync.",
        status: "Completed",
        relevantRoles: ["Full-Stack Software Engineer"],
      },
      {
        id: "proj-fs-2",
        title: "RateShield: Distributed API Gateway & Usage Analytics Console",
        difficulty: "Advanced",
        estimatedTime: "3 Weeks",
        technologies: ["Node.js", "TypeScript", "Redis", "Docker", "Recharts"],
        description:
          "Implement token-bucket and sliding-window rate limiters behind a lightweight reverse proxy with live per-tenant quota visualizations.",
        deliverables: [
          "Sliding-window Redis Lua script limiter",
          "Tenant API key provisioning & usage dashboard",
          "Load-test benchmark report",
        ],
        impactStatement:
          "Designed a Redis-backed sliding-window rate limiter sustaining 4,500 req/sec with <3ms proxy overhead.",
        status: "Idea",
        relevantRoles: ["Full-Stack Software Engineer", "Cloud & DevOps Architect"],
      },
    ],
  },
  "Cloud & DevOps Architect": {
    role: "Cloud & DevOps Architect",
    skills: [
      { id: "sk-linux", name: "Linux & Shell Scripting", category: "Core Theory", proficiency: 78, targetLevel: 90, acquired: true },
      { id: "sk-docker", name: "Docker & Containerization", category: "Tooling", proficiency: 75, targetLevel: 92, acquired: true },
      { id: "sk-k8s", name: "Kubernetes Orchestration", category: "Framework", proficiency: 48, targetLevel: 85, acquired: false },
      { id: "sk-tf", name: "Terraform (Infrastructure as Code)", category: "Tooling", proficiency: 44, targetLevel: 85, acquired: false },
      { id: "sk-cicd", name: "GitHub Actions & CI/CD", category: "Tooling", proficiency: 72, targetLevel: 88, acquired: true },
      { id: "sk-obs", name: "Prometheus, Grafana & OpenTelemetry", category: "Tooling", proficiency: 40, targetLevel: 82, acquired: false },
      { id: "sk-net", name: "Cloud Networking, VPCs & IAM", category: "Core Theory", proficiency: 52, targetLevel: 85, acquired: false },
    ],
    roadmap: [
      {
        id: "rm-cl-1",
        week: 1,
        title: "Production Container Hardening",
        focusArea: "Multi-stage Dockerfiles, Non-root Users & SBOMs",
        deliverable: "Hardened container pipeline with automated vulnerability scan",
        tasks: [
          { id: "cl-1-1", label: "Convert sample app to distroless non-root container image", completed: true },
          { id: "cl-1-2", label: "Integrate Trivy container scanning in CI workflow", completed: false },
          { id: "cl-1-3", label: "Reduce image size by >60% using multi-stage builds", completed: false },
        ],
      },
      {
        id: "rm-cl-2",
        week: 2,
        title: "Terraform IaC & Least-Privilege IAM",
        focusArea: "Modular Terraform, Remote State & Cloud VPCs",
        deliverable: "Reproducible 3-tier VPC + managed database Terraform module",
        tasks: [
          { id: "cl-2-1", label: "Write reusable VPC, subnet, and security-group modules", completed: false },
          { id: "cl-2-2", label: "Enforce least-privilege IAM service accounts", completed: false },
          { id: "cl-2-3", label: "Add terraform plan PR checks in GitHub Actions", completed: false },
        ],
      },
      {
        id: "rm-cl-3",
        week: 3,
        title: "Kubernetes & Zero-Downtime Rollouts",
        focusArea: "Deployments, Probes, HPA & Helm Charts",
        deliverable: "Auto-scaling Kubernetes service with readiness probes",
        tasks: [
          { id: "cl-3-1", label: "Configure liveness, readiness, and resource limits", completed: false },
          { id: "cl-3-2", label: "Set up Horizontal Pod Autoscaler under CPU load test", completed: false },
          { id: "cl-3-3", label: "Simulate rolling update rollback with zero dropped requests", completed: false },
        ],
      },
    ],
    projectIdeas: [
      {
        id: "proj-cl-1",
        title: "ZeroDrift: GitOps Terraform & Kubernetes Canary Platform",
        difficulty: "Advanced",
        estimatedTime: "3 Weeks",
        technologies: ["Terraform", "Kubernetes", "GitHub Actions", "Prometheus", "Docker"],
        description:
          "Build an automated preview-environment platform that provisions isolated Kubernetes namespaces per pull request and monitors p99 error budgets before promoting canary traffic.",
        deliverables: [
          "Modular Terraform cluster blueprint",
          "Automated PR ephemeral environment workflow",
          "SLO burn-rate alert dashboard",
        ],
        impactStatement:
          "Automated ephemeral PR environments via Terraform and Kubernetes, cutting environment provisioning time from 45 minutes to 4 minutes.",
        status: "In Progress",
        relevantRoles: ["Cloud & DevOps Architect"],
      },
    ],
  },
  "Product Data Scientist": {
    role: "Product Data Scientist",
    skills: [
      { id: "sk-py-ds", name: "Python (Pandas / NumPy / SciPy)", category: "Language", proficiency: 84, targetLevel: 92, acquired: true },
      { id: "sk-sql-ds", name: "Advanced SQL & Window Functions", category: "Language", proficiency: 79, targetLevel: 94, acquired: true },
      { id: "sk-ab", name: "A/B Testing & Causal Inference", category: "Core Theory", proficiency: 58, targetLevel: 88, acquired: false },
      { id: "sk-viz", name: "Metric Trees & Executive Storytelling", category: "Core Theory", proficiency: 70, targetLevel: 85, acquired: true },
      { id: "sk-ml-ds", name: "Predictive Modeling & Uplift Trees", category: "Framework", proficiency: 62, targetLevel: 82, acquired: true },
      { id: "sk-dbt", name: "dbt & Analytics Engineering", category: "Tooling", proficiency: 35, targetLevel: 76, acquired: false },
    ],
    roadmap: [
      {
        id: "rm-ds-1",
        week: 1,
        title: "SQL Cohort & Funnel Mastery",
        focusArea: "Window Functions, Retention Cohorts & Sessionization",
        deliverable: "SaaS 90-day retention cohort & activation funnel report",
        tasks: [
          { id: "ds-1-1", label: "Write DAU/WAU stickiness and cohort retention SQL queries", completed: true },
          { id: "ds-1-2", label: "Identify top activation drop-off funnel stage", completed: false },
          { id: "ds-1-3", label: "Build clean metric tree linking North Star to lever metrics", completed: false },
        ],
      },
      {
        id: "rm-ds-2",
        week: 2,
        title: "Experimentation & Power Analysis",
        focusArea: "Sample Size, CUPED Variance Reduction & Novelty Effects",
        deliverable: "End-to-end A/B test simulator and readout memo",
        tasks: [
          { id: "ds-2-1", label: "Calculate minimum detectable effect & sample duration", completed: false },
          { id: "ds-2-2", label: "Run t-test, Mann-Whitney, and guardrail metric checks", completed: false },
          { id: "ds-2-3", label: "Draft 1-page ship/no-ship product recommendation memo", completed: false },
        ],
      },
    ],
    projectIdeas: [
      {
        id: "proj-ds-1",
        title: "GrowthLens: Product Experimentation & Churn Propensity Lab",
        difficulty: "Intermediate",
        estimatedTime: "2 Weeks",
        technologies: ["Python", "SQL", "SciPy", "Scikit-Learn", "Recharts"],
        description:
          "Simulate a subscription SaaS product dataset and build a complete experimentation engine + SHAP-explainable churn propensity model.",
        deliverables: [
          "SQL cohort retention pipeline",
          "CUPED variance-reduced A/B test calculator",
          "Executive product readout deck",
        ],
        impactStatement:
          "Built an experimentation & churn attribution suite identifying 3 high-leverage onboarding triggers linked to +18% Week-4 retention.",
        status: "Idea",
        relevantRoles: ["Product Data Scientist", "AI/ML Engineer"],
      },
    ],
  },
};

export const INITIAL_LEARNING_RESOURCES: LearningResource[] = [
  {
    id: "res-1",
    title: "CS229 / Practical Deep Learning with PyTorch",
    provider: "Stanford / Fast.ai",
    type: "Course",
    duration: "24 hrs",
    relevantRoles: ["AI/ML Engineer", "Product Data Scientist"],
    skillsCovered: ["PyTorch", "Linear Algebra & Probability"],
    progress: 75,
    status: "In Progress",
    url: "https://course.fast.ai",
  },
  {
    id: "res-2",
    title: "Full-Stack Open: Modern TypeScript, React & Node",
    provider: "University of Helsinki",
    type: "Course",
    duration: "30 hrs",
    relevantRoles: ["Full-Stack Software Engineer"],
    skillsCovered: ["TypeScript & JavaScript", "React & Modern State Architecture", "Node.js & Express REST APIs"],
    progress: 90,
    status: "In Progress",
    url: "https://fullstackopen.com",
  },
  {
    id: "res-3",
    title: "Designing LLM & RAG Evaluation Systems",
    provider: "DeepLearning.AI",
    type: "Certification",
    duration: "8 hrs",
    relevantRoles: ["AI/ML Engineer"],
    skillsCovered: ["LLM & RAG Pipelines", "Model Evaluation & Benchmarks"],
    progress: 100,
    status: "Completed",
    url: "https://www.deeplearning.ai",
  },
  {
    id: "res-4",
    title: "AWS Certified Solutions Architect & Kubernetes Prep",
    provider: "CNCF / AWS Skill Builder",
    type: "Certification",
    duration: "18 hrs",
    relevantRoles: ["Cloud & DevOps Architect", "Full-Stack Software Engineer"],
    skillsCovered: ["Docker & Containerization", "Kubernetes Orchestration", "Cloud Networking, VPCs & IAM"],
    progress: 40,
    status: "In Progress",
    url: "https://skillbuilder.aws",
  },
  {
    id: "res-5",
    title: "Python Data Science & Causal Experimentation Track",
    provider: "Mode Analytics / Kaggle",
    type: "Language",
    duration: "14 hrs",
    relevantRoles: ["Product Data Scientist", "AI/ML Engineer"],
    skillsCovered: ["Python", "SQL & Vector Databases", "A/B Testing & Causal Inference"],
    progress: 60,
    status: "In Progress",
    url: "https://www.kaggle.com/learn",
  },
  {
    id: "res-6",
    title: "Production MLOps & Containerized Model Serving",
    provider: "Made With ML",
    type: "Documentation",
    duration: "12 hrs",
    relevantRoles: ["AI/ML Engineer", "Cloud & DevOps Architect"],
    skillsCovered: ["MLOps & Model Serving", "Docker & Containerization"],
    progress: 20,
    status: "In Progress",
    url: "https://madewithml.com",
  },
];

export const SAMPLE_OPPORTUNITIES: OpportunityItem[] = [
  {
    id: "opp-1",
    title: "Global Applied AI Builders Hackathon (Sample)",
    organizer: "University AI Consortium",
    category: "Hackathon",
    deadline: "2026-12-18",
    format: "Hybrid",
    prizeOrBenefit: "$15,000 Prize Pool & Cloud Credits",
    relevantRoles: ["AI/ML Engineer", "Full-Stack Software Engineer", "Product Data Scientist"],
    description:
      "48-hour build sprint focused on grounded LLM agents, evaluation harnesses, and real-world developer productivity tools.",
    bookmarked: true,
    isSample: true,
  },
  {
    id: "opp-2",
    title: "Cloud Native & Kubernetes Campus Challenge (Sample)",
    organizer: "Open Cloud Foundation",
    category: "Competition",
    deadline: "2026-12-28",
    format: "Online",
    prizeOrBenefit: "CNCF Exam Vouchers & Mentorship",
    relevantRoles: ["Cloud & DevOps Architect", "Full-Stack Software Engineer"],
    description:
      "Diagnose real container networking bottlenecks, optimize Terraform templates, and automate zero-downtime rollouts.",
    bookmarked: false,
    isSample: true,
  },
  {
    id: "opp-3",
    title: "Undergraduate Research & Applied ML Fellowship (Sample)",
    organizer: "Horizon STEM Scholars",
    category: "Scholarship",
    deadline: "2027-01-15",
    format: "Online",
    prizeOrBenefit: "$5,000 Stipend + Faculty Lab Placement",
    relevantRoles: ["AI/ML Engineer", "Product Data Scientist"],
    description:
      "Merit fellowship supporting undergraduate juniors building open-source machine learning benchmarks and reproducible datasets.",
    bookmarked: true,
    isSample: true,
  },
  {
    id: "opp-4",
    title: "System Design & Distributed APIs Live Workshop (Sample)",
    organizer: "Bay Area Engineering Guild",
    category: "Workshop",
    deadline: "2026-12-12",
    format: "In-Person",
    prizeOrBenefit: "Portfolio Architecture Review",
    relevantRoles: ["Full-Stack Software Engineer", "Cloud & DevOps Architect"],
    description:
      "Hands-on 3-hour architecture lab covering rate limiting, caching strategies, and API reliability patterns.",
    bookmarked: false,
    isSample: true,
  },
  {
    id: "opp-5",
    title: "Product Analytics & Experimentation Case Bowl (Sample)",
    organizer: "DataCraft Collegiate League",
    category: "Competition",
    deadline: "2027-01-08",
    format: "Online",
    prizeOrBenefit: "$3,500 Award + Fast-Track Interviews",
    relevantRoles: ["Product Data Scientist", "AI/ML Engineer"],
    description:
      "Analyze noisy telemetry logs, design an A/B testing framework, and deliver an executive product decision memo.",
    bookmarked: false,
    isSample: true,
  },
];

export const SAMPLE_INTERNSHIPS: InternshipItem[] = [
  {
    id: "int-1",
    title: "Applied AI / ML Engineering Intern (Sample)",
    company: "Vertexa Labs",
    location: "San Francisco, CA (Hybrid)",
    type: "Summer Internship",
    compensation: "$54 / hr",
    eligibility: "Junior/Senior in CS, Data Science, or EE · Graduating 2027–2028",
    requiredSkills: ["Python", "PyTorch", "LLM & RAG Pipelines", "SQL & Vector Databases", "Model Evaluation & Benchmarks"],
    relevantRoles: ["AI/ML Engineer"],
    deadline: "2027-01-20",
    status: "Interviewing",
    isSample: true,
  },
  {
    id: "int-2",
    title: "Software Engineer Intern, Full-Stack Platform (Sample)",
    company: "Linearity Cloud",
    location: "Remote / Seattle, WA",
    type: "Summer Internship",
    compensation: "$50 / hr",
    eligibility: "B.S./M.S. CS student · Strong TypeScript & API fundamentals",
    requiredSkills: ["TypeScript & JavaScript", "React & Modern State Architecture", "Node.js & Express REST APIs", "SQL & Vector Databases"],
    relevantRoles: ["Full-Stack Software Engineer", "AI/ML Engineer"],
    deadline: "2027-01-12",
    status: "Applied",
    isSample: true,
  },
  {
    id: "int-3",
    title: "MLOps & Cloud Infrastructure Intern (Sample)",
    company: "Stratos Compute",
    location: "New York, NY",
    type: "Co-op",
    compensation: "$48 / hr",
    eligibility: "Experience with Linux containers and CI/CD automation",
    requiredSkills: ["Python", "Docker & Containerization", "MLOps & Model Serving", "Kubernetes Orchestration"],
    relevantRoles: ["Cloud & DevOps Architect", "AI/ML Engineer"],
    deadline: "2027-02-01",
    status: "Saved",
    isSample: true,
  },
  {
    id: "int-4",
    title: "Product Data Science Intern (Sample)",
    company: "MetricFlow AI",
    location: "Austin, TX (Hybrid)",
    type: "Summer Internship",
    compensation: "$46 / hr",
    eligibility: "Strong SQL, Python analytics, and statistical testing background",
    requiredSkills: ["Python", "SQL & Vector Databases", "A/B Testing & Causal Inference", "Linear Algebra & Probability"],
    relevantRoles: ["Product Data Scientist", "AI/ML Engineer"],
    deadline: "2027-01-25",
    status: "Not Applied",
    isSample: true,
  },
];

export const DEFAULT_RECOMMENDATIONS: CareerRecommendation[] = [
  {
    id: "rec-aiml",
    title: "AI/ML Engineer",
    matchScore: 94,
    summary: "Design, train, evaluate, and deploy machine learning models and grounded LLM applications into production.",
    whyItFits: "Matches your strong Python foundation, quantitative coursework, and passion for building intelligent products.",
    salaryRange: "$135K – $185K (Entry-Level Total Comp)",
    coreSkills: ["Python", "PyTorch", "LLM & RAG Pipelines", "Model Evaluation & Benchmarks", "MLOps & Model Serving"],
    firstSteps: [
      "Complete an end-to-end RAG evaluation harness with measurable grounding metrics",
      "Containerize a model inference microservice using FastAPI and Docker",
    ],
  },
  {
    id: "rec-fullstack",
    title: "Full-Stack Software Engineer",
    matchScore: 86,
    summary: "Own end-to-end product experiences across TypeScript/React interfaces, API design, and scalable databases.",
    whyItFits: "Your builder mindset and hackathon prototyping speed translate directly into high-velocity product engineering.",
    salaryRange: "$120K – $165K (Entry-Level Total Comp)",
    coreSkills: ["TypeScript & JavaScript", "React & Modern State Architecture", "Node.js & Express REST APIs", "PostgreSQL & Schema Design"],
    firstSteps: [
      "Ship a full-stack app with strict TypeScript contracts and automated E2E tests",
      "Practice relational schema indexing and API rate-limiting design",
    ],
  },
  {
    id: "rec-ds",
    title: "Product Data Scientist",
    matchScore: 81,
    summary: "Turn product telemetry into causal insights, experimentation frameworks, and predictive growth models.",
    whyItFits: "Combines your statistical curiosity with product strategy and cross-functional communication.",
    salaryRange: "$118K – $158K (Entry-Level Total Comp)",
    coreSkills: ["Python", "Advanced SQL & Window Functions", "A/B Testing & Causal Inference", "Metric Trees"],
    firstSteps: [
      "Publish an A/B testing & cohort retention case study on GitHub",
      "Master SQL window functions and CUPED variance reduction",
    ],
  },
];

export function createDemoState(): CareerOSState {
  const defaultTrack = TRACK_TEMPLATES["AI/ML Engineer"];
  return {
    profile: {
      name: "Maya Lin",
      email: "maya.lin@berkeley.edu",
      avatarUrl: "/src/assets/images/avatar_demo_student_1796281529582.jpg",
      university: "UC Berkeley",
      major: "B.S. Computer Science & Data Science",
      graduationYear: "May 2027",
      gpa: "3.86",
      targetRole: "AI/ML Engineer",
      interests: "Applied AI systems, LLM evaluation, developer tools, human-centered ML interfaces",
      workStyle: "Fast-paced builder teams, cross-functional product engineering",
      careerGoalStatement: "Land a Summer 2027 Applied AI/ML Engineering internship building reliable production AI systems.",
      weeklyHoursAvailable: 14,
    },
    discoveryAnswers: {
      interests: "Machine learning systems, grounded LLM applications, developer productivity tools, and clean data interfaces",
      skills: "Python, PyTorch, TypeScript, React, SQL, Linear Algebra, Git, REST APIs",
      education: "Junior, B.S. Computer Science & Data Science at UC Berkeley (3.86 GPA)",
      workStyle: "Collaborative product-minded engineering teams where research meets shipped software",
      goals: "Secure a Summer 2027 AI/ML Engineering internship and publish 2 high-impact open-source AI projects",
    },
    recommendations: DEFAULT_RECOMMENDATIONS,
    skills: defaultTrack.skills,
    roadmap: defaultTrack.roadmap,
    resources: INITIAL_LEARNING_RESOURCES,
    projects: defaultTrack.projectIdeas,
    opportunities: SAMPLE_OPPORTUNITIES,
    resume: {
      fullName: "Maya Lin",
      email: "maya.lin@berkeley.edu",
      phone: "(415) 555-0194",
      location: "Berkeley, CA",
      linkedin: "linkedin.com/in/mayalin-cs",
      github: "github.com/mayalin-dev",
      headline: "AI/ML Engineering Candidate · Applied LLM Systems & Python/PyTorch",
      professionalSummary:
        "Computer Science & Data Science junior (3.86 GPA) specializing in applied machine learning, hybrid retrieval-augmented generation (RAG), and full-stack AI interfaces. Proven track record shipping low-latency Python inference services and measurable evaluation harnesses in hackathon and lab environments.",
      educationSchool: "University of California, Berkeley",
      educationDegree: "B.S. in Computer Science & Data Science",
      educationGrad: "Expected May 2027",
      educationGpa: "3.86 / 4.00",
      experiences: [
        {
          id: "exp-1",
          role: "Undergraduate ML Research Assistant",
          organization: "Berkeley SkyDeck AI Lab",
          duration: "Jan 2026 – Present",
          bullets: [
            "Built automated evaluation pipelines in Python and PyTorch across 1,500+ benchmark queries, improving retrieval precision by 19%.",
            "Optimized batch embedding generation workflows, reducing preprocessing runtime from 42 minutes to 11 minutes.",
          ],
        },
        {
          id: "exp-2",
          role: "Software Engineering Fellow",
          organization: "Campus Builders Collective",
          duration: "May 2025 – Dec 2025",
          bullets: [
            "Co-engineered a TypeScript and FastAPI student mentorship matcher serving 480+ active undergraduates.",
            "Implemented structured JSON logging and automated API health checks across 12 backend endpoints.",
          ],
        },
      ],
      atsKeywords: ["Python", "PyTorch", "RAG", "Vector Search", "FastAPI", "Model Evaluation", "Docker", "SQL", "TypeScript"],
    },
    internships: SAMPLE_INTERNSHIPS,
    chatMessages: [
      {
        id: "msg-welcome",
        role: "assistant",
        content:
          "Welcome back, Maya. I can see your AI/ML Engineer track is at 74% readiness—your Python and RAG foundations are strong, while MLOps & Model Evaluation are your highest-leverage growth areas before Vertexa Labs interviews. Ask me anything about your roadmap, resume bullets, or next project.",
        timestamp: new Date().toISOString(),
      },
    ],
    skillGapAnalysis: {
      summary:
        "Your Python, PyTorch, and RAG fundamentals already exceed entry-level internship thresholds. Closing your MLOps containerization and automated benchmark evaluation gaps will directly unlock top Applied AI internships.",
      strongestAssets: ["Python (88%)", "Linear Algebra & Probability (76%)", "Completed CiteGuard RAG Project"],
      missingSkills: [
        {
          skill: "MLOps & Model Serving",
          priority: "High",
          reason: "Most Applied AI teams expect candidates to package inference endpoints with Docker and monitor latency.",
          estimatedHours: 10,
        },
        {
          skill: "Model Evaluation & Benchmarks",
          priority: "High",
          reason: "Quantifying precision, recall, and hallucination rates sets top portfolios apart from basic LLM wrappers.",
          estimatedHours: 8,
        },
        {
          skill: "Distributed Training / GPU Profiling",
          priority: "Medium",
          reason: "Helpful for research-heavy ML roles and scaling multi-GPU fine-tuning workflows.",
          estimatedHours: 12,
        },
      ],
      nextBestAction: {
        title: "Containerize PulseML Drift Detector & Add Golden Eval Suite",
        rationale: "Completing your in-progress PulseML project closes your #1 MLOps skill gap and adds a production-grade bullet to your resume.",
        estimatedTime: "3 hrs this week",
        module: "projects",
      },
    },
    weeklyInsights: {
      headline: "Strong technical momentum — shift focus from notebooks to production evaluation.",
      wins: [
        "Completed CiteGuard RAG Copilot with 94% citation grounding accuracy.",
        "Advanced to Interviewing stage for Applied AI Intern at Vertexa Labs (Sample).",
        "Finished 100% of Designing LLM & RAG Evaluation Systems certification.",
      ],
      focusNextWeek:
        "Finish Week 3 & Week 4 roadmap deliverables (automated 50-case evaluation suite + Dockerized FastAPI endpoint) to boost readiness above 82%.",
      nextBestAction: {
        title: "Run AI Interview Prep for Vertexa Labs",
        rationale: "You are actively interviewing—practicing 5 tailored ML & RAG system design questions raises conversion odds immediately.",
        module: "internships",
        estimatedTime: "25 mins",
      },
    },
    demoMode: false,
    lastUpdated: new Date().toISOString(),
  };
}
