/**
 * Default resume, 3D circuit, and station configuration for Vinay Singh.
 * Everything here can be edited live via the /admin route (persisted in localStorage).
 */

export const STORAGE_KEY = 'vinay_circuit_portfolio_v2';
export const AUTH_SESSION_KEY = 'vinay_circuit_admin_unlocked_v1';

/** Default /admin passcode (editable inside Admin -> Security tab) */
export const DEFAULT_PASSCODE = 'vinay2026';

export const DEFAULT_DATA = {
  intro: {
    badge: 'Interactive 3D Developer Portfolio',
    headline: 'Vinay Singh',
    subheadline: 'Java Full Stack Trainee · 3D Circuit Resume',
    careerObjective:
      'Java Full Stack trainee with knowledge of Java, web development, and data structures. Skilled in problem-solving and building efficient applications. Seeking an entry-level Software Developer position to apply technical skills, contribute to software development projects, and gain industry experience.',
    ctaLabel: 'Start Driving',
    plazaText: 'VINAY',
  },

  profile: {
    name: 'Vinay Singh',
    role: 'Java Full Stack Trainee',
    location: 'Gorakhpur, Uttar Pradesh, India',
    availability: 'Seeking entry-level Software Developer roles',
    summary:
      'Java Full Stack trainee and B.Tech CSE student at Deen Dayal Upadhyaya Gorakhpur University (2023–2026, CGPA 8/10) with hands-on experience in Java, web development, SQL, and Data Structures.',
    email: 'vinaysingh65592@gmail.com',
    phone: '8960466611',
    linkedin: 'https://www.linkedin.com/in/vinay-singh-486150229',
    github: '',
    resumeUrl: '',
    stats: [
      { label: 'B.Tech CGPA', value: '8/10' },
      { label: 'Core Skills', value: '10 Listed' },
      { label: 'Certification', value: 'Samsung Camp' },
      { label: 'Google Arcade', value: 'Legend Tier' },
    ],
  },

  /** Sequential roadside billboards & Skills Arena grid strictly matching the resume PDF */
  skills: [
    { id: 'sk-1', name: 'Java', category: 'Programming Language', level: 'Core', color: '#e0633e', note: 'Core Java, Data Types, Control Flow, Arrays & Strings' },
    { id: 'sk-2', name: 'JavaScript', category: 'Programming Language', level: 'Core', color: '#e6a532', note: 'DOM, Interactive Web Features & Frameworks' },
    { id: 'sk-3', name: 'AngularJS', category: 'Web Technology', level: 'Proficient', color: '#d1495b', note: 'Single-Page Apps, Data Binding & Directives' },
    { id: 'sk-4', name: 'jQuery', category: 'Web Technology', level: 'Proficient', color: '#2b6cb0', note: 'DOM Manipulation, Events & Ajax Helpers' },
    { id: 'sk-5', name: 'HTML', category: 'Web Technology', level: 'Strong', color: '#de7339', note: 'Semantic HTML5 Markup & Forms' },
    { id: 'sk-6', name: 'CSS', category: 'Web Technology', level: 'Strong', color: '#3b82b8', note: 'Responsive Styling, Layouts & Debugging' },
    { id: 'sk-7', name: 'Bootstrap', category: 'Web Technology', level: 'Proficient', color: '#7a52a8', note: 'Responsive Grids & UI Components' },
    { id: 'sk-8', name: 'SQL', category: 'Database', level: 'Core', color: '#2b8a88', note: 'Relational Queries, MySQL & PostgreSQL' },
    { id: 'sk-9', name: 'Data Structures', category: 'Core Concept', level: 'Basic', color: '#4d8b55', note: 'Arrays, Strings & Problem Solving (Basic)' },
    { id: 'sk-10', name: 'OOPS', category: 'Core Concept', level: 'Core', color: '#476582', note: 'Encapsulation, Inheritance, Polymorphism, Abstraction' },
  ],

  /** Projects Showcase strictly matching the resume PDF */
  projects: [
    {
      id: 'tile-warehouse',
      title: 'Tile Warehouse',
      category: 'Inventory & Loading Management System',
      period: '2025',
      accent: '#e07a5f',
      tech: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'Node.js', 'PostgreSQL', 'AI'],
      description:
        'Built a warehouse management web application with three role-based panels (Admin, Salesman, and Loading Supervisor) to track tile stock and daily dispatches.',
      highlights: [
        'Created an Admin Panel to manage inventory, add or update tile details, and oversee overall warehouse operations.',
        'Developed a Salesman Panel to check live stock availability and pricing in real time before confirming customer orders.',
        'Built a Loading Supervisor Panel to record vehicle loading, update stock counts after dispatch, and maintain loading and update history logs.',
      ],
      demoUrl: '',
      repoUrl: 'https://github.com/vinaysingh65592/TILE_INVENTRY',
    },
  ],

  /** Training entries strictly matching the resume PDF */
  experience: [
    {
      id: 'train-tap',
      type: 'Training',
      period: 'Nov 2026 – May 2027 (Expected)',
      title: 'Web Java Full Stack Development',
      org: 'Tap Academy',
      accent: '#3d7ea6',
      description:
        'Currently building Core Java fundamentals on data types, operators, control flow statements, arrays, and strings.',
      highlights: [
        'Course Stack: Java, DSA, MySQL, JavaScript, React, JDBC, Hibernate, and Spring Boot.',
      ],
    },
    {
      id: 'train-softpro',
      type: 'Training',
      period: 'May 2022 – July 2022',
      title: 'Web Development Trainee (PHP)',
      org: 'Softpro India, Lucknow',
      accent: '#e9a93a',
      description:
        'Completed industrial web development training gaining hands-on experience building interactive web features and debugging front-end issues.',
      highlights: [
        'Gained hands-on experience working with JavaScript frameworks to build interactive web features.',
        'Helped debug front-end issues, improving overall website performance and user experience.',
        'Course Stack: PHP, HTML, CSS, JavaScript, Bootstrap, MySQL.',
      ],
    },
  ],

  /** Certifications & Achievements Hub strictly matching the resume PDF */
  honors: [
    {
      id: 'cert-samsung',
      type: 'Certification',
      period: '2024',
      title: 'Samsung Innovation Camp',
      org: 'Samsung',
      accent: '#3b82f6',
      description: 'Coding & Programming certification program completed in 2024.',
      highlights: [
        'Category: Certification · Coding & Programming (2024).',
      ],
    },
    {
      id: 'ach-google-arcade',
      type: 'Achievement',
      period: '2025 – 2026',
      title: 'Google Arcade Program',
      org: 'Google Cloud',
      accent: '#10b981',
      description: 'Achieved Legend Tier in the Google Arcade Program (2025–2026).',
      highlights: [
        'Category: Achievement · Legend Tier (2025–2026).',
      ],
    },
  ],

  /** Education strictly matching the resume PDF */
  education: [
    {
      id: 'edu-btech',
      degree: 'Bachelor of Technology (CSE)',
      institution: 'Deen Dayal Upadhyaya Gorakhpur University, Gorakhpur, Uttar Pradesh, India',
      period: '2023 – 2026',
      score: 'CGPA: 8/10',
      accent: '#5c80bc',
      highlights: [
        'Gorakhpur, Uttar Pradesh, India',
        'Duration: 2023 – 2026 · CGPA: 8/10',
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
      {
        id: 'start',
        number: 1,
        label: 'Start Plaza',
        shortLabel: 'Start',
        color: '#e0633e',
        t: 0.0,
        maxSlides: 10,
        itemsPerSlide: 10,
        showResumeButton: true,
        contentType: 'intro',
        contentSources: ['intro'],
        slidePlan: [
          { id: 'sp-start-1', title: 'Vinay Singh', shortLabel: 'OBJECTIVE', source: 'intro', layout: 'full' },
          { id: 'sp-start-2', title: 'AT A GLANCE', shortLabel: 'KEY STATS', source: 'stats', layout: 'grid' },
        ],
      },
      {
        id: 'skills',
        number: 2,
        label: 'Skills Arena',
        shortLabel: 'Skills',
        color: '#4d8b55',
        t: 0.24,
        maxSlides: 10,
        itemsPerSlide: 10,
        showResumeButton: false,
        contentType: 'skills',
        contentSources: ['skills'],
        slidePlan: [
          { id: 'sp-sk-1', title: 'SKILLS ARENA', shortLabel: 'ALL 10 GRID', source: 'skills', layout: 'grid' },
          { id: 'sp-sk-2', title: 'LANGUAGES', shortLabel: 'LANGUAGES', source: 'skills:Programming Language', layout: 'full' },
          { id: 'sp-sk-3', title: 'WEB TECHNOLOGIES', shortLabel: 'WEB TECH', source: 'skills:Web Technology', layout: 'full' },
          { id: 'sp-sk-4', title: 'DATABASE & CORE', shortLabel: 'DB & CORE', source: 'skills:Database,Core Concept', layout: 'full' },
        ],
      },
      {
        id: 'projects',
        number: 3,
        label: 'Projects Showcase',
        shortLabel: 'Projects',
        color: '#3b82b8',
        t: 0.40,
        maxSlides: 10,
        itemsPerSlide: 4,
        showResumeButton: false,
        contentType: 'projects',
        contentSources: ['projects'],
        slidePlan: [
          { id: 'sp-proj-1', title: 'Tile Warehouse', shortLabel: 'TILE WAREHOUSE', source: 'projects', layout: 'full' },
        ],
      },
      {
        id: 'experience',
        number: 4,
        label: 'Training',
        shortLabel: 'Training',
        color: '#d9912b',
        t: 0.53,
        maxSlides: 10,
        itemsPerSlide: 4,
        showResumeButton: false,
        contentType: 'experience',
        contentSources: ['experience'],
        slidePlan: [
          { id: 'sp-tr-1', title: 'Training', shortLabel: 'TRAINING', source: 'experience', layout: 'full' },
        ],
      },
      {
        id: 'education',
        number: 5,
        label: 'Education Plaza',
        shortLabel: 'Education',
        color: '#6b63b5',
        t: 0.65,
        maxSlides: 10,
        itemsPerSlide: 4,
        showResumeButton: false,
        contentType: 'education',
        contentSources: ['education'],
        slidePlan: [
          { id: 'sp-edu-1', title: 'B.TECH CSE', shortLabel: 'B.TECH CSE', source: 'education', layout: 'full' },
        ],
      },
      {
        id: 'honors',
        number: 6,
        label: 'Certs & Achievements',
        shortLabel: 'Honors',
        color: '#10a37f',
        t: 0.78,
        maxSlides: 10,
        itemsPerSlide: 4,
        showResumeButton: false,
        contentType: 'honors',
        contentSources: ['honors'],
        slidePlan: [
          { id: 'sp-hon-1', title: 'Certs & Achievements', shortLabel: 'HONORS', source: 'honors', layout: 'full' },
        ],
      },
      {
        id: 'contact',
        number: 7,
        label: 'Contact Hub',
        shortLabel: 'Contact',
        color: '#c85a6a',
        t: 0.91,
        maxSlides: 10,
        itemsPerSlide: 6,
        showResumeButton: true,
        contentType: 'contact',
        contentSources: ['contact'],
        slidePlan: [
          { id: 'sp-ct-1', title: 'CONTACT DETAILS', shortLabel: 'DETAILS', source: 'contact:details', layout: 'list' },
          { id: 'sp-ct-2', title: 'SEND A QUERY', shortLabel: 'QUERY FORM', source: 'contact:form', layout: 'full' },
        ],
      },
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
