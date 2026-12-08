// ============================================================================
// AI Interview Preparation Service (Groq via the Python AI microservice)
// Supports:
// 1. 💻 IT & Software
// 2. 🩺 Medical & Healthcare
// 3. 🏗️ Engineering & Construction
// 4. 📊 Business & Finance
// Endpoints: POST /api/interview-prep/questions and /api/interview-prep/evaluate
// ============================================================================

import { axiosPrivate, pythonApiClient } from './apiClient';

export const DEPARTMENTS = [
  { key: 'all', label: 'All Fields', icon: '🌐' },
  { key: 'it', label: 'IT & Software', icon: '💻' },
  { key: 'medical', label: 'Medical & Health', icon: '🩺' },
  { key: 'engineering', label: 'Engineering', icon: '🏗️' },
  { key: 'business', label: 'Business & Finance', icon: '📊' },
];

// Preset roles categorized across all 4 departments
export const PRESET_ROLES = [
  // ================= 💻 IT & SOFTWARE =================
  {
    id: 'frontend-react',
    department: 'it',
    departmentLabel: 'IT & Software',
    title: 'Frontend React Developer',
    icon: '⚛️',
    experienceLevel: 'Entry to Mid',
    skills: ['React', 'JavaScript (ES6+)', 'Redux / Zustand', 'TailwindCSS', 'REST APIs'],
  },
  {
    id: 'python-backend',
    department: 'it',
    departmentLabel: 'IT & Software',
    title: 'Python / Django Backend Engineer',
    icon: '🐍',
    experienceLevel: 'Mid-Level',
    skills: ['Python', 'FastAPI / Django', 'PostgreSQL', 'Docker', 'RESTful APIs'],
  },
  {
    id: 'fullstack-mern',
    department: 'it',
    departmentLabel: 'IT & Software',
    title: 'Full Stack MERN Developer',
    icon: '🚀',
    experienceLevel: 'Associate / Mid',
    skills: ['MongoDB', 'Express.js', 'React.js', 'Node.js', 'JWT Auth'],
  },
  {
    id: 'data-ai',
    department: 'it',
    departmentLabel: 'IT & Software',
    title: 'Data Analyst & ML Specialist',
    icon: '🤖',
    experienceLevel: 'Junior to Mid',
    skills: ['Python', 'Pandas & NumPy', 'SQL', 'Scikit-Learn', 'Data Visualization'],
  },
  {
    id: 'devops-cloud',
    department: 'it',
    departmentLabel: 'IT & Software',
    title: 'DevOps & Cloud Engineer',
    icon: '☁️',
    experienceLevel: 'Mid-Level',
    skills: ['Docker & K8s', 'AWS / GCP', 'CI/CD Pipelines', 'Linux', 'Terraform'],
  },

  // ================= 🩺 MEDICAL & HEALTHCARE =================
  {
    id: 'clinical-officer',
    department: 'medical',
    departmentLabel: 'Medical & Healthcare',
    title: 'Medical Officer / Resident Physician',
    icon: '🩺',
    experienceLevel: 'MBBS / Resident',
    skills: ['Clinical Diagnosis', 'Emergency Triage', 'Patient Care', 'BLS / ACLS', 'Medical Records'],
  },
  {
    id: 'clinical-pharmacist',
    department: 'medical',
    departmentLabel: 'Medical & Healthcare',
    title: 'Clinical Pharmacist & Drug Safety Specialist',
    icon: '💊',
    experienceLevel: 'Pharm.D / Licensed',
    skills: ['Clinical Pharmacology', 'Pharmacovigilance', 'Dosage Calculations', 'EHR Systems', 'Drug Interactions'],
  },
  {
    id: 'staff-nurse-icu',
    department: 'medical',
    departmentLabel: 'Medical & Healthcare',
    title: 'Critical Care / ICU Staff Nurse',
    icon: '💉',
    experienceLevel: 'BSN / Registered Nurse',
    skills: ['Vital Telemetry', 'ICU Protocol', 'Medication Administration', 'Patient Assessment', 'Infection Control'],
  },
  {
    id: 'biomedical-technologist',
    department: 'medical',
    departmentLabel: 'Medical & Healthcare',
    title: 'Biomedical & Lab Technologist',
    icon: '🔬',
    experienceLevel: 'Associate to Mid',
    skills: ['Hematology', 'Microbiology', 'Pathology Instrumentation', 'Quality Control', 'Biohazard Safety'],
  },

  // ================= 🏗️ ENGINEERING & CONSTRUCTION =================
  {
    id: 'civil-structural',
    department: 'engineering',
    departmentLabel: 'Engineering & Construction',
    title: 'Civil & Structural Site Engineer',
    icon: '🏗️',
    experienceLevel: 'BE Civil / Associate',
    skills: ['AutoCAD', 'Structural Analysis (ETABS)', 'Concrete Technology', 'Site Supervision', 'Quantity Surveying'],
  },
  {
    id: 'mechanical-design',
    department: 'engineering',
    departmentLabel: 'Engineering & Construction',
    title: 'Mechanical Design & HVAC Engineer',
    icon: '⚙️',
    experienceLevel: 'BE Mechanical',
    skills: ['SolidWorks', 'HVAC Design', 'Thermodynamics', 'Fluid Mechanics', 'Manufacturing Tolerances'],
  },
  {
    id: 'electrical-power',
    department: 'engineering',
    departmentLabel: 'Engineering & Construction',
    title: 'Electrical & Power Systems Engineer',
    icon: '⚡',
    experienceLevel: 'BE Electrical',
    skills: ['Power Distribution', 'PLC / Automation', 'Circuit Simulation', 'Substation Safety', 'MATLAB'],
  },
  {
    id: 'geotech-safety',
    department: 'engineering',
    departmentLabel: 'Engineering & Construction',
    title: 'Geotechnical & Project Safety Engineer',
    icon: '🦺',
    experienceLevel: 'Mid-Level',
    skills: ['Soil Mechanics', 'OSHA Safety Standards', 'Foundation Engineering', 'Hazard Assessment', 'Site Logistics'],
  },

  // ================= 📊 BUSINESS & FINANCE =================
  {
    id: 'financial-analyst',
    department: 'business',
    departmentLabel: 'Business & Finance',
    title: 'Corporate Financial Analyst',
    icon: '📈',
    experienceLevel: 'BBA / BS Finance',
    skills: ['Financial Modeling', 'DCF Valuation', 'Advanced Excel', 'Financial Reporting', 'Budget Variance'],
  },
  {
    id: 'accountant-auditor',
    department: 'business',
    departmentLabel: 'Business & Finance',
    title: 'Senior Accountant & Internal Auditor',
    icon: '📑',
    experienceLevel: 'ACCA / CA / M.Com',
    skills: ['IFRS & GAAP', 'General Ledger', 'Tax Compliance', 'Internal Controls', 'ERP (SAP/Oracle)'],
  },
  {
    id: 'digital-marketing',
    department: 'business',
    departmentLabel: 'Business & Finance',
    title: 'Growth Marketing & Campaign Strategist',
    icon: '🎯',
    experienceLevel: 'Associate to Mid',
    skills: ['SEO / SEM', 'Google Analytics', 'CAC / LTV Analysis', 'Paid Social Ad Spend', 'Funnel Optimization'],
  },
  {
    id: 'hr-talent',
    department: 'business',
    departmentLabel: 'Business & Finance',
    title: 'Talent Acquisition & HR Operations Lead',
    icon: '🤝',
    experienceLevel: 'MBA / BBA HR',
    skills: ['Applicant Tracking (ATS)', 'Labor Laws', 'Employee Engagement', 'KPI Performance Appraisals', 'Conflict Resolution'],
  },
];

/**
 * Generate interview questions with the Groq-backed Python AI service.
 */
export async function getInterviewQuestions(roleData) {
  const roleTitle = typeof roleData === 'string'
    ? roleData.trim()
    : roleData?.title?.trim();
  if (!roleTitle) {
    throw new Error('A target role is required to generate interview questions.');
  }

  const skills = Array.isArray(roleData?.skills)
    ? roleData.skills.filter((skill) => typeof skill === 'string')
    : [];
  const department =
    typeof roleData === 'object' && typeof roleData.department === 'string'
      ? roleData.department
      : '';

  const response = await pythonApiClient.post('/api/interview-prep/questions', {
    role: roleTitle,
    skills,
    department,
  });
  const questions = response.data?.questions;
  const validQuestions = Array.isArray(questions) && questions.length === 10 &&
    questions.every((question) =>
      question &&
      typeof question.question === 'string' &&
      question.question.trim() &&
      ['Technical', 'Behavioral', 'Situational'].includes(question.type)
    );

  if (!validQuestions) {
    throw new Error('Groq AI returned an invalid interview question set. Please try again.');
  }

  return questions;
}

/**
 * Evaluate a candidate answer with the Groq-backed Python AI service.
 */
export async function evaluateCandidateAnswer({
  role,
  question,
  answer,
  category = 'Technical',
  department = '',
}) {
  const answerText = typeof answer === 'string' ? answer.trim() : '';
  const questionText = typeof question === 'string' ? question : question?.question;
  if (!answerText || !questionText) {
    throw new Error('A question and answer are required for AI evaluation.');
  }

  const response = await pythonApiClient.post('/api/interview-prep/evaluate', {
    role,
    department,
    question: questionText,
    category,
    answer: answerText,
    idealAnswer: typeof question === 'object' ? question.idealAnswer || '' : '',
  });
  const feedback = response.data;
  const validFeedback =
    Number.isInteger(feedback?.score) && feedback.score >= 1 && feedback.score <= 10 &&
    typeof feedback.verdict === 'string' &&
    Array.isArray(feedback.strengths) &&
    Array.isArray(feedback.improvements) &&
    typeof feedback.idealTakeaways === 'string';

  if (!validFeedback) {
    throw new Error('Groq AI returned invalid answer feedback. Please try again.');
  }

  return feedback;
}

/**
 * ============================================================================
 * MONGODB PERSISTENCE INTEGRATION
 * ============================================================================
 */

export const saveInterviewToDb = async ({ sessionId, role, questions, answers, status }) => {
  const response = await axiosPrivate.post('/interviews/save', {
    sessionId,
    role,
    questions,
    answers,
    status,
  });
  const savedInterview = response.data?.data;
  if (!savedInterview?._id) {
    throw new Error('The server did not confirm that the interview was saved.');
  }
  return savedInterview;
};

export const fetchMyInterviewHistory = async () => {
  const response = await axiosPrivate.get('/interviews/my-history');
  if (!Array.isArray(response.data?.data)) {
    throw new Error('The server returned an invalid interview history response.');
  }
  return response.data.data;
};

export const deleteInterviewFromDb = async (id) => {
  await axiosPrivate.delete(`/interviews/${id}`);
  return true;
};
