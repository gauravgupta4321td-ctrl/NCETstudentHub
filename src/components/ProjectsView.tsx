import { useMemo, useState, type FormEvent } from 'react';
import { Check, ExternalLink, Plus, Search, Send, Users, X } from 'lucide-react';
import {
  PROJECT_STATUSES,
  type ProjectItem,
  type ProjectStatus,
  type StudentProfile,
} from '../types/hub';
import {
  filterProjects,
  formatShortDate,
  parseCsvTags,
  sanitizeExternalHref,
  validateProjectInput,
} from '../utils/hubLogic';
import { EmptyState, ModalDialog, SafeImage, statusColorClass } from './ui/Common';

interface ProjectsViewProps {
  projects: ProjectItem[];
  currentUser: StudentProfile;
  globalSearch: string;
  createOpen: boolean;
  onSetCreateOpen: (open: boolean) => void;
  selectedProjectId: string | null;
  onSelectProjectId: (id: string | null) => void;
  onCreateProject: (payload: {
    title: string;
    summary: string;
    objectives: string;
    category: string;
    status: ProjectStatus;
    techStack: string[];
    neededRoles: string[];
    repoUrl: string;
  }) => void;
  onApplyToProject: (projectId: string, roleApplied: string, message: string) => void;
  onRespondToRequest: (projectId: string, requestId: string, decision: 'accepted' | 'rejected') => void;
  onToggleMilestone: (projectId: string, milestoneId: string) => void;
  onSendProjectSpaceMessage: (projectId: string, text: string) => void;
  onUpdateProjectStatus: (projectId: string, status: ProjectStatus) => void;
}

const PROJECT_CATEGORIES = [
  'Web & Systems',
  'Robotics & IoT',
  'AI & Education',
  'Civil & Sustainability',
  'Mechanical & EV',
  'Mobile Apps',
];

export function ProjectsView({
  projects,
  currentUser,
  globalSearch,
  createOpen,
  onSetCreateOpen,
  selectedProjectId,
  onSelectProjectId,
  onCreateProject,
  onApplyToProject,
  onRespondToRequest,
  onToggleMilestone,
  onSendProjectSpaceMessage,
  onUpdateProjectStatus,
}: ProjectsViewProps) {
  const [statusFilter, setStatusFilter] = useState<ProjectStatus | 'All'>('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [localSearch, setLocalSearch] = useState('');

  // Create form
  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [objectives, setObjectives] = useState('');
  const [category, setCategory] = useState('Web & Systems');
  const [status, setStatus] = useState<ProjectStatus>('Looking for Team');
  const [techRaw, setTechRaw] = useState('');
  const [rolesRaw, setRolesRaw] = useState('');
  const [repoUrl, setRepoUrl] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  // Detail state
  const [detailTab, setDetailTab] = useState<'overview' | 'team' | 'space'>('overview');
  const [roleApplied, setRoleApplied] = useState('');
  const [applyMessage, setApplyMessage] = useState('');
  const [applyError, setApplyError] = useState<string | null>(null);
  const [spaceDraft, setSpaceDraft] = useState('');

  const combinedQuery = `${globalSearch} ${localSearch}`.trim();
  const filtered = useMemo(
    () => filterProjects(projects, combinedQuery, statusFilter, categoryFilter),
    [projects, combinedQuery, statusFilter, categoryFilter],
  );

  const activeProject = useMemo(
    () => projects.find((p) => p.id === selectedProjectId) ?? null,
    [projects, selectedProjectId],
  );

  const handleCreateSubmit = (event: FormEvent) => {
    event.preventDefault();
    const err = validateProjectInput(title, summary, objectives, repoUrl);
    if (err) {
      setFormError(err);
      return;
    }
    onCreateProject({
      title: title.trim(),
      summary: summary.trim(),
      objectives: objectives.trim(),
      category,
      status,
      techStack: parseCsvTags(techRaw, 8),
      neededRoles: parseCsvTags(rolesRaw, 6),
      repoUrl: repoUrl.trim(),
    });
    setTitle('');
    setSummary('');
    setObjectives('');
    setTechRaw('');
    setRolesRaw('');
    setRepoUrl('');
    setFormError(null);
    onSetCreateOpen(false);
  };

  const handleApplySubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!activeProject) return;
    if (roleApplied.trim().length < 2 || applyMessage.trim().length < 8) {
      setApplyError('Enter the role you want and a short note (at least 8 characters).');
      return;
    }
    onApplyToProject(activeProject.id, roleApplied.trim(), applyMessage.trim());
    setRoleApplied('');
    setApplyMessage('');
    setApplyError(null);
  };

  const handleSpaceSend = (event: FormEvent) => {
    event.preventDefault();
    if (!activeProject || !spaceDraft.trim()) return;
    onSendProjectSpaceMessage(activeProject.id, spaceDraft.trim());
    setSpaceDraft('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Publish project ideas, recruit teammates across branches, review join requests, and track progress.
        </p>
        <button
          type="button"
          onClick={() => onSetCreateOpen(true)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Publish Project
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
            placeholder="Search by title, stack, or open role..."
            aria-label="Search projects"
            className="w-full pl-9 pr-3 py-2 text-sm bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/30 focus:border-[#1D4ED8]"
          />
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          aria-label="Project category filter"
          className="px-3 py-2 text-sm bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100"
        >
          <option value="All">All categories</option>
          {PROJECT_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      {/* Segmented Status Filter */}
      <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg overflow-x-auto w-fit max-w-full">
        {(['All', ...PROJECT_STATUSES] as const).map((st) => {
          const active = statusFilter === st;
          return (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                active
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              {st}
            </button>
          );
        })}
      </div>

      {/* Project Grid */}
      {filtered.length === 0 ? (
        <EmptyState
          title="No projects match these filters"
          description="Broaden your status filter or publish a new project idea to recruit a team."
          actionLabel="Publish Project"
          onAction={() => onSetCreateOpen(true)}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filtered.map((project) => (
            <article
              key={project.id}
              className="flex flex-col bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden hover:border-slate-300 dark:hover:border-slate-700 transition-colors"
            >
              {project.imageUrl && (
                <div className="h-44 overflow-hidden bg-slate-100 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
                  <SafeImage
                    src={project.imageUrl}
                    alt={project.title}
                    className="w-full h-full object-cover"
                    fallbackLabel={project.category}
                  />
                </div>
              )}
              <div className="p-6 flex-1 flex flex-col">
                <div className="flex items-center justify-between gap-3 text-xs">
                  <span className="text-slate-500 dark:text-slate-400">
                    {project.category}
                    {project.isDemo ? ' · Demo' : ''}
                  </span>
                  <span className={`font-semibold whitespace-nowrap ${statusColorClass(project.status)}`}>
                    {project.status}
                  </span>
                </div>

                <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100 mt-2">
                  {project.title}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed flex-1">
                  {project.summary}
                </p>

                {project.techStack.length > 0 && (
                  <p className="mt-4 text-xs font-mono text-slate-500 dark:text-slate-400">
                    {project.techStack.join('  ·  ')}
                  </p>
                )}

                <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2.5">
                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                    <span>Progress</span>
                    <span>{project.progress}%</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full bg-[#1D4ED8] dark:bg-[#3B82F6] transition-all"
                      style={{ width: `${project.progress}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-xs text-slate-500 dark:text-slate-400 inline-flex items-center gap-1.5 tabular-nums">
                      <Users className="w-3.5 h-3.5" />
                      {project.members.length} {project.members.length === 1 ? 'member' : 'members'}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setDetailTab('overview');
                        onSelectProjectId(project.id);
                      }}
                      className="text-xs font-semibold text-[#1D4ED8] dark:text-[#60A5FA] hover:underline cursor-pointer"
                    >
                      Open workspace
                    </button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Publish Project Modal */}
      <ModalDialog
        open={createOpen}
        onClose={() => onSetCreateOpen(false)}
        title="Publish a Project"
        subtitle="Share objectives, stack, and open roles so students can collaborate."
        maxWidth="xl"
      >
        <form onSubmit={handleCreateSubmit} className="space-y-4">
          {formError && (
            <p role="alert" className="text-xs font-medium text-rose-700 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900 rounded-lg px-3 py-2">
              {formError}
            </p>
          )}
          <div>
            <label htmlFor="proj-title" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Project title
            </label>
            <input
              id="proj-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Smart Attendance Verification via QR & BLE"
              className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="proj-cat" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Category
              </label>
              <select
                id="proj-cat"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
              >
                {PROJECT_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="proj-status" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Status
              </label>
              <select
                id="proj-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as ProjectStatus)}
                className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
              >
                {PROJECT_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label htmlFor="proj-summary" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Short summary
            </label>
            <input
              id="proj-summary"
              type="text"
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="One-sentence pitch of what you are building"
              className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
            />
          </div>
          <div>
            <label htmlFor="proj-objectives" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Objectives &amp; requirements
            </label>
            <textarea
              id="proj-objectives"
              rows={4}
              value={objectives}
              onChange={(e) => setObjectives(e.target.value)}
              placeholder="Key deliverables, hardware/software scope, and timeline..."
              className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="proj-tech" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Technologies (comma separated)
              </label>
              <input
                id="proj-tech"
                type="text"
                value={techRaw}
                onChange={(e) => setTechRaw(e.target.value)}
                placeholder="React, Node.js, ESP32"
                className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
              />
            </div>
            <div>
              <label htmlFor="proj-roles" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Open roles (comma separated)
              </label>
              <input
                id="proj-roles"
                type="text"
                value={rolesRaw}
                onChange={(e) => setRolesRaw(e.target.value)}
                placeholder="Backend Dev, CAD Designer"
                className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
              />
            </div>
          </div>
          <div>
            <label htmlFor="proj-repo" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Repository or presentation URL (optional)
            </label>
            <input
              id="proj-repo"
              type="url"
              value={repoUrl}
              onChange={(e) => setRepoUrl(e.target.value)}
              placeholder="https://github.com/..."
              className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => onSetCreateOpen(false)}
              className="px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg cursor-pointer"
            >
              Publish Project
            </button>
          </div>
        </form>
      </ModalDialog>

      {/* Project Workspace Detail Modal */}
      <ModalDialog
        open={Boolean(activeProject)}
        onClose={() => onSelectProjectId(null)}
        title={activeProject?.title || 'Project'}
        subtitle={
          activeProject
            ? `Led by ${activeProject.ownerName} · ${activeProject.category} · ${formatShortDate(activeProject.createdAt)}`
            : undefined
        }
        maxWidth="2xl"
      >
        {activeProject && (() => {
          const isOwner = activeProject.ownerId === currentUser.id;
          const isMember = isOwner || activeProject.members.includes(currentUser.name);
          const safeRepo = sanitizeExternalHref(activeProject.repoUrl);
          return (
            <div className="space-y-5">
              {/* Tabs */}
              <div className="flex items-center gap-4 border-b border-slate-200 dark:border-slate-800 text-sm font-medium">
                {(['overview', 'team', 'space'] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setDetailTab(tab)}
                    className={`pb-2.5 border-b-2 transition-colors capitalize cursor-pointer ${
                      detailTab === tab
                        ? 'border-[#1D4ED8] text-[#1D4ED8] dark:border-[#60A5FA] dark:text-[#93C5FD]'
                        : 'border-transparent text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                    }`}
                  >
                    {tab === 'space' ? 'Team Space' : tab === 'team' ? `Team & Requests (${activeProject.requests.filter((r) => r.status === 'pending').length})` : 'Overview'}
                  </button>
                ))}
              </div>

              {detailTab === 'overview' && (
                <div className="space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className={`text-sm font-semibold ${statusColorClass(activeProject.status)}`}>
                      Status: {activeProject.status}
                    </span>
                    {isOwner && (
                      <select
                        value={activeProject.status}
                        onChange={(e) => onUpdateProjectStatus(activeProject.id, e.target.value as ProjectStatus)}
                        aria-label="Update project status"
                        className="px-2.5 py-1 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-md text-slate-800 dark:text-slate-200"
                      >
                        {PROJECT_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>

                  <div>
                    <h4 className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
                      Objectives
                    </h4>
                    <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-line leading-relaxed">
                      {activeProject.objectives}
                    </p>
                  </div>

                  {activeProject.neededRoles.length > 0 && (
                    <div>
                      <h4 className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
                        Open roles
                      </h4>
                      <p className="text-sm text-slate-800 dark:text-slate-200">
                        {activeProject.neededRoles.join(' · ')}
                      </p>
                    </div>
                  )}

                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                        Milestones ({activeProject.progress}% done)
                      </h4>
                    </div>
                    <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg">
                      {activeProject.milestones.map((ms) => (
                        <label
                          key={ms.id}
                          className="flex items-center gap-3 px-4 py-2.5 text-sm cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/40"
                        >
                          <input
                            type="checkbox"
                            checked={ms.done}
                            onChange={() => onToggleMilestone(activeProject.id, ms.id)}
                            className="rounded border-slate-300 text-[#1D4ED8] focus:ring-[#1D4ED8]"
                          />
                          <span className={ms.done ? 'line-through text-slate-400' : 'text-slate-800 dark:text-slate-200'}>
                            {ms.title}
                          </span>
                        </label>
                      ))}
                    </div>
                  </div>

                  {safeRepo && (
                    <a
                      href={safeRepo}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1D4ED8] dark:text-[#60A5FA] hover:underline"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      Open repository / deck
                    </a>
                  )}
                </div>
              )}

              {detailTab === 'team' && (
                <div className="space-y-5">
                  <div>
                    <h4 className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
                      Current team ({activeProject.members.length})
                    </h4>
                    <p className="text-sm text-slate-800 dark:text-slate-200">
                      {activeProject.members.join(' · ')}
                    </p>
                  </div>

                  <div>
                    <h4 className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
                      Collaboration requests
                    </h4>
                    {activeProject.requests.length === 0 ? (
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        No requests submitted yet.
                      </p>
                    ) : (
                      <div className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg">
                        {activeProject.requests.map((req) => (
                          <div key={req.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div>
                              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                                {req.applicantName} · <span className="font-normal text-slate-500">{req.roleApplied}</span>
                              </p>
                              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                                {req.message}
                              </p>
                            </div>
                            {req.status === 'pending' ? (
                              <div className="flex items-center gap-2 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => onRespondToRequest(activeProject.id, req.id, 'accepted')}
                                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg cursor-pointer"
                                >
                                  <Check className="w-3.5 h-3.5" />
                                  Accept
                                </button>
                                <button
                                  type="button"
                                  onClick={() => onRespondToRequest(activeProject.id, req.id, 'rejected')}
                                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg cursor-pointer"
                                >
                                  <X className="w-3.5 h-3.5" />
                                  Reject
                                </button>
                              </div>
                            ) : (
                              <span className={`text-xs font-semibold capitalize ${statusColorClass(req.status)}`}>
                                {req.status}
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {!isMember && activeProject.status !== 'Completed' && (
                    <form onSubmit={handleApplySubmit} className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
                      <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        Request to join this team
                      </h4>
                      {applyError && (
                        <p role="alert" className="text-xs text-rose-600 dark:text-rose-400">
                          {applyError}
                        </p>
                      )}
                      <input
                        type="text"
                        value={roleApplied}
                        onChange={(e) => setRoleApplied(e.target.value)}
                        placeholder="Role (e.g. React UI, Firmware, Testing)"
                        className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
                      />
                      <textarea
                        rows={2}
                        value={applyMessage}
                        onChange={(e) => setApplyMessage(e.target.value)}
                        placeholder="Share relevant skills or weekly availability..."
                        className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
                      />
                      <button
                        type="submit"
                        className="px-4 py-2 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg cursor-pointer"
                      >
                        Send Collaboration Request
                      </button>
                    </form>
                  )}
                </div>
              )}

              {detailTab === 'space' && (
                <div className="space-y-4">
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Private team discussion space for {activeProject.title}.
                  </p>
                  <div className="max-h-64 overflow-y-auto space-y-3 p-4 bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-lg">
                    {activeProject.spaceMessages.length === 0 ? (
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        No messages yet. Post the first team update.
                      </p>
                    ) : (
                      activeProject.spaceMessages.map((msg) => (
                        <div key={msg.id}>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            <span className="font-semibold text-slate-800 dark:text-slate-200">
                              {msg.senderName}
                            </span>{' '}
                            · {formatShortDate(msg.createdAt)}
                          </p>
                          <p className="text-sm text-slate-700 dark:text-slate-300 mt-0.5">
                            {msg.text}
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                  <form onSubmit={handleSpaceSend} className="flex gap-2">
                    <input
                      type="text"
                      value={spaceDraft}
                      onChange={(e) => setSpaceDraft(e.target.value)}
                      placeholder="Post update to team space..."
                      aria-label="Team space message"
                      className="flex-1 px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
                    />
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" />
                      Send
                    </button>
                  </form>
                </div>
              )}
            </div>
          );
        })()}
      </ModalDialog>
    </div>
  );
}
