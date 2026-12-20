import { useMemo, useState } from 'react';
import { Bookmark, ExternalLink, Search } from 'lucide-react';
import type { CareerOpportunity } from '../types/hub';
import { filterOpportunities, formatShortDate, sanitizeExternalHref } from '../utils/hubLogic';
import { EmptyState } from './ui/Common';

interface CareerViewProps {
  opportunities: CareerOpportunity[];
  globalSearch: string;
  onToggleSave: (id: string) => void;
}

const KINDS: Array<CareerOpportunity['kind'] | 'All'> = [
  'All',
  'Internship',
  'Full-Time',
  'Hackathon',
  'Competition',
  'Resource',
];

export function CareerView({ opportunities, globalSearch, onToggleSave }: CareerViewProps) {
  const [kind, setKind] = useState<CareerOpportunity['kind'] | 'All'>('All');
  const [localSearch, setLocalSearch] = useState('');

  const filtered = useMemo(
    () => filterOpportunities(opportunities, `${globalSearch} ${localSearch}`.trim(), kind),
    [opportunities, globalSearch, localSearch, kind],
  );

  return (
    <div className="space-y-6">
      <p className="text-sm text-slate-600 dark:text-slate-400">
        Curated internships, fresher roles, technical competitions, resume kits, and interview prep pointers (demo listings clearly marked).
      </p>

      <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
            placeholder="Search role, company, location, or branch..."
            aria-label="Search career opportunities"
            className="w-full pl-9 pr-3 py-2 text-sm bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400"
          />
        </div>
        <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg overflow-x-auto">
          {KINDS.map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setKind(k)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                kind === k
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              {k}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No listings match your filter"
          description="Switch opportunity category or clear the search text to view all listings."
          actionLabel="Show All"
          onAction={() => {
            setKind('All');
            setLocalSearch('');
          }}
        />
      ) : (
        <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl divide-y divide-slate-200 dark:divide-slate-800">
          {filtered.map((opp) => {
            const safeUrl = sanitizeExternalHref(opp.applyUrl);
            return (
              <article key={opp.id} className="p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span>{opp.kind}</span>
                    <span aria-hidden="true">·</span>
                    <span>{opp.company}</span>
                    <span aria-hidden="true">·</span>
                    <span>{opp.location}</span>
                    {opp.isDemo && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>Demo</span>
                      </>
                    )}
                  </div>
                  <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100 mt-1.5">
                    {opp.title}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5 max-w-2xl leading-relaxed">
                    {opp.description}
                  </p>
                  <div className="mt-2.5 flex flex-wrap items-center gap-3 text-xs font-mono text-slate-600 dark:text-slate-300 tabular-nums">
                    <span>{opp.stipendOrCtc}</span>
                    <span aria-hidden="true">·</span>
                    <span>Eligible: {opp.departmentFocus}</span>
                    <span aria-hidden="true">·</span>
                    <span>Deadline: {formatShortDate(opp.deadline)}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => onToggleSave(opp.id)}
                    aria-label={opp.savedByUser ? `Unsave ${opp.title}` : `Save ${opp.title}`}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                      opp.savedByUser
                        ? 'border-[#1D4ED8]/40 bg-[#1D4ED8]/10 text-[#1D4ED8] dark:text-[#93C5FD]'
                        : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    <Bookmark className={`w-3.5 h-3.5 ${opp.savedByUser ? 'fill-current' : ''}`} />
                    {opp.savedByUser ? 'Saved' : 'Save'}
                  </button>
                  {safeUrl && (
                    <a
                      href={safeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors whitespace-nowrap"
                    >
                      View Details
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
