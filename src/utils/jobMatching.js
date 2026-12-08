const DEPARTMENT_CATEGORIES = [
  {
    key: 'it',
    pattern: /software|computer|information technology|\bit\b|data science|cyber|web|\bai\b/i,
  },
  {
    key: 'medical',
    pattern: /med|health|pharm|clinic|doctor|dent|nurs|biotech/i,
  },
  {
    key: 'engineering',
    pattern: /civil|mech|electr|construct|struct|architec|telecom|engineering/i,
  },
  {
    key: 'business',
    pattern: /bus|fin|bank|acc|market|commerc|econ|manage|audit/i,
  },
];

const ROLE_JOB_TYPES = {
  student: ['internship', 'part_time', 'scholarship'],
  fresh_graduate: ['entry_level', 'trainee', 'full_time'],
  experienced: ['mid_level', 'senior_level', 'experienced', 'contract'],
};

const ROLE_FILTER_JOB_TYPES = {
  internship: ['internship'],
  part_time: ['part_time'],
  entry_level: ['entry_level'],
  trainee: ['trainee'],
  mid_level: ['mid_level'],
  senior_level: ['senior_level'],
};

const normalizeJobType = (jobType) =>
  String(jobType || '')
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, '_');

const sortByMatch = (jobs) =>
  jobs.sort((a, b) => (b.matchPercentage || 0) - (a.matchPercentage || 0));

export const getDepartmentCategory = (department) => {
  const normalizedDepartment = String(department || '').toLowerCase().trim();
  if (!normalizedDepartment) return null;

  return (
    DEPARTMENT_CATEGORIES.find(({ pattern }) => pattern.test(normalizedDepartment))
      ?.key || null
  );
};

export const departmentsMatch = (candidateDepartment, jobDepartment) => {
  const candidate = String(candidateDepartment || '').toLowerCase().trim();
  const job = String(jobDepartment || '').toLowerCase().trim();

  if (!candidate) return true;
  if (!job) return false;
  if (
    candidate === job ||
    (candidate.length >= 3 && job.includes(candidate)) ||
    (job.length >= 3 && candidate.includes(job))
  ) {
    return true;
  }

  const candidateCategory = getDepartmentCategory(candidate);
  return Boolean(candidateCategory && candidateCategory === getDepartmentCategory(job));
};

export const getCandidateJobSets = (
  jobs,
  candidateRole,
  roleFilterTab,
  candidateDepartment
) => {
  const allowedJobTypes = ROLE_JOB_TYPES[candidateRole];
  const tabJobTypes = ROLE_FILTER_JOB_TYPES[roleFilterTab];
  const roleFilteredJobs = jobs.filter((job) => {
    const jobType = normalizeJobType(job.jobType);
    return (
      (!allowedJobTypes || allowedJobTypes.includes(jobType)) &&
      (!tabJobTypes || tabJobTypes.includes(jobType))
    );
  });
  const profileMatchedJobs = roleFilteredJobs.filter((job) =>
    departmentsMatch(candidateDepartment, job.department)
  );

  if (
    candidateRole === 'student' &&
    roleFilterTab === 'all' &&
    profileMatchedJobs.length === 0
  ) {
    const fullTimeFallbackJobs = jobs.filter(
      (job) =>
        normalizeJobType(job.jobType) === 'full_time' &&
        departmentsMatch(candidateDepartment, job.department)
    );
    return {
      jobs: sortByMatch(fullTimeFallbackJobs),
      allJobs: sortByMatch(fullTimeFallbackJobs),
    };
  }

  return {
    jobs: sortByMatch(profileMatchedJobs),
    allJobs: sortByMatch(roleFilteredJobs),
  };
};
