export type RouteId = 'overview' | 'projects' | 'stack' | 'about' | 'contact'

export interface ProjectItem {
  id: string
  number: string
  category: string
  title: string
  period: string
  summary: string
  tech: string[]
  architecture: string[]
  domain: string
  link?: string
}

export interface SkillGroup {
  spec: string
  title: string
  description: string
  skills: string[]
}

export const PROFILE = {
  name: 'Faris KP',
  role: 'SOFTWARE ENGINEER // .NET • REACT • AZURE',
  email: 'fariskp46820@gmail.com',
  phone: '(+91) 7012889675',
  phoneRaw: '+917012889675',
  whatsapp: '(+91) 7356576703',
  whatsappRaw: '+917356576703',
  whatsappUrl: 'https://wa.me/917356576703',
  github: 'https://github.com/faris-kp',
  linkedin: 'https://www.linkedin.com/in/faris-k-p-b978a4269/',
  location: 'Kerala, India',
  resumeUrl: `${import.meta.env.BASE_URL}FarisKp_Resume.pdf`,
}

export const MARQUEE_SKILLS = [
  '.NET 10',
  '.NET 8',
  '.NET Framework 4.8',
  'C#',
  'ASP.NET MVC',
  'Web API',
  'React',
  'TypeScript',
  'MS SQL Server',
  'Entity Framework Core',
  'ADO.NET',
  'Azure Service Bus',
  'Azure Storage',
  'Docker',
  'WPF',
  'Python',
  'xUnit',
]

export const PROJECTS: ProjectItem[] = [
  {
    id: 'ecommerce-microservices',
    number: '01',
    category: 'DISTRIBUTED BACKEND',
    title: 'E-Commerce Microservices System',
    period: '2026',
    summary:
      'A containerized microservices-based e-commerce platform designed with Clean Architecture and Domain-Driven Design (DDD) for independent service scaling.',
    tech: ['.NET 8', 'Ocelot', 'Docker', 'SQL Server', 'Azure', 'REST APIs'],
    architecture: [
      'Split Catalog, Basket, and Ordering into independent bounded microservices.',
      'Configured Ocelot API Gateway for centralized routing, auth, and aggregation.',
      'Applied Clean Architecture & DDD to decouple domain logic from infrastructure.',
    ],
    domain: 'Personal Architecture Build',
    link: 'https://github.com/faris-kp',
  },
  {
    id: 'rm-indexing',
    number: '02',
    category: 'ENTERPRISE PLATFORM',
    title: 'RM-Indexing Engine',
    period: '2024 – PRESENT',
    summary:
      'High-volume exam-script auto-indexing platform pairing React frontends and .NET APIs with Azure messaging and Python image-processing services.',
    tech: ['.NET Core', 'React', 'MS SQL Server', 'Azure Service Bus', 'Azure Storage', 'Python'],
    architecture: [
      'Processed high-volume exam scripts reliably via .NET background worker services.',
      'Integrated Azure Service Bus queues and Azure Blob Storage for async workflows.',
      'Connected Python API services for image detection, OCR, and data extraction.',
    ],
    domain: 'RM India • Production',
  },
  {
    id: 'rm-assessor',
    number: '03',
    category: 'FULL-STACK & TOOLING',
    title: 'RM Assessor & QA Tooling',
    period: '2024 – PRESENT',
    summary:
      'Enterprise assessment web modules, .NET 10 upgrade work, WPF desktop utilities, and internal QA data-setup tools built to accelerate sprint delivery.',
    tech: ['.NET 10', '.NET Framework 4.8', 'ASP.NET MVC', 'WPF', 'ADO.NET', 'T-SQL'],
    architecture: [
      'Delivered sprint stories and defect fixes across ASP.NET MVC and Web API layers.',
      'Built WPF desktop utilities to automate QA test-data setup and validation.',
      'Optimized MS SQL Server queries and stored procedures via ADO.NET & EF Core.',
    ],
    domain: 'RM India • Production',
  },
]

export const SKILL_GROUPS: SkillGroup[] = [
  {
    spec: 'SPEC // 01',
    title: 'Backend & Architecture',
    description: 'Enterprise APIs, microservices, and background workers across legacy and modern .NET.',
    skills: [
      'C#',
      '.NET 10 / 8 / Core',
      '.NET Framework 4.8',
      'ASP.NET MVC & Web API',
      'Entity Framework Core',
      'ADO.NET & LINQ',
      'Microservices & JWT',
      'WPF Desktop',
    ],
  },
  {
    spec: 'SPEC // 02',
    title: 'Frontend Engineering',
    description: 'Responsive, type-safe interfaces and interactive enterprise web applications.',
    skills: ['React', 'TypeScript', 'JavaScript (ES6+)', 'jQuery & AJAX', 'Bootstrap', 'HTML5 & CSS3'],
  },
  {
    spec: 'SPEC // 03',
    title: 'Data & Cloud',
    description: 'High-throughput relational storage, query tuning, and Azure cloud messaging.',
    skills: [
      'MS SQL Server',
      'T-SQL & Stored Procedures',
      'SQL Query Optimization',
      'Azure Service Bus',
      'Azure Storage',
      'Application Insights',
      'Docker & Kubernetes',
      'CI/CD',
    ],
  },
  {
    spec: 'SPEC // 04',
    title: 'Scripting, Testing & Flow',
    description: 'Automated testing, image-processing APIs, and disciplined Agile sprint delivery.',
    skills: ['Python (Image Processing)', 'Data Extraction APIs', 'xUnit', 'Git', 'Visual Studio & VS Code', 'Agile / Scrum'],
  },
]

export const EXPERIENCE_BULLETS = [
  'Developed and maintained full-stack features across RM-Indexing and RM Assessor enterprise platforms using .NET (Core, 8, 10), .NET Framework 4.8, ASP.NET MVC, Web API, React, and MS SQL Server.',
  'Built RESTful Web APIs for React frontends and delivered enhancements and defect fixes across ASP.NET MVC web applications in Agile sprint cycles.',
  'Designed and maintained .NET background services integrated with Azure Service Bus and Azure Storage to process high-volume exam scripts reliably.',
  'Developed WPF desktop applications and internal QA data-setup tools to automate test-data preparation and accelerate sprint testing workflows.',
  'Implemented Python-based API services for image processing and data extraction, and optimized MS SQL Server queries and stored procedures via ADO.NET and Entity Framework Core.',
]
