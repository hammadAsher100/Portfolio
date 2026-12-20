export const projects = [
  {
    category: 'ai',
    details: [
      'Sensor anomaly review often fails when a single model has blind spots.',
      'Used multiple cognitive agents to challenge each other through adversarial reasoning rounds.',
      'Input parser -> sensor agents -> dialectic debate -> anomaly verdict -> evidence report.',
      'Won 1st place in the Agentic AI track at Techathon 2.0.',
      'Multi-agent debate, prompt-injection defense, binary parser, rich CLI reports.',
      'Add persistent vector memory, browser dashboard, and benchmark suite.',
    ],
    badge: '1st Place — Techathon 2.0',
    image: {
      src: 'images/Tatrus.png',
      alt: 'Tartarus Dialectic Engine preview',
    },
    links: [
      {
        href: 'https://github.com/hammadAsher100/Agentic_ai_Physics_law',
        label: '',
        title: 'GitHub',
        aria: 'View Tartarus Dialectic Engine on GitHub',
      },
    ],
    title: 'Tartarus Dialectic Engine',
    subtitle: 'Agentic AI Anomaly Detection System',
    description:
      "A 4-stage multi-agent AI pipeline where each sensor node runs as an independent GPT-4o Cognitive Entity participating in Autonomous Adversarial Dialectic rounds. Includes prompt injection defence and .pyc binary parser using Python's marshal module.",
    tech: ['Python', 'OpenAI GPT-4o', 'Multi-Agent', 'Rich CLI', 'marshal/importlib'],
    actions: ['Read More', 'Architecture'],
  },
  {
    category: 'mlops',
    details: [
      'Bank campaign teams need reliable subscription predictions and model governance.',
      'Built a production-style MLOps pipeline with tracking, versioning, drift checks, and automated gates.',
      'Raw data -> DVC pipeline -> model training -> MLflow registry -> FastAPI inference -> Streamlit UI.',
      'Trained on 45K+ records with reproducible experiments and deployment-ready APIs.',
      'DVC, MLflow, FastAPI, Docker, Kubernetes, drift detection, GitHub Actions.',
      'Add live monitoring, scheduled retraining, and feature store integration.',
    ],
    badge: 'Featured',
    image: {
      src: 'images/Bank-Marketing.png',
      alt: 'Bank Marketing MLOps Pipeline preview',
    },
    links: [
      {
        href: 'https://github.com/hammadAsher100/Bank-Marketing-Customer-Subscription-Prediction-MLOps',
        label: '',
        title: 'GitHub',
        aria: 'View Bank Marketing MLOps Pipeline on GitHub',
      },
      {
        href: 'https://mlops-saylani-9deyypoxdzmnsr4wvuyshg.streamlit.app/',
        label: '',
        title: 'Live App',
        aria: 'View Bank Marketing MLOps Pipeline live app',
      },
    ],
    title: 'Bank Marketing MLOps Pipeline',
    subtitle: 'Production-Grade MLOps System',
    description:
      'Production-grade MLOps system predicting bank term deposit subscriptions from 45K+ records. Full pipeline: DVC data versioning, MLflow experiment tracking, containerized FastAPI inference, Docker/Kubernetes deployment, drift detection with auto-retraining CI/CD, and GitHub Actions automated quality gates.',
    tech: [
      'Python',
      'scikit-learn',
      'MLflow',
      'DVC',
      'FastAPI',
      'Docker',
      'Kubernetes',
      'GitHub Actions',
      'Streamlit',
      'Evidently AI',
    ],
    actions: ['Read More', 'Architecture'],
  },
  {
    category: 'web',
    details: [
      'Hospital operations need role-specific workflows with appointment and inventory control.',
      'Delivered a Flask MVC system with patient, appointment, pharmacy, and admin workflows.',
      'Flask MVC -> PostgreSQL -> Jinja templates -> Render deployment.',
      'Deployed on Render with PostgreSQL-backed persistent data.',
      'Role-based access, conflict detection, inventory workflows, admin dashboard.',
      'Add analytics, notifications, and doctor availability optimization.',
    ],
    badge: '',
    image: {
      src: 'images/Hospital-Management.png',
      alt: 'MediCore Hospital Management System preview',
    },
    links: [
      {
        href: 'https://github.com/hammadAsher100/Hospital_Management_System_FLASK',
        label: '',
        title: 'GitHub',
        aria: 'View MediCore HMS on GitHub',
      },
      {
        href: 'https://hospital-management-system-flask.onrender.com/',
        label: '',
        title: 'Live Demo',
        aria: 'View MediCore HMS live demo',
      },
    ],
    title: 'MediCore — Hospital Management System',
    subtitle: 'Full-Stack Role-Based Web Application',
    description:
      'Full-stack role-based web application with Flask and MVC architecture. Features patient registration, appointment scheduling with real-time conflict detection, pharmacy inventory, and admin dashboard. Deployed on Render with PostgreSQL.',
    tech: ['Python', 'Flask', 'PostgreSQL', 'Jinja2', 'HTML5', 'CSS3', 'GitHub Actions', 'Render'],
    actions: ['Read More', 'Architecture'],
  },
  {
    category: 'data',
    details: [
      'Weather and financial signals are fragmented across APIs and hard to compare quickly.',
      'Created a Streamlit ETL dashboard joining API data into interactive Plotly analytics.',
      'API ingestion -> pandas transforms -> Plotly charts -> Streamlit Cloud.',
      'Processes metrics across 15,000+ global entities.',
      'Live API ingestion, global metrics, financial indicators, interactive dashboards.',
      'Add caching, user watchlists, and alert rules.',
    ],
    badge: '',
    image: {
      src: 'images/Weather-Finance.png',
      alt: 'Weather & Finance ETL Dashboard preview',
    },
    links: [
      {
        href: 'https://github.com/hammadAsher100/Weather_Finance_dashboard',
        label: '',
        title: 'GitHub',
        aria: 'View Weather & Finance ETL Dashboard on GitHub',
      },
      {
        href: 'https://weatherfinancedashboard.streamlit.app/',
        label: '',
        title: 'Live App',
        aria: 'View Weather & Finance ETL Dashboard live app',
      },
    ],
    title: 'Weather & Finance ETL Analytics Dashboard',
    subtitle: 'Real-Time ETL Pipeline & Interactive Dashboard',
    description:
      'Real-time ETL pipeline ingesting data from OpenWeatherMap and Alpha Vantage APIs, processing metrics for 15,000+ global entities. Interactive Plotly dashboards with financial indicators and atmospheric metrics deployed on Streamlit Cloud.',
    tech: ['Python', 'Streamlit', 'pandas', 'Plotly', 'REST APIs', 'OpenWeatherMap', 'Alpha Vantage'],
    actions: ['Read More', 'Architecture'],
  },
  {
    category: 'web',
    details: [
      'Cinema visitors need a quick way to inspect showtimes and seat context.',
      'Built a responsive static web app with JSON-driven movie and schedule data.',
      'Static UI -> Fetch API -> local JSON -> responsive schedule views.',
      'Fast GitHub Pages deployment with no backend dependency.',
      'Showtime filtering, responsive layouts, seat highlighting, JSON data flow.',
      'Add booking simulation, admin schedule editor, and payment mock flow.',
    ],
    badge: '',
    image: {
      src: 'images/cinema.png',
      alt: 'Cinema Schedule Website preview',
    },
    links: [
      {
        href: 'https://github.com/hammadAsher100/Movie-Theater-Website',
        label: '',
        title: 'GitHub',
        aria: 'View Cinema Schedule Website on GitHub',
      },
      {
        href: 'https://hammadasher100.github.io/Movie-Theater-Website/',
        label: '',
        title: 'Live Demo',
        aria: 'View Cinema Schedule Website live demo',
      },
    ],
    title: 'Cinema Schedule Website',
    subtitle: 'Responsive Web Application',
    description:
      'Responsive cinema website with dynamic showtime filtering, seat highlighting, and local JSON data management — all built with vanilla HTML, CSS, and JavaScript using the Fetch API for data retrieval.',
    tech: ['HTML', 'CSS', 'JavaScript', 'Fetch API', 'JSON'],
    actions: ['Read More', 'Architecture'],
  },
  {
    category: 'desktop',
    details: [
      'Users need a simple desktop utility for compressing files and folders.',
      'Implemented Huffman coding with a Windows Forms interface for compression and decompression.',
      'WinForms UI -> file selector -> Huffman encoder/decoder -> .huf archive output.',
      'Demonstrates applied data structures in a practical desktop workflow.',
      'File compression, folder handling, decompression, data structure implementation.',
      'Add drag-and-drop, compression analytics, and batch progress reporting.',
    ],
    badge: '',
    image: {
      src: 'images/zipit.png',
      alt: 'ZipIT-Smart file compression system preview',
    },
    links: [
      {
        href: 'https://github.com/Samiullahbaig661/ZipIt-Smart',
        label: '',
        title: 'GitHub',
        aria: 'View ZipIT-Smart on GitHub',
      },
    ],
    title: 'ZipIT-Smart',
    subtitle: 'File Compression & Decompression System',
    description:
      'Windows Forms application built in C# (.NET 10) that compresses and decompresses files, images, and folders using Huffman coding for efficient storage. Features a simple UI for selecting files/folders and automatically handles compressed .huf archives.',
    tech: ['C#', '.NET 10', 'Huffman Coding', 'Data Structures', 'Windows Forms'],
    actions: ['Read More', 'Architecture'],
  },
] as const
