/**
 * Default resume, 3D circuit, and station configuration for Vinay Singh.
 * Everything here can be edited live via the /admin route (persisted in localStorage).
 */

export const STORAGE_KEY = 'vinay_circuit_portfolio_v1';
export const AUTH_SESSION_KEY = 'vinay_circuit_admin_unlocked_v1';

/** Default /admin passcode (editable inside Admin -> Security tab) */
export const DEFAULT_PASSCODE = 'vinay2026';

export const DEFAULT_DATA = {
  intro: {
    badge: 'Interactive 3D WebGL Portfolio',
    headline: 'Vinay Singh',
    subheadline: 'Full-Stack & Core Java Developer · 3D Circuit Resume',
    careerObjective:
      'To secure a challenging role as a Software / Full-Stack Developer where I can apply my expertise in Core Java, JavaScript, web technologies, databases, and Data Structures to build scalable, impactful applications while continuously growing with an innovative engineering team.',
    ctaLabel: 'Start Driving',
    plazaText: 'VINAY',
  },

  profile: {
    name: 'Vinay Singh',
    role: 'Full-Stack & Core Java Developer',
    location: 'Bengaluru / Gorakhpur, India',
    availability: 'Open to Software & Full-Stack Developer roles',
    summary:
      'B.Tech Computer Science & Engineering graduate (DDU Gorakhpur University) with a Diploma in CSE and hands-on experience building full-stack web apps, role-based operations platforms, AI-assisted solutions, and interactive 3D web experiences.',
    email: 'vinaysingh65592@gmail.com',
    phone: '8960466611',
    linkedin: 'https://www.linkedin.com/in/vinaysingh65592/',
    github: 'https://github.com/vinaysingh65592',
    resumeUrl: '',
    stats: [
      { label: 'B.Tech CGPA', value: '8.04' },
      { label: 'Diploma CSE', value: '75%' },
      { label: 'Google Cloud', value: 'Legend Tier' },
      { label: 'Skills Signs', value: '9 Stops' },
    ],
  },

  /** 9 sequential roadside billboards lining the road into the Skills Arena & grid drawer */
  skills: [
    { id: 'sk-1', name: 'Java', category: 'Core Language', level: 'Strong', color: '#e0633e', note: 'OOP, Collections, Multithreading, Exception Handling' },
    { id: 'sk-2', name: 'JavaScript', category: 'Web Language', level: 'Strong', color: '#e6a532', note: 'ES6+, Async/Await, DOM, REST APIs' },
    { id: 'sk-3', name: 'AngularJS', category: 'Frontend', level: 'Proficient', color: '#d1495b', note: 'SPA Architecture, Data Binding, Directives' },
    { id: 'sk-4', name: 'HTML', category: 'Web Markup', level: 'Strong', color: '#de7339', note: 'Semantic HTML5, Accessibility, Forms' },
    { id: 'sk-5', name: 'CSS', category: 'Styling', level: 'Strong', color: '#3b82b8', note: 'Flexbox, Grid, Responsive Layouts, Animations' },
    { id: 'sk-6', name: 'Bootstrap', category: 'UI Framework', level: 'Proficient', color: '#7a52a8', note: 'Responsive Components & Rapid Prototyping' },
    { id: 'sk-7', name: 'SQL', category: 'Database', level: 'Strong', color: '#2b8a88', note: 'Joins, Indexing, Normalization, PostgreSQL/MySQL' },
    { id: 'sk-8', name: 'Data Structures', category: 'CS Core', level: 'Strong', color: '#4d8b55', note: 'Arrays, Trees, Graphs, Hashing, Problem Solving' },
    { id: 'sk-9', name: 'Git & Cloud', category: 'Tools & DevOps', level: 'Proficient', color: '#476582', note: 'GitHub, Vercel, Google Cloud Arcade Legend Tier' },
  ],

  /** Slideshow entries for Projects Showcase stop */
  projects: [
    {
      id: 'tile-warehouse',
      title: 'Tile Warehouse',
      category: 'Role-Based Full-Stack ERP',
      period: '2025',
      accent: '#e07a5f',
      tech: ['Next.js', 'TypeScript', 'Node.js', 'PostgreSQL', 'AI'],
      description:
        'Full-stack warehouse operations and inventory platform tailored for high-volume tile distribution with dedicated role-based Admin, Salesman, and Loading Supervisor panels.',
      highlights: [
        'Admin Panel: stock oversight, supplier batches, analytics, billing & role management.',
        'Salesman Panel: live catalog availability, customer orders, and fast quotation drafts.',
        'Loading Supervisor Panel: dispatch queues, pallet verification, and load-out status.',
        'PostgreSQL-backed inventory ledger with AI-assisted stock insights and low-stock alerts.',
      ],
      demoUrl: 'https://github.com/vinaysingh65592',
      repoUrl: 'https://github.com/vinaysingh65592/TILE_INVENTRY',
    },
    {
      id: 'student-security',
      title: 'Student Security System',
      category: 'Campus Safety & Real-Time Tracking',
      period: '2024',
      accent: '#3d7ea6',
      tech: ['JavaScript', 'Node.js', 'SQL / MongoDB', 'GPS API', 'HTML/CSS'],
      description:
        'Real-time student safety and emergency response web application combining one-tap SOS alerts, live location monitoring, and guardian/administrator command dashboards.',
      highlights: [
        'Instant SOS alert workflow broadcasting student identity and coordinates.',
        'Live route check-ins and automated status updates for parents and wardens.',
        'Clean administrative console for reviewing incidents and response logs.',
      ],
      demoUrl: 'https://github.com/vinaysingh65592',
      repoUrl: 'https://github.com/vinaysingh65592/-student-security-system',
    },
  ],

  /** Slideshow entries for Experience & Honors stop */
  experience: [
    {
      id: 'exp-softpro',
      type: 'Internship',
      period: '2023',
      title: 'Software Development Intern',
      org: 'Softpro India',
      accent: '#e9a93a',
      description:
        'Completed hands-on industrial software development internship building responsive full-stack web modules and database-driven features in a structured team environment.',
      highlights: [
        'Developed web forms, validation flows, and CRUD dashboards using web fundamentals & SQL.',
        'Practiced collaborative debugging, clean code organization, and deployment workflows.',
      ],
    },
    {
      id: 'exp-samsung',
      type: 'Program / Camp',
      period: '2024',
      title: 'Samsung Innovation Camp',
      org: 'Samsung',
      accent: '#3d7ea6',
      description:
        'Selected participant in the Samsung Innovation Camp focusing on applied programming, analytical thinking, and practical engineering problem solving.',
      highlights: [
        'Strengthened core coding logic, structured project ideation, and team presentation skills.',
        'Applied algorithmic thinking to real-world technology case challenges.',
      ],
    },
    {
      id: 'exp-gcp',
      type: 'Honor / Tier',
      period: '2024 – 2025',
      title: 'Google Cloud Arcade Legend Tier',
      org: 'Google Cloud',
      accent: '#6ba368',
      description:
        'Earned the prestigious Legend Tier milestone in Google Cloud Arcade by completing extensive hands-on cloud labs, quests, and skill badge challenges.',
      highlights: [
        'Practical exposure to cloud infrastructure, IAM, networking, containers, and AI labs.',
        'Demonstrated consistent self-directed learning across modern cloud-native tooling.',
      ],
    },
  ],

  /** Slideshow entries for Education Plaza stop */
  education: [
    {
      id: 'edu-btech',
      degree: 'B.Tech — Computer Science & Engineering',
      institution: 'Deen Dayal Upadhyaya Gorakhpur University (DDU Gorakhpur)',
      period: '2023 – 2026',
      score: '8.04 CGPA',
      accent: '#5c80bc',
      highlights: [
        'Core coursework in Data Structures, Algorithms, DBMS, Operating Systems, and OOP with Java.',
        'Active builder across full-stack engineering projects and cloud skill challenges.',
      ],
    },
    {
      id: 'edu-diploma',
      degree: 'Diploma — Computer Science & Engineering',
      institution: 'Government Polytechnic',
      period: '2020 – 2023',
      score: '75%',
      accent: '#e07a5f',
      highlights: [
        'Built strong practical foundations in programming fundamentals, web technologies, and SQL.',
        'Completed hands-on lab projects bridging hardware basics and software development.',
      ],
    },
  ],

  /** 3D track, lighting & station customization settings */
  trackSettings: {
    defaultTheme: 'day', // 'day' | 'night'
    hurdleDensity: 'normal', // 'low' | 'normal' | 'high'
    autoOpenDrawer: true,
    showBeacons: true,
    stations: [
      { id: 'start', number: 1, label: 'Start Plaza', shortLabel: 'Start', contentType: 'intro', contentSources: ['intro'], layoutMode: 'auto', itemsPerSlide: 4, maxSlides: 10, showResumeButton: true, color: '#e0633e', t: 0.0 },
      { id: 'skills', number: 2, label: 'Skills Arena', shortLabel: 'Skills', contentType: 'skills', contentSources: ['skills'], layoutMode: 'grid', itemsPerSlide: 9, maxSlides: 10, showResumeButton: false, color: '#4d8b55', t: 0.24 },
      { id: 'projects', number: 3, label: 'Projects Showcase', shortLabel: 'Projects', contentType: 'projects', contentSources: ['projects'], layoutMode: 'slides', itemsPerSlide: 1, maxSlides: 10, showResumeButton: false, color: '#3b82b8', t: 0.41 },
      { id: 'experience', number: 4, label: 'Experience & Honors', shortLabel: 'Experience', contentType: 'experience', contentSources: ['experience'], layoutMode: 'slides', itemsPerSlide: 1, maxSlides: 10, showResumeButton: false, color: '#d9912b', t: 0.58 },
      { id: 'education', number: 5, label: 'Education Plaza', shortLabel: 'Education', contentType: 'education', contentSources: ['education'], layoutMode: 'slides', itemsPerSlide: 1, maxSlides: 10, showResumeButton: false, color: '#6b63b5', t: 0.75 },
      { id: 'contact', number: 6, label: 'Contact Hub', shortLabel: 'Contact', contentType: 'contact', contentSources: ['contact'], layoutMode: 'auto', itemsPerSlide: 5, maxSlides: 10, showResumeButton: true, color: '#c85a6a', t: 0.90 },
    ],
  },

  security: {
    passcodeHash: null, // null -> falls back to SHA-256 / comparison against DEFAULT_PASSCODE
    updatedAt: null,
  },
};

export function cloneDefaults() {
  return JSON.parse(JSON.stringify(DEFAULT_DATA));
}
