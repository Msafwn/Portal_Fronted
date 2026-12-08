import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { PRESET_ROLES, DEPARTMENTS } from '../../services/interviewPrepService';
import { useCandidatePortal } from '../../context/CandidatePortalContext';
import { CareerLoaderMark } from '../common/PageLoader';

const InterviewSetupCard = ({ onStartInterview, loading }) => {
  const portal = useCandidatePortal();
  const personaDepartment = portal?.activePersonaKey || 'it';
  const initialDepartment = DEPARTMENTS.some(
    (department) => department.key === personaDepartment && department.key !== 'all'
  )
    ? personaDepartment
    : 'it';

  const [activeDeptTab, setActiveDeptTab] = useState(initialDepartment);
  const [selectedRoleId, setSelectedRoleId] = useState(() => {
    const firstForDept = PRESET_ROLES.find(
      (role) => role.department === initialDepartment
    );
    return firstForDept?.id || PRESET_ROLES[0]?.id || '';
  });
  const [customRoleTitle, setCustomRoleTitle] = useState('');
  const [customSkills, setCustomSkills] = useState('');
  const [customDepartment, setCustomDepartment] = useState(initialDepartment);
  const [isCustom, setIsCustom] = useState(false);

  const filteredRoles =
    activeDeptTab === 'all'
      ? PRESET_ROLES
      : PRESET_ROLES.filter((role) => role.department === activeDeptTab);

  const handleDepartmentChange = (departmentKey) => {
    setActiveDeptTab(departmentKey);
    setIsCustom(false);
    const firstInDepartment = PRESET_ROLES.find(
      (role) => departmentKey === 'all' || role.department === departmentKey
    );
    if (firstInDepartment) setSelectedRoleId(firstInDepartment.id);
  };

  const handleStart = () => {
    if (isCustom) {
      if (!customRoleTitle.trim()) return;
      const skills = customSkills
        .split(',')
        .map((skill) => skill.trim())
        .filter(Boolean);
      onStartInterview({
        id: 'custom-role',
        department: customDepartment,
        departmentLabel:
          DEPARTMENTS.find((department) => department.key === customDepartment)?.label ||
          'Custom Discipline',
        title: customRoleTitle.trim(),
        icon: '💼',
        experienceLevel: 'Professional Level',
        skills,
      });
      return;
    }

    const role = filteredRoles.find((item) => item.id === selectedRoleId);
    if (role) onStartInterview(role);
  };

  return (
    <div className="max-w-3xl mx-auto">
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-5">
          <h2 className="text-lg font-semibold text-slate-900">
            Set up your interview
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Choose a field and role to get started.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm font-medium text-slate-700">
            Field
            <select
              value={activeDeptTab}
              onChange={(event) => handleDepartmentChange(event.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
            >
              {DEPARTMENTS.map((department) => (
                <option key={department.key} value={department.key}>
                  {department.label}
                </option>
              ))}
            </select>
          </label>

          <label className="block text-sm font-medium text-slate-700">
            Job role
            <select
              value={selectedRoleId}
              onChange={(event) => setSelectedRoleId(event.target.value)}
              disabled={isCustom}
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100 disabled:bg-slate-50"
            >
              {filteredRoles.map((role) => (
                <option key={role.id} value={role.id}>
                  {role.title}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="mt-4">
          <button
            type="button"
            onClick={() => setIsCustom((current) => !current)}
            aria-expanded={isCustom}
            className="text-sm font-medium text-blue-700 hover:text-blue-800"
          >
            {isCustom ? 'Choose a preset role' : 'Use a custom role'}
          </button>

          {isCustom && (
            <div className="mt-3 grid gap-4 rounded-lg bg-slate-50 p-4 sm:grid-cols-2">
              <label className="block text-sm font-medium text-slate-700">
                Job title
                <input
                  type="text"
                  value={customRoleTitle}
                  onChange={(event) => setCustomRoleTitle(event.target.value)}
                  placeholder="Enter a job title"
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
                />
              </label>

              <label className="block text-sm font-medium text-slate-700">
                Field
                <select
                  value={customDepartment}
                  onChange={(event) => setCustomDepartment(event.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
                >
                  {DEPARTMENTS.filter((department) => department.key !== 'all').map(
                    (department) => (
                      <option key={department.key} value={department.key}>
                        {department.label}
                      </option>
                    )
                  )}
                </select>
              </label>

              <label className="block text-sm font-medium text-slate-700 sm:col-span-2">
                Skills (optional, comma separated)
                <input
                  type="text"
                  value={customSkills}
                  onChange={(event) => setCustomSkills(event.target.value)}
                  placeholder="For example: React, JavaScript, APIs"
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
                />
              </label>
            </div>
          )}
        </div>

        <div className="mt-6 flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-slate-500">
            10 questions with AI feedback
          </p>
          <button
            type="button"
            onClick={handleStart}
            disabled={loading || (isCustom && !customRoleTitle.trim())}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? (
              <>
                <CareerLoaderMark className="h-4 w-4" />
                <span>Preparing questions...</span>
              </>
            ) : (
              <>
                <span>Start interview</span>
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </div>
      </section>
    </div>
  );
};

export default InterviewSetupCard;
