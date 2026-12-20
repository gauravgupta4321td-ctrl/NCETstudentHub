import { useState, type FormEvent } from 'react';
import { Award, Edit3, ExternalLink } from 'lucide-react';
import { DEPARTMENTS, type ProjectItem, type StudentProfile } from '../types/hub';
import { parseCsvTags, sanitizeExternalHref } from '../utils/hubLogic';
import { Avatar, ModalDialog, statusColorClass } from './ui/Common';

interface ProfileViewProps {
  profile: StudentProfile;
  projects: ProjectItem[];
  isFirebaseUser: boolean;
  onUpdateProfile: (patch: Partial<StudentProfile>) => void;
  onSelectProject: (projectId: string) => void;
}

export function ProfileView({
  profile,
  projects,
  isFirebaseUser,
  onUpdateProfile,
  onSelectProject,
}: ProfileViewProps) {
  const [editOpen, setEditOpen] = useState(false);
  const [name, setName] = useState(profile.name);
  const [department, setDepartment] = useState(profile.department);
  const [semester, setSemester] = useState(profile.semester);
  const [section, setSection] = useState(profile.section);
  const [bio, setBio] = useState(profile.bio);
  const [skillsRaw, setSkillsRaw] = useState(profile.skills.join(', '));
  const [interestsRaw, setInterestsRaw] = useState(profile.interests.join(', '));
  const [githubUrl, setGithubUrl] = useState(profile.githubUrl);
  const [linkedinUrl, setLinkedinUrl] = useState(profile.linkedinUrl);
  const [portfolioUrl, setPortfolioUrl] = useState(profile.portfolioUrl);
  const [formError, setFormError] = useState<string | null>(null);

  const openEdit = () => {
    setName(profile.name);
    setDepartment(profile.department);
    setSemester(profile.semester);
    setSection(profile.section);
    setBio(profile.bio);
    setSkillsRaw(profile.skills.join(', '));
    setInterestsRaw(profile.interests.join(', '));
    setGithubUrl(profile.githubUrl);
    setLinkedinUrl(profile.linkedinUrl);
    setPortfolioUrl(profile.portfolioUrl);
    setFormError(null);
    setEditOpen(true);
  };

  const handleSave = (event: FormEvent) => {
    event.preventDefault();
    if (name.trim().length < 2) {
      setFormError('Display name must be at least 2 characters.');
      return;
    }
    onUpdateProfile({
      name: name.trim(),
      department,
      semester,
      section: section.trim() || 'A',
      bio: bio.trim(),
      skills: parseCsvTags(skillsRaw, 15),
      interests: parseCsvTags(interestsRaw, 10),
      githubUrl: sanitizeExternalHref(githubUrl) ?? '',
      linkedinUrl: sanitizeExternalHref(linkedinUrl) ?? '',
      portfolioUrl: sanitizeExternalHref(portfolioUrl) ?? '',
    });
    setEditOpen(false);
  };

  const participated = projects.filter(
    (p) => p.ownerId === profile.id || p.members.includes(profile.name),
  );

  const safeGithub = sanitizeExternalHref(profile.githubUrl);
  const safeLinkedin = sanitizeExternalHref(profile.linkedinUrl);
  const safePortfolio = sanitizeExternalHref(profile.portfolioUrl);

  return (
    <div className="space-y-6">
      {/* Header Card */}
      <section className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6">
          <div className="flex flex-col sm:flex-row sm:items-center gap-5">
            <Avatar name={profile.name} src={profile.avatarUrl} size="xl" />
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {profile.role.replace('_', ' ')} · {isFirebaseUser ? 'Verified account' : 'Demo student profile'}
              </p>
              <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-slate-100 mt-1">
                {profile.name}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                {profile.department} · Semester {profile.semester} · Section {profile.section}
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-4 text-xs font-medium text-[#1D4ED8] dark:text-[#60A5FA]">
                {safeGithub && (
                  <a href={safeGithub} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 hover:underline">
                    GitHub <ExternalLink className="w-3 h-3" />
                  </a>
                )}
                {safeLinkedin && (
                  <a href={safeLinkedin} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 hover:underline">
                    LinkedIn <ExternalLink className="w-3 h-3" />
                  </a>
                )}
                {safePortfolio && (
                  <a href={safePortfolio} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 hover:underline">
                    Portfolio <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={openEdit}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Edit3 className="w-4 h-4" />
            Edit Profile
          </button>
        </div>

        <p className="mt-6 text-sm text-slate-700 dark:text-slate-300 leading-relaxed max-w-3xl">
          {profile.bio || 'Add a short bio to let peers know what you are learning and building.'}
        </p>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 space-y-6">
          <section className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl p-6">
            <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100 mb-3">
              Skills &amp; Technical Knowledge
            </h3>
            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              {profile.skills.length > 0 ? profile.skills.join('  ·  ') : 'No skills added yet.'}
            </p>
            <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100 mt-6 mb-3">
              Interests
            </h3>
            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              {profile.interests.length > 0 ? profile.interests.join('  ·  ') : 'No interests added yet.'}
            </p>
          </section>

          <section className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl p-6">
            <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100 mb-3 flex items-center gap-2">
              <Award className="w-4 h-4 text-slate-500" />
              Achievements &amp; Certificates
            </h3>
            {profile.achievements.length === 0 ? (
              <p className="text-xs text-slate-500">No achievements listed yet.</p>
            ) : (
              <ul className="space-y-2.5 text-sm text-slate-700 dark:text-slate-300">
                {profile.achievements.map((item) => (
                  <li key={item} className="leading-relaxed">
                    {item}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <div className="lg:col-span-7">
          <section className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800">
              <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
                Projects participated in ({participated.length})
              </h3>
            </div>
            {participated.length === 0 ? (
              <p className="p-6 text-sm text-slate-500 dark:text-slate-400">
                Join or publish a project in the Collaboration Hub to showcase it on your profile.
              </p>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {participated.map((project) => (
                  <button
                    key={project.id}
                    type="button"
                    onClick={() => onSelectProject(project.id)}
                    className="w-full text-left px-6 py-4 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {project.title}
                      </span>
                      <span className={`text-xs font-medium ${statusColorClass(project.status)}`}>
                        {project.status}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                      {project.summary}
                    </p>
                  </button>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>

      <ModalDialog
        open={editOpen}
        onClose={() => setEditOpen(false)}
        title="Edit Student Profile"
        maxWidth="xl"
      >
        <form onSubmit={handleSave} className="space-y-4">
          {formError && (
            <p role="alert" className="text-xs text-rose-600 dark:text-rose-400">
              {formError}
            </p>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="prof-name" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Full name
              </label>
              <input
                id="prof-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
              />
            </div>
            <div>
              <label htmlFor="prof-dept" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Department
              </label>
              <select
                id="prof-dept"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
              >
                {DEPARTMENTS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="prof-sem" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Semester
              </label>
              <select
                id="prof-sem"
                value={semester}
                onChange={(e) => setSemester(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
              >
                {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                  <option key={s} value={s}>
                    Semester {s}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="prof-sec" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Section
              </label>
              <input
                id="prof-sec"
                type="text"
                maxLength={8}
                value={section}
                onChange={(e) => setSection(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
              />
            </div>
          </div>

          <div>
            <label htmlFor="prof-bio" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Bio
            </label>
            <textarea
              id="prof-bio"
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="prof-skills" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Skills (comma separated)
              </label>
              <input
                id="prof-skills"
                type="text"
                value={skillsRaw}
                onChange={(e) => setSkillsRaw(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
              />
            </div>
            <div>
              <label htmlFor="prof-interests" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Interests (comma separated)
              </label>
              <input
                id="prof-interests"
                type="text"
                value={interestsRaw}
                onChange={(e) => setInterestsRaw(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <input
              type="url"
              value={githubUrl}
              onChange={(e) => setGithubUrl(e.target.value)}
              placeholder="GitHub URL"
              aria-label="GitHub URL"
              className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
            />
            <input
              type="url"
              value={linkedinUrl}
              onChange={(e) => setLinkedinUrl(e.target.value)}
              placeholder="LinkedIn URL"
              aria-label="LinkedIn URL"
              className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
            />
            <input
              type="url"
              value={portfolioUrl}
              onChange={(e) => setPortfolioUrl(e.target.value)}
              placeholder="Portfolio URL"
              aria-label="Portfolio URL"
              className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setEditOpen(false)}
              className="px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg cursor-pointer"
            >
              Save Profile
            </button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}
