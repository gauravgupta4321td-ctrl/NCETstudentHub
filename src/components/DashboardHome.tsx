import { ArrowRight, BookOpen, Calendar, MessageSquare, Plus, Users } from 'lucide-react';
import type {
  AnnouncementItem,
  AppSection,
  CampusEvent,
  DiscussionPost,
  ProjectItem,
  StudentProfile,
  StudyMaterialItem,
} from '../types/hub';
import { formatShortDate } from '../utils/hubLogic';
import { Avatar, statusColorClass } from './ui/Common';

interface DashboardHomeProps {
  currentUser: StudentProfile;
  discussions: DiscussionPost[];
  projects: ProjectItem[];
  announcements: AnnouncementItem[];
  events: CampusEvent[];
  materials: StudyMaterialItem[];
  students: StudentProfile[];
  onNavigate: (section: AppSection) => void;
  onStartPost: () => void;
  onStartProject: () => void;
  onSelectDiscussion: (id: string) => void;
  onSelectProject: (id: string) => void;
  onMessagePeer: (peerName: string) => void;
}

export function DashboardHome({
  currentUser,
  discussions,
  projects,
  announcements,
  events,
  materials,
  students,
  onNavigate,
  onStartPost,
  onStartProject,
  onSelectDiscussion,
  onSelectProject,
  onMessagePeer,
}: DashboardHomeProps) {
  const activeDiscussions = discussions.filter((d) => d.status !== 'removed');
  const trendingProjects = projects.slice(0, 3);
  const upcomingEvents = events.slice(0, 3);
  const approvedMaterials = materials.filter((m) => m.approvalStatus === 'approved').slice(0, 3);
  const suggestedPeers = students.filter((s) => s.id !== currentUser.id).slice(0, 4);

  return (
    <div className="space-y-8">
      {/* Greeting Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {currentUser.department} · Semester {currentUser.semester} · Section {currentUser.section}
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100 mt-1">
            Welcome back, {currentUser.name.split(' ')[0]}
          </h2>
        </div>
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onStartPost}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            New Discussion
          </button>
          <button
            type="button"
            onClick={onStartProject}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Post Project
          </button>
        </div>
      </div>

      {/* Summary Metric Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-slate-200 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        <div className="p-5 bg-white dark:bg-[#111827]">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Open discussions</p>
          <p className="font-mono text-2xl font-semibold text-slate-900 dark:text-slate-100 mt-1 tabular-nums">
            {activeDiscussions.length}
          </p>
        </div>
        <div className="p-5 bg-white dark:bg-[#111827]">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Projects recruiting</p>
          <p className="font-mono text-2xl font-semibold text-slate-900 dark:text-slate-100 mt-1 tabular-nums">
            {projects.filter((p) => p.status === 'Looking for Team').length}
          </p>
        </div>
        <div className="p-5 bg-white dark:bg-[#111827]">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Approved resources</p>
          <p className="font-mono text-2xl font-semibold text-slate-900 dark:text-slate-100 mt-1 tabular-nums">
            {materials.filter((m) => m.approvalStatus === 'approved').length}
          </p>
        </div>
        <div className="p-5 bg-white dark:bg-[#111827]">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Upcoming events</p>
          <p className="font-mono text-2xl font-semibold text-slate-900 dark:text-slate-100 mt-1 tabular-nums">
            {events.length}
          </p>
        </div>
      </div>

      {/* Main 2-column Dashboard Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Primary Column */}
        <div className="lg:col-span-8 space-y-8">
          {/* Recent Discussions */}
          <section className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
              <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-slate-500" />
                Recent discussions
              </h3>
              <button
                type="button"
                onClick={() => onNavigate('community')}
                className="text-xs font-medium text-[#1D4ED8] dark:text-[#60A5FA] hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                View all
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {activeDiscussions.slice(0, 4).map((post) => (
                <button
                  key={post.id}
                  type="button"
                  onClick={() => onSelectDiscussion(post.id)}
                  className="w-full text-left px-6 py-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer"
                >
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400">
                    <span className="whitespace-nowrap">{post.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="whitespace-nowrap">{post.authorName}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums whitespace-nowrap">{formatShortDate(post.createdAt)}</span>
                  </div>
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 mt-1">
                    {post.title}
                  </p>
                  <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                    <span>{post.likesCount} {post.likesCount === 1 ? 'upvote' : 'upvotes'}</span>
                    <span aria-hidden="true">·</span>
                    <span>{post.comments.length} {post.comments.length === 1 ? 'reply' : 'replies'}</span>
                  </div>
                </button>
              ))}
            </div>
          </section>

          {/* Trending Projects */}
          <section className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
              <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                Trending projects
              </h3>
              <button
                type="button"
                onClick={() => onNavigate('projects')}
                className="text-xs font-medium text-[#1D4ED8] dark:text-[#60A5FA] hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                Explore hub
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {trendingProjects.map((project) => (
                <button
                  key={project.id}
                  type="button"
                  onClick={() => onSelectProject(project.id)}
                  className="w-full text-left px-6 py-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {project.title}
                    </p>
                    <span className={`text-xs font-medium ${statusColorClass(project.status)}`}>
                      {project.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 line-clamp-2">
                    {project.summary}
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span>{project.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{project.members.length} {project.members.length === 1 ? 'member' : 'members'}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{project.progress}% complete</span>
                  </div>
                </button>
              ))}
            </div>
          </section>

          {/* Recommended Study Materials */}
          <section className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
              <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-slate-500" />
                Recommended study materials
              </h3>
              <button
                type="button"
                onClick={() => onNavigate('materials')}
                className="text-xs font-medium text-[#1D4ED8] dark:text-[#60A5FA] hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                Open library
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {approvedMaterials.map((item) => (
                <div key={item.id} className="px-6 py-3.5 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                      {item.title}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                      {item.subjectCode} · Sem {item.semester} · {item.resourceType}
                    </p>
                  </div>
                  <div className="text-right shrink-0 font-mono text-xs text-slate-600 dark:text-slate-300 tabular-nums">
                    <div>{item.ratingAvg.toFixed(1)} / 5</div>
                    <div className="text-slate-400">{item.downloadsCount} dl</div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Right Context Column */}
        <div className="lg:col-span-4 space-y-6">
          {/* Latest Announcements */}
          <section className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800">
              <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
                Latest announcements
              </h3>
            </div>
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {announcements.slice(0, 3).map((ann) => (
                <div key={ann.id} className="px-5 py-4">
                  <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2">
                    <span>{ann.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{formatShortDate(ann.createdAt)}</span>
                  </div>
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 mt-1">
                    {ann.title}
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                    {ann.body}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Upcoming Events */}
          <section className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <Calendar className="w-4 h-4 text-slate-500" />
                Upcoming events
              </h3>
              <button
                type="button"
                onClick={() => onNavigate('events')}
                className="text-xs font-medium text-[#1D4ED8] dark:text-[#60A5FA] hover:underline cursor-pointer"
              >
                All
              </button>
            </div>
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {upcomingEvents.map((evt) => (
                <div key={evt.id} className="px-5 py-3.5">
                  <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                    {evt.title}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
                    {formatShortDate(evt.date)} · {evt.venue}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Suggested Students */}
          <section className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800">
              <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <Users className="w-4 h-4 text-slate-500" />
                Suggested peers
              </h3>
            </div>
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {suggestedPeers.map((peer) => (
                <div key={peer.id} className="px-5 py-3.5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <Avatar name={peer.name} src={peer.avatarUrl} size="sm" />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                        {peer.name}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                        {peer.department.split('&')[0].trim()} · Sem {peer.semester}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onMessagePeer(peer.name)}
                    className="text-xs font-medium text-[#1D4ED8] dark:text-[#60A5FA] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Message
                  </button>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
