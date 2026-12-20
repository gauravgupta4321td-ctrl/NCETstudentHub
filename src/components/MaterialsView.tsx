import { useMemo, useState, type FormEvent } from 'react';
import { Download, Search, Star, Upload } from 'lucide-react';
import {
  DEPARTMENTS,
  MATERIAL_TYPES,
  type MaterialType,
  type StudyMaterialItem,
} from '../types/hub';
import {
  filterMaterials,
  formatShortDate,
  sanitizeExternalHref,
  validateMaterialInput,
} from '../utils/hubLogic';
import { EmptyState, ModalDialog } from './ui/Common';

interface MaterialsViewProps {
  materials: StudyMaterialItem[];
  globalSearch: string;
  onUploadMaterial: (payload: {
    title: string;
    subject: string;
    subjectCode: string;
    department: string;
    semester: number;
    resourceType: MaterialType;
    fileName: string;
    fileSize: string;
    externalUrl: string;
    description: string;
  }) => void;
  onDownloadMaterial: (id: string) => void;
  onRateMaterial: (id: string, rating: number, comment: string) => void;
}

export function MaterialsView({
  materials,
  globalSearch,
  onUploadMaterial,
  onDownloadMaterial,
  onRateMaterial,
}: MaterialsViewProps) {
  const [localSearch, setLocalSearch] = useState('');
  const [semester, setSemester] = useState<number | 'All'>('All');
  const [resourceType, setResourceType] = useState<MaterialType | 'All'>('All');
  const [department, setDepartment] = useState('All');

  const [uploadOpen, setUploadOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('');
  const [subjectCode, setSubjectCode] = useState('');
  const [uploadDept, setUploadDept] = useState(DEPARTMENTS[0]);
  const [uploadSem, setUploadSem] = useState(5);
  const [uploadType, setUploadType] = useState<MaterialType>('Notes PDF');
  const [fileName, setFileName] = useState('');
  const [fileSize, setFileSize] = useState('1.4 MB');
  const [externalUrl, setExternalUrl] = useState('');
  const [description, setDescription] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const [reviewTarget, setReviewTarget] = useState<StudyMaterialItem | null>(null);
  const [ratingVal, setRatingVal] = useState(5);
  const [reviewComment, setReviewComment] = useState('');

  const combinedQuery = `${globalSearch} ${localSearch}`.trim();
  const filtered = useMemo(
    () => filterMaterials(materials, combinedQuery, semester, resourceType, department, true),
    [materials, combinedQuery, semester, resourceType, department],
  );

  const handleFileChange = (files: FileList | null) => {
    const file = files?.[0];
    if (!file) return;
    setFileName(file.name);
    const mb = file.size / (1024 * 1024);
    setFileSize(mb >= 1 ? `${mb.toFixed(1)} MB` : `${Math.max(1, Math.round(file.size / 1024))} KB`);
  };

  const handleUploadSubmit = (event: FormEvent) => {
    event.preventDefault();
    const err = validateMaterialInput(title, subject, fileName, externalUrl);
    if (err) {
      setFormError(err);
      return;
    }
    onUploadMaterial({
      title: title.trim(),
      subject: subject.trim(),
      subjectCode: subjectCode.trim().toUpperCase() || 'GEN',
      department: uploadDept,
      semester: uploadSem,
      resourceType: uploadType,
      fileName: fileName.trim(),
      fileSize,
      externalUrl: externalUrl.trim(),
      description: description.trim() || 'Student-contributed academic resource.',
    });
    setTitle('');
    setSubject('');
    setSubjectCode('');
    setFileName('');
    setExternalUrl('');
    setDescription('');
    setFormError(null);
    setUploadOpen(false);
  };

  const handleDownload = (item: StudyMaterialItem) => {
    onDownloadMaterial(item.id);
    const safeUrl = sanitizeExternalHref(item.externalUrl);
    if (safeUrl && !item.isDemo) {
      const a = document.createElement('a');
      a.href = safeUrl;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.click();
      return;
    }
    // Generate a clean offline text study summary card for demo records
    const summary = [
      `NCET Student Hub — Study Resource Record (Demo)`,
      `Title: ${item.title}`,
      `Subject: ${item.subject} (${item.subjectCode})`,
      `Department: ${item.department}`,
      `Semester: ${item.semester}`,
      `Type: ${item.resourceType}`,
      `Uploaded by: ${item.uploaderName}`,
      `Description: ${item.description}`,
    ].join('\n');
    const blob = new Blob([summary], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${item.subjectCode.toLowerCase()}-resource-summary.txt`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const handleRateSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!reviewTarget) return;
    onRateMaterial(reviewTarget.id, ratingVal, reviewComment.trim());
    setReviewComment('');
    setRatingVal(5);
    setReviewTarget(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Semester-wise PDF notes, previous-year question papers, lab manuals, and peer-rated references.
        </p>
        <button
          type="button"
          onClick={() => setUploadOpen(true)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Upload className="w-4 h-4" />
          Upload Material
        </button>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
            placeholder="Search subject or code..."
            aria-label="Search study materials"
            className="w-full pl-9 pr-3 py-2 text-sm bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400"
          />
        </div>
        <select
          value={semester}
          onChange={(e) => setSemester(e.target.value === 'All' ? 'All' : Number(e.target.value))}
          aria-label="Semester filter"
          className="px-3 py-2 text-sm bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100"
        >
          <option value="All">All semesters</option>
          {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
            <option key={s} value={s}>
              Semester {s}
            </option>
          ))}
        </select>
        <select
          value={resourceType}
          onChange={(e) => setResourceType(e.target.value as MaterialType | 'All')}
          aria-label="Resource type filter"
          className="px-3 py-2 text-sm bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100"
        >
          <option value="All">All resource types</option>
          {MATERIAL_TYPES.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
        <select
          value={department}
          onChange={(e) => setDepartment(e.target.value)}
          aria-label="Department filter"
          className="px-3 py-2 text-sm bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100"
        >
          <option value="All">All departments</option>
          {DEPARTMENTS.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>
      </div>

      {/* Resource Table */}
      {filtered.length === 0 ? (
        <EmptyState
          title="No approved resources found"
          description="Try clearing a filter or upload notes for approval in the Admin Dashboard queue."
          actionLabel="Upload Material"
          onAction={() => setUploadOpen(true)}
        />
      ) : (
        <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-500 dark:text-slate-400">
                  <th className="py-3.5 px-5">Resource</th>
                  <th className="py-3.5 px-4 whitespace-nowrap">Semester</th>
                  <th className="py-3.5 px-4 whitespace-nowrap">Type</th>
                  <th className="py-3.5 px-4 text-right whitespace-nowrap">Rating</th>
                  <th className="py-3.5 px-4 text-right whitespace-nowrap">Downloads</th>
                  <th className="py-3.5 px-5 text-right whitespace-nowrap">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                {filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="py-4 px-5 min-w-[260px]">
                      <p className="font-semibold text-slate-900 dark:text-slate-100">{item.title}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        <span className="font-mono">{item.subjectCode}</span> · {item.subject} · {item.fileSize} · {item.uploaderName}
                        {item.isDemo ? ' · Demo' : ''}
                      </p>
                    </td>
                    <td className="py-4 px-4 font-mono text-xs tabular-nums text-slate-700 dark:text-slate-300 whitespace-nowrap">
                      Sem {item.semester}
                    </td>
                    <td className="py-4 px-4 text-xs text-slate-600 dark:text-slate-400 whitespace-nowrap">
                      {item.resourceType}
                    </td>
                    <td className="py-4 px-4 text-right font-mono text-xs tabular-nums text-slate-800 dark:text-slate-200 whitespace-nowrap">
                      {item.ratingAvg.toFixed(1)} ({item.ratingCount})
                    </td>
                    <td className="py-4 px-4 text-right font-mono text-xs tabular-nums text-slate-600 dark:text-slate-400 whitespace-nowrap">
                      {item.downloadsCount}
                    </td>
                    <td className="py-4 px-5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => {
                            setReviewTarget(item);
                            setRatingVal(5);
                            setReviewComment('');
                          }}
                          className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-[#1D4ED8] dark:hover:text-[#60A5FA] cursor-pointer"
                        >
                          <Star className="w-3.5 h-3.5" />
                          Rate
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDownload(item)}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#1D4ED8] dark:text-[#60A5FA] hover:underline cursor-pointer"
                        >
                          <Download className="w-3.5 h-3.5" />
                          Download
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Upload Modal */}
      <ModalDialog
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        title="Upload Study Material"
        subtitle="New uploads enter the moderator approval queue before appearing publicly."
        maxWidth="xl"
      >
        <form onSubmit={handleUploadSubmit} className="space-y-4">
          {formError && (
            <p role="alert" className="text-xs font-medium text-rose-700 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900 rounded-lg px-3 py-2">
              {formError}
            </p>
          )}
          <div>
            <label htmlFor="mat-title" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Title
            </label>
            <input
              id="mat-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Compiler Design Module 2 Solved Numericals"
              className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label htmlFor="mat-subject" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Subject
              </label>
              <input
                id="mat-subject"
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Computer Networks"
                className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
              />
            </div>
            <div>
              <label htmlFor="mat-code" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Subject code
              </label>
              <input
                id="mat-code"
                type="text"
                value={subjectCode}
                onChange={(e) => setSubjectCode(e.target.value)}
                placeholder="BCS502"
                className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="mat-dept" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Department
              </label>
              <select
                id="mat-dept"
                value={uploadDept}
                onChange={(e) => setUploadDept(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
              >
                {DEPARTMENTS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="mat-sem" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Semester
              </label>
              <select
                id="mat-sem"
                value={uploadSem}
                onChange={(e) => setUploadSem(Number(e.target.value))}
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
              <label htmlFor="mat-type" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Resource type
              </label>
              <select
                id="mat-type"
                value={uploadType}
                onChange={(e) => setUploadType(e.target.value as MaterialType)}
                className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
              >
                {MATERIAL_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="mat-file" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Attach PDF / document
              </label>
              <input
                id="mat-file"
                type="file"
                accept=".pdf,.ppt,.pptx,.doc,.docx,.txt"
                onChange={(e) => handleFileChange(e.target.files)}
                className="w-full text-xs text-slate-600 dark:text-slate-400 file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-medium file:bg-slate-100 dark:file:bg-slate-800 file:text-slate-700 dark:file:text-slate-200"
              />
            </div>
            <div>
              <label htmlFor="mat-fname" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Or file name
              </label>
              <input
                id="mat-fname"
                type="text"
                value={fileName}
                onChange={(e) => setFileName(e.target.value)}
                placeholder="BCS502-unit2-notes.pdf"
                className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
              />
            </div>
          </div>
          <div>
            <label htmlFor="mat-url" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              External reference link (optional)
            </label>
            <input
              id="mat-url"
              type="url"
              value={externalUrl}
              onChange={(e) => setExternalUrl(e.target.value)}
              placeholder="https://drive.google.com/..."
              className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
            />
          </div>
          <div>
            <label htmlFor="mat-desc" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Summary
            </label>
            <textarea
              id="mat-desc"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Topics covered, exam cycle, or helpful notes..."
              className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setUploadOpen(false)}
              className="px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg cursor-pointer"
            >
              Submit for Approval
            </button>
          </div>
        </form>
      </ModalDialog>

      {/* Rating Modal */}
      <ModalDialog
        open={Boolean(reviewTarget)}
        onClose={() => setReviewTarget(null)}
        title="Rate Study Material"
        subtitle={reviewTarget?.title}
        maxWidth="md"
      >
        {reviewTarget && (
          <form onSubmit={handleRateSubmit} className="space-y-4">
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRatingVal(star)}
                  aria-label={`Rate ${star} stars`}
                  className={`p-1.5 rounded-lg border cursor-pointer transition-colors ${
                    star <= ratingVal
                      ? 'border-amber-400 text-amber-500 bg-amber-50 dark:bg-amber-950/30'
                      : 'border-slate-200 dark:border-slate-700 text-slate-400'
                  }`}
                >
                  <Star className={`w-4 h-4 ${star <= ratingVal ? 'fill-current' : ''}`} />
                </button>
              ))}
              <span className="text-xs font-mono text-slate-500 ml-2 tabular-nums">
                {ratingVal} / 5
              </span>
            </div>

            <textarea
              rows={3}
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
              placeholder="Optional feedback for classmates..."
              className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
            />

            {reviewTarget.reviews.length > 0 && (
              <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
                <p className="text-xs font-semibold text-slate-500">Recent feedback</p>
                {reviewTarget.reviews.slice(0, 3).map((rev) => (
                  <div key={rev.id} className="text-xs text-slate-600 dark:text-slate-400">
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      {rev.reviewerName}
                    </span>{' '}
                    · {rev.rating}/5 · {formatShortDate(rev.createdAt)}
                    {rev.comment && <p className="mt-0.5">{rev.comment}</p>}
                  </div>
                ))}
              </div>
            )}

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setReviewTarget(null)}
                className="px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg cursor-pointer"
              >
                Save Rating
              </button>
            </div>
          </form>
        )}
      </ModalDialog>
    </div>
  );
}
