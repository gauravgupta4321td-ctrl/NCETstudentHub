import { useState, type FormEvent } from 'react';
import { Check, Plus, Users } from 'lucide-react';
import type { CampusClub } from '../types/hub';
import { ModalDialog } from './ui/Common';

interface ClubsViewProps {
  clubs: CampusClub[];
  onToggleJoin: (clubId: string) => void;
  onCreateClub: (payload: {
    name: string;
    category: CampusClub['category'];
    meetingSchedule: string;
    description: string;
  }) => void;
}

const CLUB_CATEGORIES: Array<CampusClub['category'] | 'All'> = [
  'All',
  'Coding',
  'Robotics',
  'AI/ML',
  'Entrepreneurship',
  'Technical',
  'Cultural',
  'Sports',
];

export function ClubsView({ clubs, onToggleJoin, onCreateClub }: ClubsViewProps) {
  const [filterCat, setFilterCat] = useState<CampusClub['category'] | 'All'>('All');
  const [createOpen, setCreateOpen] = useState(false);
  const [name, setName] = useState('');
  const [category, setCategory] = useState<CampusClub['category']>('Technical');
  const [schedule, setSchedule] = useState('');
  const [description, setDescription] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const visible = clubs.filter((c) => filterCat === 'All' || c.category === filterCat);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (name.trim().length < 3 || description.trim().length < 10) {
      setFormError('Enter a club name and brief description (at least 10 characters).');
      return;
    }
    onCreateClub({
      name: name.trim(),
      category,
      meetingSchedule: schedule.trim() || 'Weekly meetup TBD',
      description: description.trim(),
    });
    setName('');
    setSchedule('');
    setDescription('');
    setFormError(null);
    setCreateOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Join technical guilds, robotics teams, AI research circles, entrepreneurship cells, cultural collectives, and sports groups.
        </p>
        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Start a Club
        </button>
      </div>

      <div className="flex items-center gap-1 overflow-x-auto pb-1 border-b border-slate-200 dark:border-slate-800">
        {CLUB_CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setFilterCat(cat)}
            className={`px-3 py-2 text-xs font-medium whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${
              filterCat === cat
                ? 'border-[#1D4ED8] text-[#1D4ED8] dark:border-[#60A5FA] dark:text-[#93C5FD]'
                : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {visible.map((club) => (
          <article
            key={club.id}
            className="flex flex-col bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl p-6"
          >
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>{club.category}</span>
              <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                <Users className="w-3.5 h-3.5" />
                {club.membersCount}
              </span>
            </div>
            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100 mt-2">
              {club.name}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Lead: {club.leadName} · {club.meetingSchedule}
            </p>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-3 leading-relaxed flex-1">
              {club.description}
            </p>
            <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => onToggleJoin(club.id)}
                className={`w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                  club.joinedByUser
                    ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900'
                    : 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-white'
                }`}
              >
                {club.joinedByUser && <Check className="w-3.5 h-3.5" />}
                {club.joinedByUser ? 'Joined' : 'Join Club'}
              </button>
            </div>
          </article>
        ))}
      </div>

      <ModalDialog
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Start a Student Club"
        maxWidth="md"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {formError && (
            <p role="alert" className="text-xs text-rose-600 dark:text-rose-400">
              {formError}
            </p>
          )}
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Club name"
            aria-label="Club name"
            className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as CampusClub['category'])}
            aria-label="Club category"
            className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
          >
            {CLUB_CATEGORIES.filter((c) => c !== 'All').map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <input
            type="text"
            value={schedule}
            onChange={(e) => setSchedule(e.target.value)}
            placeholder="e.g. Fridays · 4:00 PM · Seminar Hall B"
            aria-label="Meeting schedule"
            className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
          />
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="What will members build, learn, or organize?"
            aria-label="Club description"
            className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setCreateOpen(false)}
              className="px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg cursor-pointer"
            >
              Create Club
            </button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}
