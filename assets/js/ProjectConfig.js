// Project Data Configuration
const PROJECTS_DATA = {
  1: {
    title: "Advanced Multi-Object Tracking System",
    image: "assets/img/projects/multiple_object_tracking.png",
    description: "Fine-tuned pretrained YOLO models with COCO datasets to build a segmentation-based real-time object tracking system. Evaluated accuracy and frame performance using benchmark test clips. Integrated DeepSORT for robust tracking and analytics.",
    technologies: "YOLOv8, DeepSORT, Python",
    role: "Lead Developer",
    achievements: [
      "Achieved high accuracy in real-time object detection and tracking.",
      "Optimized model for performance on benchmark datasets.",
      "Demonstrated practical AI deployment for video analytics."
    ],
    category: "AI / Computer Vision",
    client: "Academic / Research",
    dateInfo: "Sep 2024 – Nov 2024",
    url: "https://github.com/HarishDanieal1/Advanced-Multi-Object-Tracking-System"
  },
  2: {
    title: "Accessibility Testing",
    image: "assets/img/projects/accessitest.png",
    description: "Developed an automated platform for accessibility testing of web apps. Enabled teams to track and resolve issues efficiently with comprehensive WCAG compliance checks.",
    technologies: "JavaScript, Node.js, GitHub, Accessibility APIs",
    role: "Full Stack Developer",
    achievements: [
      "Automated accessibility testing reducing manual Qa QA time by 60%.",
      "Implemented WCAG 2.1 compliance checks.",
      "Created intuitive dashboard for issue tracking and remediation."
    ],
    category: "Web / Accessibility",
    client: "Academic Project",
    dateInfo: "Sep 2024 – Nov 2024",
    url: "https://accessitest.vercel.app/"
  },
  3: {
    title: "Emotion-Based Music Player",
    image: "assets/img/projects/emotion_recongnition.png",
    description: "Created a mood-based music recommendation system using facial expression recognition and a python backend, flask for frontend. Real-time emotion detection powers personalized playlist generation.",
    technologies: "Python, OpenCV, Flask, SQLite, TensorFlow, Anaconda",
    role: "Lead Developer",
    achievements: [
      "Implemented real-time facial emotion recognition with 87% accuracy.",
      "Built intelligent recommendation engine for mood-based playlists.",
      "Deployed as web app with responsive UI and smooth user experience."
    ],
    category: "AI / ML / Web",
    client: "Academic Project",
    dateInfo: "Jan 2020 – May 2020",
    url: "https://github.com/HarishDanieal1/EMO-Player"
  },
  5: {
    title: "AxxessHealth – Innovation in Healthcare",
    image: "assets/img/projects/axxess-hackathon.jpg",
    description: "AxxessHealth is a comprehensive healthcare management platform developed for the Axxess Hackathon 2025. The platform connects patients and doctors through an integrated communication system, enabling seamless appointment management and virtual consultations.\n\nBuilt with Next.js and React, the application features user registration, appointment scheduling, integrated video consultations, prescription management, pharmacy ordering with unique product codes for tracking and authenticity verification, and automated notifications. The platform emphasizes user experience with a clean interface and robust backend for secure data management.",
    technologies: "Next.js, Node.js, React, JavaScript, Healthcare APIs",
    role: "Backend Developer / API Architect",
    achievements: [
      "Designed and implemented scalable backend architecture for healthcare platform.",
      "Developed RESTful API endpoints for health data management and analysis.",
      "Ensured rapid prototyping and delivery within 48-hour hackathon timeframe."
    ],
    category: "AI / Healthcare / Hackathon",
    client: "Axxess / Healthcare Industry",
    dateInfo: "Jan 2025 (2-day event)",
    url:"https://axxess-hackathon-2025.vercel.app/"
    //url: "https://github.com/arun664/axxess-hackathon-2025"//
  },
  6: {
    title: "ATM-MANAGEMENT SYSTEM",
    image:"assets/img/projects/ATM_Management.png",
    description: "A secure Cash Deposit Machine (CDM) system that enables customers to authenticate with account number and PIN, perform withdrawals, deposits, balance inquiries, and mini statements with real-time database validation and transaction ID generation.",
    technologies: "Hack, PHP, TSQL, CSS",
    role: "Developer",
    achievements: [
      "Implemented secure account authentication with PIN validation and real-time database verification.",
      "Built complete withdrawal and deposit processing with balance updates, transaction IDs, balance inquiry, mini statements, and robust error handling."
    ],
    category: "web / Monitoring",
    client: "Academic Project",
    dateInfo: "Sep 2017 – Nov 2017",
    url:"https://github.com/HarishDanieal1/ATM-MANAGEMENT"
  },
  7: {
    title: "The Intelligent Bistro",
    image:"assets/img/projects/bistro.png",
    description: "A Inteligent Resurant System with Budget management and food catalog",
    technologies: "React Native, TypeScript, Javascript, Gemini,  Tailwind CSS, Node.js, Supabase DB, Prisma ORM, Web APIs (REST)",
    role: "Full Stack Developer",
    achievements: [
      "The Intelligent Bistro is an AI-assisted full-stack digital ordering platform engineered using React, Node.js, and Tailwind CSS.",
      "The system features a responsive frontend with dynamic UI views, real-time order tracking, and high-performance asynchronous data exchanges via secure API communication endpoints. ",
      "Developed utilizing advanced AI-assisted workflows with Copilot and Gemini, the project demonstrates continuous pipeline optimization, modern component rendering, and an agile approach to rapid software prototyping."
    ],
    category: "Mobile/Web Resturant",
    client: "OWN",
    dateInfo: "May 2026",
    url:"https://bistro-app-kk6l.vercel.app/"
  }
};