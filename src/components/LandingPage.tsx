import { ArrowRight, BookOpen, Calendar, Code2, MessageSquare, Moon, Sun, Users } from 'lucide-react';
import { ASSET_IMAGES } from '../data/seedData';
import type { AppSection, ThemeMode } from '../types/hub';
import { SafeImage } from './ui/Common';

interface LandingPageProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  onOpenAuth: () => void;
  onEnterWorkspace: (section?: AppSection) => void;
  authBusy: boolean;
  stats: {
    discussions: number;
    projects: number;
    materials: number;
    clubs: number;
  };
}

export function LandingPage({
  theme,
  onToggleTheme,
  onOpenAuth,
  onEnterWorkspace,
  authBusy,
  stats,
}: LandingPageProps) {
  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#0B1120] text-[#0F172A] dark:text-[#F1F5F9] flex flex-col">
      {/* Top Bar Contract: exactly 3 zones (Wordmark — 4 nav links — 1 primary CTA) */}
      <header className="sticky top-0 z-30 bg-[#F8FAFC]/95 dark:bg-[#0B1120]/95 backdrop-blur border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3 sm:gap-8">
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="flex items-center gap-2.5 sm:gap-3 font-display text-base sm:text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span className="inline-flex items-center justify-center rounded-md dark:bg-white dark:px-1.5 dark:py-0.5 shrink-0">
              <img
                src={ASSET_IMAGES.collegeLogo}
                alt="Nagarjuna College of Engineering and Technology logo"
                className="h-8 sm:h-10 w-auto object-contain"
              />
            </span>
            <span className="hidden sm:inline-block h-6 w-px bg-slate-200 dark:bg-slate-700" aria-hidden="true" />
            <span>NCET Student Hub</span>
          </button>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600 dark:text-slate-300" aria-label="Primary">
            <a href="#community" className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0">
              Community
            </a>
            <a href="#projects" className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0">
              Projects
            </a>
            <a href="#library" className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0">
              Materials
            </a>
            <a href="#campus" className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0">
              Events
            </a>
          </nav>

          <button
            type="button"
            onClick={onOpenAuth}
            disabled={authBusy}
            className="px-4 py-2 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
          >
            {authBusy ? 'Signing in...' : 'Sign In'}
          </button>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Split */}
        <section className="max-w-6xl mx-auto px-6 py-12 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-xs font-medium text-[#1D4ED8] dark:text-[#60A5FA] mb-3">
                Independent Student Community · Devanahalli Campus
              </p>
              <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight leading-[1.08] text-slate-900 dark:text-slate-100 headline-balance">
                Build projects, share notes, and learn together across NCET.
              </h1>
              <p className="mt-5 text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
                A focused digital workspace for Nagarjuna College of Engineering and Technology students to discuss coursework, recruit project teammates, exchange verified study PDFs, and track campus events and internships.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onEnterWorkspace('home')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                >
                  Open Student Hub
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={onOpenAuth}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                >
                  Sign In with Google
                </button>
                <button
                  type="button"
                  onClick={onToggleTheme}
                  aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
                  className="p-2.5 text-slate-600 dark:text-slate-300 bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                >
                  {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                </button>
              </div>
              <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">
                Includes clearly labeled demo records so you can explore every workflow right away.
              </p>
            </div>

            <div className="lg:col-span-6">
              <div className="relative h-full min-h-[300px] lg:min-h-[420px] rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-200 dark:bg-slate-900">
                <SafeImage
                  src={ASSET_IMAGES.heroCampus}
                  alt="Nagarjuna College of Engineering and Technology campus entrance gate and clock tower"
                  className="w-full h-full object-cover object-center"
                  fallbackLabel="NCET Campus Entrance Gate"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/90 via-slate-950/50 to-transparent p-6 pt-16">
                  <p className="text-sm font-medium text-white">
                    Cross-department collaboration across CSE, AI/ML, ECE, and Civil.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* 4-column stat strip directly below hero split */}
          <div className="mt-10 grid grid-cols-2 lg:grid-cols-4 gap-px bg-slate-200 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
            <div className="p-5 bg-white dark:bg-[#111827]">
              <p className="font-mono text-2xl font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                {stats.discussions}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Active community threads (demo)
              </p>
            </div>
            <div className="p-5 bg-white dark:bg-[#111827]">
              <p className="font-mono text-2xl font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                {stats.projects}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Student project teams (demo)
              </p>
            </div>
            <div className="p-5 bg-white dark:bg-[#111827]">
              <p className="font-mono text-2xl font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                {stats.materials}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Curated study resources (demo)
              </p>
            </div>
            <div className="p-5 bg-white dark:bg-[#111827]">
              <p className="font-mono text-2xl font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                {stats.clubs}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Clubs &amp; technical circles (demo)
              </p>
            </div>
          </div>
        </section>

        {/* Core Pillars */}
        <section id="community" className="max-w-6xl mx-auto px-6 py-12 border-t border-slate-200 dark:border-slate-800">
          <div className="max-w-2xl mb-10">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100 headline-balance">
              Everything students need in one structured workspace
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 mt-2">
              Designed for focused engineering collaboration rather than scattered chat groups.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <button
              type="button"
              onClick={() => onEnterWorkspace('community')}
              className="text-left p-6 bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 rounded-xl transition-colors cursor-pointer"
            >
              <MessageSquare className="w-5 h-5 text-[#1D4ED8] dark:text-[#60A5FA] mb-4" />
              <h3 className="font-display font-semibold text-slate-900 dark:text-slate-100">
                01. Community Forum
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
                Nine dedicated categories spanning programming, core branches, AI, careers, and campus life with threaded replies and moderation.
              </p>
            </button>

            <button
              id="projects"
              type="button"
              onClick={() => onEnterWorkspace('projects')}
              className="text-left p-6 bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 rounded-xl transition-colors cursor-pointer"
            >
              <Code2 className="w-5 h-5 text-[#1D4ED8] dark:text-[#60A5FA] mb-4" />
              <h3 className="font-display font-semibold text-slate-900 dark:text-slate-100">
                02. Project Collaboration
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
                Pitch ideas, set hiring roles, review join requests, track milestones, and collaborate inside private team chat spaces.
              </p>
            </button>

            <button
              id="library"
              type="button"
              onClick={() => onEnterWorkspace('materials')}
              className="text-left p-6 bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 rounded-xl transition-colors cursor-pointer"
            >
              <BookOpen className="w-5 h-5 text-[#1D4ED8] dark:text-[#60A5FA] mb-4" />
              <h3 className="font-display font-semibold text-slate-900 dark:text-slate-100">
                03. Study Material Library
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
                Semester-indexed PDF notes, previous-year question papers, lab manuals, peer ratings, and moderator approval queues.
              </p>
            </button>

            <button
              id="campus"
              type="button"
              onClick={() => onEnterWorkspace('events')}
              className="text-left p-6 bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 rounded-xl transition-colors cursor-pointer"
            >
              <Calendar className="w-5 h-5 text-[#1D4ED8] dark:text-[#60A5FA] mb-4" />
              <h3 className="font-display font-semibold text-slate-900 dark:text-slate-100">
                04. Events, Clubs &amp; Careers
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
                Hackathons, workshops, student clubs, internship listings, and resume preparation kits organized in one calm feed.
              </p>
            </button>
          </div>
        </section>

        {/* Feature Spotlight Split */}
        <section className="max-w-6xl mx-auto px-6 py-12 border-t border-slate-200 dark:border-slate-800">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            <div className="lg:col-span-6 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900">
              <SafeImage
                src={ASSET_IMAGES.roboticsLab}
                alt="Students collaborating on an autonomous rover prototype in an engineering lab"
                className="w-full h-full min-h-[260px] object-cover"
                fallbackLabel="Robotics Collaboration Lab"
              />
            </div>
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">
                Project Collaboration Hub
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100 headline-balance">
                Move ideas from whiteboard sketches to working team demos
              </h2>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 mt-3 leading-relaxed">
                Every project page brings together objectives, required engineering roles, progress milestones, incoming team requests, and a private team thread so cross-branch teams stay aligned through internal reviews and hackathons.
              </p>
              <div className="mt-6 flex items-center gap-6 text-sm text-slate-600 dark:text-slate-300">
                <span className="inline-flex items-center gap-2">
                  <Users className="w-4 h-4 text-[#1D4ED8] dark:text-[#60A5FA]" />
                  Team request approvals
                </span>
                <button
                  type="button"
                  onClick={() => onEnterWorkspace('projects')}
                  className="font-semibold text-[#1D4ED8] dark:text-[#60A5FA] hover:underline cursor-pointer"
                >
                  Browse active projects
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A]/60">
        <div className="max-w-6xl mx-auto px-6 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <div>
            <p className="font-medium text-slate-700 dark:text-slate-200">
              NCET Student Hub · Independent Student Community
            </p>
            <p className="mt-1">
              Not officially affiliated with or endorsed by Nagarjuna College of Engineering and Technology.
            </p>
          </div>
          <div className="flex items-center gap-5">
            <button type="button" onClick={() => onEnterWorkspace('community')} className="hover:text-slate-900 dark:hover:text-slate-200 cursor-pointer">
              Community
            </button>
            <button type="button" onClick={() => onEnterWorkspace('materials')} className="hover:text-slate-900 dark:hover:text-slate-200 cursor-pointer">
              Materials
            </button>
            <button type="button" onClick={() => onEnterWorkspace('admin')} className="hover:text-slate-900 dark:hover:text-slate-200 cursor-pointer">
              Moderation
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
