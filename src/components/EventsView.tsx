import { useState, type FormEvent } from 'react';
import { Calendar, Check, MapPin, Plus } from 'lucide-react';
import type { AnnouncementItem, CampusEvent } from '../types/hub';
import { formatShortDate } from '../utils/hubLogic';
import { ModalDialog, SafeImage } from './ui/Common';

interface EventsViewProps {
  events: CampusEvent[];
  announcements: AnnouncementItem[];
  onToggleRegister: (eventId: string) => void;
  onCreateEvent: (payload: {
    title: string;
    organizer: string;
    category: CampusEvent['category'];
    date: string;
    time: string;
    venue: string;
    description: string;
    capacity: number;
  }) => void;
}

export function EventsView({
  events,
  announcements,
  onToggleRegister,
  onCreateEvent,
}: EventsViewProps) {
  const [createOpen, setCreateOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [organizer, setOrganizer] = useState('');
  const [category, setCategory] = useState<CampusEvent['category']>('Workshop');
  const [date, setDate] = useState('2027-02-05');
  const [time, setTime] = useState('02:00 PM – 04:30 PM');
  const [venue, setVenue] = useState('');
  const [capacity, setCapacity] = useState(80);
  const [description, setDescription] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const handleCreateSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (title.trim().length < 4 || venue.trim().length < 2) {
      setFormError('Provide an event title and venue.');
      return;
    }
    onCreateEvent({
      title: title.trim(),
      organizer: organizer.trim() || 'Student Community',
      category,
      date,
      time: time.trim() || 'TBD',
      venue: venue.trim(),
      capacity: Math.max(10, Number(capacity) || 50),
      description: description.trim() || 'Student-organized event.',
    });
    setTitle('');
    setOrganizer('');
    setVenue('');
    setDescription('');
    setFormError(null);
    setCreateOpen(false);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Hackathons, technical competitions, workshops, club meetups, and community announcements.
        </p>
        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add Event
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-6">
          {events.map((evt) => (
            <article
              key={evt.id}
              className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden"
            >
              {evt.imageUrl && (
                <div className="h-48 overflow-hidden bg-slate-100 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
                  <SafeImage
                    src={evt.imageUrl}
                    alt={evt.title}
                    className="w-full h-full object-cover"
                    fallbackLabel={evt.category}
                  />
                </div>
              )}
              <div className="p-6">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span>{evt.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{evt.organizer}</span>
                  {evt.isDemo && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>Demo</span>
                    </>
                  )}
                </div>
                <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100 mt-1.5">
                  {evt.title}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
                  {evt.description}
                </p>

                <div className="mt-4 flex flex-wrap items-center gap-5 text-xs text-slate-600 dark:text-slate-400">
                  <span className="inline-flex items-center gap-1.5 tabular-nums">
                    <Calendar className="w-3.5 h-3.5" />
                    {formatShortDate(evt.date)} · {evt.time}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5" />
                    {evt.venue}
                  </span>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-4">
                  <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    {evt.registeredCount} / {evt.capacity} registered
                  </span>
                  <button
                    type="button"
                    onClick={() => onToggleRegister(evt.id)}
                    className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                      evt.registeredByUser
                        ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900'
                        : 'bg-[#1D4ED8] hover:bg-[#1E40AF] text-white'
                    }`}
                  >
                    {evt.registeredByUser && <Check className="w-3.5 h-3.5" />}
                    {evt.registeredByUser ? 'Registered' : 'Register'}
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>

        <aside className="lg:col-span-4">
          <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden sticky top-24">
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800">
              <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
                Announcements
              </h3>
            </div>
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {announcements.map((ann) => (
                <div key={ann.id} className="px-5 py-4">
                  <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    {ann.category} · {formatShortDate(ann.createdAt)}
                  </p>
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 mt-1">
                    {ann.title}
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                    {ann.body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>

      <ModalDialog
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Add Campus Event"
        maxWidth="lg"
      >
        <form onSubmit={handleCreateSubmit} className="space-y-4">
          {formError && (
            <p role="alert" className="text-xs text-rose-600 dark:text-rose-400">
              {formError}
            </p>
          )}
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Event title"
            aria-label="Event title"
            className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              type="text"
              value={organizer}
              onChange={(e) => setOrganizer(e.target.value)}
              placeholder="Organizer / Club"
              aria-label="Organizer"
              className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
            />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as CampusEvent['category'])}
              aria-label="Event category"
              className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
            >
              {(['Hackathon', 'Workshop', 'Competition', 'Seminar', 'Club Event'] as const).map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              aria-label="Event date"
              className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
            />
            <input
              type="text"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              placeholder="02:00 PM – 04:30 PM"
              aria-label="Event time"
              className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <input
              type="text"
              value={venue}
              onChange={(e) => setVenue(e.target.value)}
              placeholder="Venue"
              aria-label="Event venue"
              className="sm:col-span-2 w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
            />
            <input
              type="number"
              min={10}
              max={1000}
              value={capacity}
              onChange={(e) => setCapacity(Number(e.target.value))}
              aria-label="Capacity"
              className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
            />
          </div>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Event description and registration instructions..."
            aria-label="Event description"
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
              Publish Event
            </button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}
