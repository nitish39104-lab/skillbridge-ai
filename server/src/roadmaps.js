const commonCSE = [
  {
    title: 'Programming Foundations',
    skills: ['Programming Syntax', 'Object-Oriented Programming (OOP)', 'Git Version Control', 'GitHub Collaboration'],
    resources: ['W3Schools Tutorials', 'freeCodeCamp Programming Basics', 'GitHub Skills Training'],
    projects: ['CLI Student Information System']
  },
  {
    title: 'Data Structures & Algorithms (DSA)',
    skills: ['Arrays & Strings', 'Linked Lists & Stacks', 'SQL Database Queries', 'Big O Analysis'],
    resources: ['LeetCode 75 Study Path', 'SQLBolt Interactive SQL', 'GeeksforGeeks DSA Sheet'],
    projects: ['Interactive DSA Problem Tracker']
  }
];

const commonECE = [
  {
    title: 'Electronics & Programming Foundations',
    skills: ['C Programming', 'Pointers & Memory', 'Digital Electronics Basics', 'Ohm\'s Law & Circuits'],
    resources: ['learn-c.org', 'All About Circuits', 'NPTEL Basic Electronics'],
    projects: ['CLI Logic Gate Simulator']
  },
  {
    title: 'Microcontroller Basics',
    skills: ['Arduino Architecture', 'GPIO Pin Interfacing', 'ADC/DAC Converters', 'Interrupt Handling'],
    resources: ['Arduino Reference Guide', 'Adafruit Learning System', 'NPTEL Microcontrollers'],
    projects: ['Smart Temperature-Activated LED']
  }
];

const paths = {
  'Java Backend Developer': [
    ...commonCSE,
    {
      title: 'Spring Boot & Database Connectivity',
      skills: ['Spring Boot Framework', 'RESTful API Design', 'JPA & Hibernate ORM', 'Relational DBs (MySQL)'],
      resources: ['Spring Quickstart Guide', 'Baeldung Spring Boot Tutorials', 'MySQL Tutorial'],
      projects: ['Student Course Management API']
    },
    {
      title: 'Enterprise Security & Containerisation',
      skills: ['JWT Authentication', 'Spring Security', 'Docker Basics', 'API Documentation (Swagger)'],
      resources: ['Java Brains JWT Series', 'Docker Get Started Guide', 'Spring Security Docs'],
      projects: ['Secure Placement Portal API']
    }
  ],
  'Full Stack Developer': [
    ...commonCSE,
    {
      title: 'Frontend Web Engineering',
      skills: ['React.js Components', 'Hooks & State Management', 'Responsive CSS (Flexbox/Grid)', 'Asynchronous JavaScript'],
      resources: ['React.dev Docs', 'MDN Flexbox & Grid Guides', 'JavaScript.info (Async/Await)'],
      projects: ['Personal Portfolio & Analytics Dashboard']
    },
    {
      title: 'Backend Design & Database Integration',
      skills: ['Node.js & Express.js', 'REST API Architecture', 'MongoDB & Mongoose schemas', 'JWT Session Management'],
      resources: ['Express.js Guides', 'MongoDB University M001', 'Net Ninja Node.js Playlist'],
      projects: ['Collaborative Task Management App']
    }
  ],
  'Data Analyst': [
    ...commonCSE,
    {
      title: 'Python & Data Wrangling',
      skills: ['Python Data Syntax', 'Jupyter Notebooks', 'Pandas Library', 'Data Cleaning & Filtering'],
      resources: ['Kaggle Learn Python Course', 'Pandas Docs & Cheat Sheets', 'DataCamp Python Tutorial'],
      projects: ['Automated CSV Data Cleaner Tool']
    },
    {
      title: 'Business Intelligence & Visualization',
      skills: ['Power BI/Tableau Dashboards', 'Data Visualisation (Seaborn)', 'Advanced SQL (Joins/Group By)', 'Descriptive Statistics'],
      resources: ['Microsoft Power BI Basics', 'Tableau Public Training', 'Mode SQL Joins Tutorial'],
      projects: ['Interactive Student Placement Analytics']
    }
  ],
  'AI Engineer': [
    ...commonCSE,
    {
      title: 'Classical Machine Learning',
      skills: ['Python Programming', 'NumPy & Pandas Analytics', 'Linear Regression & SVMs', 'Scikit-Learn models'],
      resources: ['Google Machine Learning Crash Course', 'Kaggle Scikit-Learn Track', 'StatQuest Machine Learning'],
      projects: ['Student Semester GPA Predictor']
    },
    {
      title: 'Generative AI & LLM Systems',
      skills: ['OpenAI & Gemini API Integration', 'Prompt Engineering Principles', 'Vector Databases (Chroma/Pinecone)', 'RAG Architecture (LangChain)'],
      resources: ['DeepLearning.AI ChatGPT Prompting', 'LangChain Documentation', 'Pinecone Vector Academy'],
      projects: ['Campus Regulations RAG Chatbot']
    }
  ],
  'Embedded Systems Engineer': [
    ...commonECE,
    {
      title: 'Embedded C & Protocols',
      skills: ['Embedded C Optimization', 'UART Communication', 'I2C & SPI Protocols', 'Registers & Bitwise Ops'],
      resources: ['ESP32 Technical Reference', 'SparkFun I2C/SPI Guides', 'Embedded.com Articles'],
      projects: ['Real-Time Sensor Bus Reader']
    },
    {
      title: 'RTOS & Hardware Debugging',
      skills: ['FreeRTOS Tasks & Queues', 'Hardware Debugging (JTAG)', 'Oscilloscope Basics', 'PCB Layout Basics'],
      resources: ['FreeRTOS Tutorial Guide', 'KiCad PCB Design Tutorial', 'STM32 RTOS Development'],
      projects: ['Real-Time Temperature & Heartrate Logger']
    }
  ],
  'IoT Developer': [
    ...commonECE,
    {
      title: 'IoT Protocols & Middleware',
      skills: ['ESP32 Wi-Fi Interfacing', 'MQTT Protocol Essentials', 'Node-RED Visual Flows', 'HTTP/JSON APIs'],
      resources: ['HiveMQ MQTT Essentials', 'Node-RED Getting Started', 'Random Nerd Tutorials ESP32'],
      projects: ['ESP32 Web Server for Climate Control']
    },
    {
      title: 'IoT Cloud Integration & Security',
      skills: ['AWS IoT Core / Azure IoT Hub', 'Time-Series Databases (InfluxDB)', 'TLS/SSL Client Certificates', 'Dashboard Analytics'],
      resources: ['AWS IoT Core Developer Guide', 'InfluxDB Getting Started', 'TLS Handshake Explained'],
      projects: ['Secure Fleet Telemetry Tracking Hub']
    }
  ],
  'DevOps Engineer': [
    ...commonCSE,
    {
      title: 'Linux Systems & Dockerization',
      skills: ['Linux Shell & Bash Scripting', 'Docker Containers', 'Docker Compose orchestrations', 'Networking Fundamentals (DNS/HTTP)'],
      resources: ['Linux Journey Tutorials', 'Docker Docs Get Started', 'NetworkChuck CCNA Series'],
      projects: ['Server Resource Monitoring Shell Daemon']
    },
    {
      title: 'CI/CD Pipelines & Cloud Operations',
      skills: ['GitHub Actions / Jenkins', 'Infrastructure as Code (Terraform)', 'Kubernetes Clusters', 'Prometheus & Grafana monitoring'],
      resources: ['GitHub Actions Docs', 'Terraform Tutorials (HashiCorp)', 'Kubernetes Basics'],
      projects: ['Auto-scaling Cloud Deployment Pipeline']
    }
  ]
};

export function buildRoadmap(branch, goal) {
  // If ECE branch and no goal specified, or ECE specific goals, use ECE bases.
  const isHardwareGoal = goal === 'Embedded Systems Engineer' || goal === 'IoT Developer';
  const fallback = isHardwareGoal ? paths['Embedded Systems Engineer'] : paths['Full Stack Developer'];
  const stages = paths[goal] || fallback;
  return { branch, goal, stages, generatedAt: new Date().toISOString() };
}

export const supportedGoals = Object.keys(paths);
export { paths };
