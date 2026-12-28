export const projects = [
  {
    id: 'medimind',
    category: 'medical',
    title: 'MediMind AI',
    subtitle: 'Healthcare platform · CNN, ANN & explainable AI',
    badge: 'Flagship project',
    description:
      'I built a Django workspace that brings chest X-rays, structured risk assessments and medical reports together. A separate FastAPI service runs inference and produces visual explanations.',
    tech: [
      'Python',
      'Django',
      'FastAPI',
      'TensorFlow',
      'Keras',
      'CNN',
      'ANN',
      'MobileNetV2',
      'Grad-CAM',
      'SHAP',
      'PostgreSQL',
      'Docker',
      'AWS EC2',
    ],
    details: [
      'An image, a table of measurements and a PDF each need a different processing path. I wanted one place to compare their results over time.',
      'I separated the patient workspace from the model service. The project includes a MobileNetV2 CNN for X-rays and a dense ANN implementation for heart disease research.',
      'Django workspace -> FastAPI service -> Task-specific models -> Explainability -> Patient timeline.',
      'The X-ray pipeline can withhold a result on an unsuitable or uncertain input. The project is for education and research, with no claim of clinical validation.',
      'Report extraction, Grad-CAM heatmaps, SHAP feature contributions, account history and service monitoring. The live environment may take a few minutes to start.',
      'Evaluate the models on independent datasets and compare confidence thresholds across input types.',
    ],
    image: {
      src: 'images/medimind.jpg',
      alt: 'MediMind AI sign-in page with options for risk prediction, report analysis and a health assistant',
    },
    links: [
      {
        href: 'https://github.com/hammadAsher100/Medimind---Ai-powered-Healthcare-platform',
        label: '',
        title: 'GitHub',
        aria: 'View MediMind AI on GitHub',
      },
      {
        href: 'https://medimind-ai.online/',
        label: '',
        title: 'Live App',
        aria: 'Open MediMind AI live app',
      },
    ],
    actions: ['Read More', 'Architecture'],
  },
  {
    id: 'alzheimer',
    category: 'medical',
    title: 'Alzheimer’s MRI Classifier',
    subtitle: 'Radiology Lightbox · Model comparison UI',
    badge: 'Interface highlight',
    description:
      'I designed a dark radiology workspace for exploring brain MRI slices. Visitors can try a sample, inspect four class scores and compare two models side by side.',
    tech: ['Python', 'Streamlit', 'PyTorch', 'ConvNeXt V2', 'ResNet-18', 'MRI', 'Computer Vision'],
    details: [
      'A single accuracy figure hides where the two classifiers disagree across the four dataset labels.',
      'I designed Radiology Lightbox around one scan at a time, with separate model views and a comparison screen that keeps the evaluation data close to the image.',
      'MRI slice -> Input checks -> Model A or B -> Four class scores -> Radiology Lightbox.',
      'On the project’s 913-image v3 test benchmark, Model A reached 80.61% accuracy and Model B reached 82.48%. These are educational benchmark results on a reused test set.',
      'Curated demo scans, class scores, visual explanations, per-class metrics and a side-by-side comparison of ConvNeXt V2-Femto and a ResNet-18 hybrid.',
      'Evaluate both models on an independent set with more examples of the least represented stage.',
    ],
    image: {
      src: 'images/alzheimer.jpg',
      alt: 'Radiology Lightbox showing MRI sample selection and the model comparison interface',
    },
    links: [
      {
        href: 'https://github.com/hammadAsher100/Alzheimer-prediction-model',
        label: '',
        title: 'GitHub',
        aria: 'View Alzheimer’s MRI Classifier on GitHub',
      },
      {
        href: 'https://alzheimer-prediction-model.streamlit.app/',
        label: '',
        title: 'Live App',
        aria: 'Open Alzheimer’s MRI Classifier live app',
      },
    ],
    actions: ['Read More', 'Architecture'],
  },
  {
    id: 'kidney',
    category: 'medical',
    title: 'Kidney CT Analyzer',
    subtitle: 'Kidney stone prediction & specialist segmentation',
    badge: 'Computer vision',
    description:
      'I built a Streamlit app that classifies kidney CT slices and chooses a segmentation model for stones, cysts or tumors. The viewer pairs the original slice with a mask and a color overlay.',
    tech: ['Python', 'PyTorch', 'Streamlit', 'ResNet-18', 'U-Net', 'U-Net++', 'YOLO11s-seg', 'Grad-CAM'],
    details: [
      'Predicting a class and showing which pixels belong to a predicted region are separate computer vision tasks.',
      'A four-class ResNet-18 routes each slice to a specialist. The stone route uses a ResNet-18 U-Net, the cyst route uses YOLO11s-seg and the tumor route uses U-Net++.',
      'CT slice -> Input verification -> ResNet-18 -> Specialist routing -> Mask and overlay.',
      'A normal prediction skips segmentation. Other predictions use one specialist per slice and restore the mask to the source dimensions. This is an educational image-analysis project.',
      'Bundled sample slices, class scores, input checks, zoom, downloadable masks and a separate Grad-CAM view of classifier attention.',
      'Compare segmentation errors across specialists and test the input checks on a broader range of CT sources.',
    ],
    image: {
      src: 'images/kidney.jpg',
      alt: 'Kidney CT Analyzer interface for CT slice classification and segmentation',
    },
    links: [
      {
        href: 'https://github.com/hammadAsher100/Kidney_stone_prediction',
        label: '',
        title: 'GitHub',
        aria: 'View Kidney CT Analyzer on GitHub',
      },
      {
        href: 'https://kidneystoneprediction.streamlit.app/',
        label: '',
        title: 'Live App',
        aria: 'Open Kidney CT Analyzer live app',
      },
    ],
    actions: ['Read More', 'Architecture'],
  },
  {
    id: 'tartarus',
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
    id: 'bank',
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
    id: 'medicore',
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
    id: 'weather',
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
    id: 'cinema',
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
] as const

export function projectById(id: (typeof projects)[number]['id']) {
  return projects.find((project) => project.id === id)!
}

export const skillExamples = [
  projectById('cinema'),
  projectById('alzheimer'),
  projectById('medicore'),
  projectById('bank'),
  projectById('medimind'),
  projectById('tartarus'),
]
