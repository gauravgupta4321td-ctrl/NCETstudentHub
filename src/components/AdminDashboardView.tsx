import { useState, type FormEvent } from 'react';
import { Check, Megaphone, Trash2, X } from 'lucide-react';
import type {
  AnnouncementItem,
  ContentReportItem,
  DiscussionPost,
  ProjectItem,
  StudentProfile,
  StudyMaterialItem,
  UserRole,
} from '../types/hub';
import { formatShortDate } from '../utils/hubLogic';
import { statusColorClass } from './ui/Common';

interface AdminDashboardViewProps {
  students: StudentProfile[];
  discussions: DiscussionPost[];
  projects: ProjectItem[];
  materials: StudyMaterialItem[];
  reports: ContentReportItem[];
  announcements: AnnouncementItem[];
  onChangeUserRole: (userId: string, role: UserRole) => void;
  onToggleSuspendUser: (userId: string) => void;
  onSetMaterialApproval: (id: string, status: 'approved' | 'rejected') => void;
  onSetDiscussionStatus: (id: string, status: 'published' | 'removed') => void;
  onResolveReport: (reportId: string, status: 'resolved' | 'dismissed') => void;
  onPublishAnnouncement: (payload: {
    title: string;
    body: string;
    category: AnnouncementItem['category'];
  }) => void;
  onDeleteAnnouncement: (id: string) => void;
}

type AdminTab = 'overview' | 'users' | 'moderation' | 'reports' | 'announcements';

export function AdminDashboardView({
  students,
  discussions,
  projects,
  materials,
  reports,
  announcements,
  onChangeUserRole,
  onToggleSuspendUser,
  onSetMaterialApproval,
  onSetDiscussionStatus,
  onResolveReport,
  onPublishAnnouncement,
  onDeleteAnnouncement,
}: AdminDashboardViewProps) {
  const [tab, setTab] = useState<AdminTab>('overview');
  const [annTitle, setAnnTitle] = useState('');
  const [annBody, setAnnBody] = useState('');
  const [annCat, setAnnCat] = useState<AnnouncementItem['category']>('Community');
  const [annError, setAnnError] = useState<string | null>(null);

  const pendingMaterials = materials.filter((m) => m.approvalStatus === 'pending');
  const openReports = reports.filter((r) => r.status === 'open');

  const handleAnnSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (annTitle.trim().length < 4 || annBody.trim().length < 10) {
      setAnnError('Provide a title (4+ chars) and message (10+ chars).');
      return;
    }
    onPublishAnnouncement({
      title: annTitle.trim(),
      body: annBody.trim(),
      category: annCat,
    });
    setAnnTitle('');
    setAnnBody('');
    setAnnError(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Manage accounts and roles (Super Admin, Moderator, Faculty, Student), review uploads, moderate posts, and publish notices.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 overflow-x-auto border-b border-slate-200 dark:border-slate-800">
        {(
          [
            ['overview', 'Analytics'],
            ['users', 'Accounts & Roles'],
            ['moderation', `Approvals (${pendingMaterials.length})`],
            ['reports', `Reports (${openReports.length})`],
            ['announcements', 'Announcements'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`px-3.5 py-2.5 text-xs font-medium whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${
              tab === id
                ? 'border-[#1D4ED8] text-[#1D4ED8] dark:border-[#60A5FA] dark:text-[#93C5FD]'
                : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-slate-200 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
            <div className="p-5 bg-white dark:bg-[#111827]">
              <p className="text-xs text-slate-500 dark:text-slate-400">Student accounts</p>
              <p className="font-mono text-2xl font-semibold text-slate-900 dark:text-slate-100 mt-1 tabular-nums">
                {students.length}
              </p>
            </div>
            <div className="p-5 bg-white dark:bg-[#111827]">
              <p className="text-xs text-slate-500 dark:text-slate-400">Discussions</p>
              <p className="font-mono text-2xl font-semibold text-slate-900 dark:text-slate-100 mt-1 tabular-nums">
                {discussions.length}
              </p>
            </div>
            <div className="p-5 bg-white dark:bg-[#111827]">
              <p className="text-xs text-slate-500 dark:text-slate-400">Pending materials</p>
              <p className="font-mono text-2xl font-semibold text-amber-700 dark:text-amber-400 mt-1 tabular-nums">
                {pendingMaterials.length}
              </p>
            </div>
            <div className="p-5 bg-white dark:bg-[#111827]">
              <p className="text-xs text-slate-500 dark:text-slate-400">Open reports</p>
              <p className="font-mono text-2xl font-semibold text-rose-700 dark:text-rose-400 mt-1 tabular-nums">
                {openReports.length}
              </p>
            </div>
          </div>

          <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl p-6">
            <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100 mb-4">
              Projects by status
            </h3>
            <div className="space-y-3">
              {(['Idea', 'Looking for Team', 'In Progress', 'Completed'] as const).map((status) => {
                const count = projects.filter((p) => p.status === status).length;
                const pct = projects.length ? Math.round((count / projects.length) * 100) : 0;
                return (
                  <div key={status} className="space-y-1">
                    <div className="flex justify-between text-xs font-mono tabular-nums text-slate-600 dark:text-slate-400">
                      <span>{status}</span>
                      <span>
                        {count} ({pct}%)
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div className="h-full bg-[#1D4ED8] dark:bg-[#3B82F6]" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {tab === 'users' && (
        <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-500 dark:text-slate-400">
                  <th className="py-3.5 px-5">Member</th>
                  <th className="py-3.5 px-4">Department</th>
                  <th className="py-3.5 px-4">Role</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {students.map((member) => (
                  <tr key={member.id}>
                    <td className="py-3.5 px-5">
                      <p className="font-semibold text-slate-900 dark:text-slate-100">{member.name}</p>
                      <p className="text-xs text-slate-500">{member.email}</p>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-600 dark:text-slate-400">
                      {member.department} · Sem {member.semester}
                    </td>
                    <td className="py-3.5 px-4">
                      <select
                        value={member.role}
                        onChange={(e) => onChangeUserRole(member.id, e.target.value as UserRole)}
                        aria-label={`Role for ${member.name}`}
                        className="px-2.5 py-1 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-md text-slate-800 dark:text-slate-200"
                      >
                        <option value="student">Student</option>
                        <option value="faculty">Faculty</option>
                        <option value="moderator">Moderator</option>
                        <option value="super_admin">Super Admin</option>
                      </select>
                    </td>
                    <td className={`py-3.5 px-4 text-xs font-semibold capitalize ${statusColorClass(member.status)}`}>
                      {member.status}
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      <button
                        type="button"
                        onClick={() => onToggleSuspendUser(member.id)}
                        className="text-xs font-medium text-slate-600 dark:text-slate-300 hover:underline cursor-pointer"
                      >
                        {member.status === 'active' ? 'Suspend' : 'Restore'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'moderation' && (
        <div className="space-y-6">
          <section className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Study material approval queue
              </h3>
            </div>
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {materials.map((mat) => (
                <div key={mat.id} className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{mat.title}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {mat.subjectCode} · Sem {mat.semester} · Uploaded by {mat.uploaderName} ·{' '}
                      <span className={`font-semibold capitalize ${statusColorClass(mat.approvalStatus)}`}>
                        {mat.approvalStatus}
                      </span>
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {mat.approvalStatus !== 'approved' && (
                      <button
                        type="button"
                        onClick={() => onSetMaterialApproval(mat.id, 'approved')}
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" />
                        Approve
                      </button>
                    )}
                    {mat.approvalStatus !== 'rejected' && (
                      <button
                        type="button"
                        onClick={() => onSetMaterialApproval(mat.id, 'rejected')}
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                        Reject
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Discussion moderation
              </h3>
            </div>
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {discussions.map((post) => (
                <div key={post.id} className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                      {post.title}
                    </p>
                    <p className="text-xs text-slate-500">
                      {post.authorName} · {post.category} ·{' '}
                      <span className={`font-semibold capitalize ${statusColorClass(post.status)}`}>
                        {post.status}
                      </span>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onSetDiscussionStatus(
                        post.id,
                        post.status === 'removed' ? 'published' : 'removed',
                      )
                    }
                    className="text-xs font-medium text-slate-700 dark:text-slate-300 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {post.status === 'removed' ? 'Restore Post' : 'Remove Post'}
                  </button>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {tab === 'reports' && (
        <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl divide-y divide-slate-100 dark:divide-slate-800">
          {reports.length === 0 ? (
            <p className="p-6 text-sm text-slate-500">No abuse or moderation reports submitted.</p>
          ) : (
            reports.map((rep) => (
              <div key={rep.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {rep.targetType} report by {rep.reporterName} · {formatShortDate(rep.createdAt)} ·{' '}
                    <span className={`font-semibold capitalize ${statusColorClass(rep.status)}`}>
                      {rep.status}
                    </span>
                  </p>
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 mt-1">
                    {rep.targetTitle}
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">{rep.reason}</p>
                </div>
                {rep.status === 'open' && (
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onResolveReport(rep.id, 'resolved')}
                      className="px-3 py-1.5 text-xs font-medium text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg cursor-pointer"
                    >
                      Mark Resolved
                    </button>
                    <button
                      type="button"
                      onClick={() => onResolveReport(rep.id, 'dismissed')}
                      className="px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg cursor-pointer"
                    >
                      Dismiss
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'announcements' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={handleAnnSubmit}
            className="lg:col-span-5 bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4 h-fit"
          >
            <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <Megaphone className="w-4 h-4 text-[#1D4ED8] dark:text-[#60A5FA]" />
              Publish Announcement
            </h3>
            {annError && (
              <p role="alert" className="text-xs text-rose-600 dark:text-rose-400">
                {annError}
              </p>
            )}
            <input
              type="text"
              value={annTitle}
              onChange={(e) => setAnnTitle(e.target.value)}
              placeholder="Announcement title"
              aria-label="Announcement title"
              className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
            />
            <select
              value={annCat}
              onChange={(e) => setAnnCat(e.target.value as AnnouncementItem['category'])}
              aria-label="Announcement category"
              className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
            >
              {(['Academic', 'Event', 'Placement', 'Community'] as const).map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <textarea
              rows={4}
              value={annBody}
              onChange={(e) => setAnnBody(e.target.value)}
              placeholder="Write clear guidance for students..."
              aria-label="Announcement body"
              className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
            />
            <button
              type="submit"
              className="w-full px-4 py-2 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg cursor-pointer"
            >
              Publish Notice
            </button>
          </form>

          <div className="lg:col-span-7 bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl divide-y divide-slate-100 dark:divide-slate-800">
            {announcements.map((ann) => (
              <div key={ann.id} className="p-5 flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs text-slate-500 tabular-nums">
                    {ann.category} · {formatShortDate(ann.createdAt)}
                  </p>
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 mt-1">
                    {ann.title}
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                    {ann.body}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onDeleteAnnouncement(ann.id)}
                  aria-label={`Delete announcement ${ann.title}`}
                  className="p-1.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 cursor-pointer shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
