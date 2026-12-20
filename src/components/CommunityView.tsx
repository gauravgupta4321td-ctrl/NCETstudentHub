import { useMemo, useState, type FormEvent } from 'react';
import { Bookmark, Flag, Heart, MessageSquare, Plus, Search, Send } from 'lucide-react';
import {
  DISCUSSION_CATEGORIES,
  type DiscussionCategory,
  type DiscussionPost,
} from '../types/hub';
import { filterDiscussions, formatShortDate, parseCsvTags, validatePostInput } from '../utils/hubLogic';
import { Avatar, EmptyState, ModalDialog } from './ui/Common';

interface CommunityViewProps {
  posts: DiscussionPost[];
  globalSearch: string;
  createOpen: boolean;
  onSetCreateOpen: (open: boolean) => void;
  selectedPostId: string | null;
  onSelectPostId: (id: string | null) => void;
  onCreatePost: (payload: {
    title: string;
    body: string;
    category: DiscussionCategory;
    tags: string[];
  }) => void;
  onToggleLike: (postId: string) => void;
  onToggleBookmark: (postId: string) => void;
  onAddComment: (postId: string, body: string) => void;
  onReportPost: (postId: string, postTitle: string, reason: string) => void;
}

export function CommunityView({
  posts,
  globalSearch,
  createOpen,
  onSetCreateOpen,
  selectedPostId,
  onSelectPostId,
  onCreatePost,
  onToggleLike,
  onToggleBookmark,
  onAddComment,
  onReportPost,
}: CommunityViewProps) {
  const [category, setCategory] = useState<DiscussionCategory | 'All'>('All');
  const [localSearch, setLocalSearch] = useState('');
  const [onlyBookmarked, setOnlyBookmarked] = useState(false);

  // Create form state
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [postCategory, setPostCategory] = useState<DiscussionCategory>('Computer Science');
  const [tagsRaw, setTagsRaw] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  // Comment & report state
  const [commentText, setCommentText] = useState('');
  const [commentError, setCommentError] = useState<string | null>(null);
  const [reportTarget, setReportTarget] = useState<DiscussionPost | null>(null);
  const [reportReason, setReportReason] = useState('');
  const [reportError, setReportError] = useState<string | null>(null);

  const combinedQuery = `${globalSearch} ${localSearch}`.trim();
  const filtered = useMemo(() => {
    const base = filterDiscussions(posts, combinedQuery, category, false);
    return onlyBookmarked ? base.filter((p) => p.bookmarkedByUser) : base;
  }, [posts, combinedQuery, category, onlyBookmarked]);

  const activePost = useMemo(
    () => posts.find((p) => p.id === selectedPostId) ?? null,
    [posts, selectedPostId],
  );

  const handleCreateSubmit = (event: FormEvent) => {
    event.preventDefault();
    const err = validatePostInput(title, body);
    if (err) {
      setFormError(err);
      return;
    }
    onCreatePost({
      title: title.trim(),
      body: body.trim(),
      category: postCategory,
      tags: parseCsvTags(tagsRaw, 6),
    });
    setTitle('');
    setBody('');
    setTagsRaw('');
    setFormError(null);
    onSetCreateOpen(false);
  };

  const handleCommentSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!activePost) return;
    if (commentText.trim().length < 2) {
      setCommentError('Write a reply before submitting.');
      return;
    }
    onAddComment(activePost.id, commentText.trim());
    setCommentText('');
    setCommentError(null);
  };

  const handleReportSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!reportTarget) return;
    if (reportReason.trim().length < 5) {
      setReportError('Please describe the issue (at least 5 characters).');
      return;
    }
    onReportPost(reportTarget.id, reportTarget.title, reportReason.trim());
    setReportReason('');
    setReportError(null);
    setReportTarget(null);
  };

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Subject-wise Q&amp;A, peer discussions, and knowledge sharing across nine categories.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onSetCreateOpen(true)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          New Discussion
        </button>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
            placeholder="Filter discussions by topic, author, or tag..."
            aria-label="Filter discussions"
            className="w-full pl-9 pr-3 py-2 text-sm bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/30 focus:border-[#1D4ED8]"
          />
        </div>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value as DiscussionCategory | 'All')}
          aria-label="Discussion category"
          className="px-3 py-2 text-sm bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/30"
        >
          <option value="All">All categories (9)</option>
          {DISCUSSION_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={() => setOnlyBookmarked((prev) => !prev)}
          aria-pressed={onlyBookmarked}
          className={`inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
            onlyBookmarked
              ? 'bg-[#1D4ED8]/10 border-[#1D4ED8]/40 text-[#1D4ED8] dark:bg-[#3B82F6]/15 dark:text-[#93C5FD]'
              : 'bg-white dark:bg-[#111827] border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
          }`}
        >
          <Bookmark className="w-4 h-4" />
          Saved
        </button>
      </div>

      {/* Horizontal Category Segmented Strip */}
      <div className="flex items-center gap-1 overflow-x-auto pb-1 border-b border-slate-200 dark:border-slate-800">
        {(['All', ...DISCUSSION_CATEGORIES] as const).map((cat) => {
          const active = category === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3 py-2 text-xs font-medium whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${
                active
                  ? 'border-[#1D4ED8] text-[#1D4ED8] dark:border-[#60A5FA] dark:text-[#93C5FD]'
                  : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Posts List */}
      {filtered.length === 0 ? (
        <EmptyState
          title="No matching discussions"
          description="Try another search term, switch category, or start a new conversation for your classmates."
          actionLabel="Start a Discussion"
          onAction={() => onSetCreateOpen(true)}
        />
      ) : (
        <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl divide-y divide-slate-200 dark:divide-slate-800">
          {filtered.map((post) => (
            <article key={post.id} className="p-6 hover:bg-slate-50/70 dark:hover:bg-slate-800/30 transition-colors">
              <div className="flex items-start gap-3">
                <Avatar name={post.authorName} size="sm" />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      {post.authorName}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{post.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{formatShortDate(post.createdAt)}</span>
                    {post.isDemo && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>Demo</span>
                      </>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectPostId(post.id)}
                    className="mt-1.5 text-left group cursor-pointer"
                  >
                    <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100 group-hover:text-[#1D4ED8] dark:group-hover:text-[#60A5FA] transition-colors">
                      {post.title}
                    </h3>
                  </button>

                  <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-3">
                    {post.body}
                  </p>

                  {post.tags.length > 0 && (
                    <p className="mt-2.5 text-xs font-mono text-slate-500 dark:text-slate-400">
                      {post.tags.join('  ·  ')}
                    </p>
                  )}

                  <div className="mt-4 flex flex-wrap items-center gap-5 text-xs font-medium">
                    <button
                      type="button"
                      onClick={() => onToggleLike(post.id)}
                      aria-label={`Upvote ${post.title}`}
                      className={`inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                        post.likedByUser
                          ? 'text-rose-600 dark:text-rose-400'
                          : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                      }`}
                    >
                      <Heart className={`w-4 h-4 ${post.likedByUser ? 'fill-current' : ''}`} />
                      <span className="font-mono tabular-nums">{post.likesCount}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onSelectPostId(post.id)}
                      className="inline-flex items-center gap-1.5 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 transition-colors cursor-pointer"
                    >
                      <MessageSquare className="w-4 h-4" />
                      <span className="font-mono tabular-nums">{post.comments.length}</span>
                      <span>{post.comments.length === 1 ? 'reply' : 'replies'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onToggleBookmark(post.id)}
                      aria-label={post.bookmarkedByUser ? `Remove bookmark for ${post.title}` : `Bookmark ${post.title}`}
                      className={`inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                        post.bookmarkedByUser
                          ? 'text-[#1D4ED8] dark:text-[#60A5FA]'
                          : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                      }`}
                    >
                      <Bookmark className={`w-4 h-4 ${post.bookmarkedByUser ? 'fill-current' : ''}`} />
                      <span>{post.bookmarkedByUser ? 'Saved' : 'Save'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setReportTarget(post);
                        setReportReason('');
                        setReportError(null);
                      }}
                      className="inline-flex items-center gap-1.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 transition-colors cursor-pointer ml-auto"
                    >
                      <Flag className="w-3.5 h-3.5" />
                      Report
                    </button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Create Post Modal */}
      <ModalDialog
        open={createOpen}
        onClose={() => onSetCreateOpen(false)}
        title="Start a Discussion"
        subtitle="Ask a question, share study tips, or start a subject-wise thread."
        maxWidth="xl"
      >
        <form onSubmit={handleCreateSubmit} className="space-y-4">
          {formError && (
            <p role="alert" className="text-xs font-medium text-rose-700 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900 rounded-lg px-3 py-2">
              {formError}
            </p>
          )}

          <div>
            <label htmlFor="post-title" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Title
            </label>
            <input
              id="post-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Best resources for Semester 5 Computer Networks numericals?"
              className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="post-category" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Category
              </label>
              <select
                id="post-category"
                value={postCategory}
                onChange={(e) => setPostCategory(e.target.value as DiscussionCategory)}
                className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
              >
                {DISCUSSION_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="post-tags" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Tags (comma separated)
              </label>
              <input
                id="post-tags"
                type="text"
                value={tagsRaw}
                onChange={(e) => setTagsRaw(e.target.value)}
                placeholder="DBMS, SQL, Exam Prep"
                className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
              />
            </div>
          </div>

          <div>
            <label htmlFor="post-body" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Details
            </label>
            <textarea
              id="post-body"
              rows={5}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Explain your question, share code snippets or context clearly..."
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
              Publish Discussion
            </button>
          </div>
        </form>
      </ModalDialog>

      {/* Discussion Detail & Replies Modal */}
      <ModalDialog
        open={Boolean(activePost)}
        onClose={() => onSelectPostId(null)}
        title={activePost?.title || 'Discussion'}
        subtitle={
          activePost
            ? `${activePost.authorName} · ${activePost.category} · ${formatShortDate(activePost.createdAt)}`
            : undefined
        }
        maxWidth="2xl"
      >
        {activePost && (
          <div className="space-y-6">
            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line">
              {activePost.body}
            </p>

            <div className="flex items-center gap-5 pt-2 border-t border-slate-200 dark:border-slate-800 text-xs font-medium">
              <button
                type="button"
                onClick={() => onToggleLike(activePost.id)}
                className={`inline-flex items-center gap-1.5 cursor-pointer ${
                  activePost.likedByUser ? 'text-rose-600 dark:text-rose-400' : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                <Heart className={`w-4 h-4 ${activePost.likedByUser ? 'fill-current' : ''}`} />
                <span className="font-mono tabular-nums">{activePost.likesCount} upvotes</span>
              </button>
              <button
                type="button"
                onClick={() => onToggleBookmark(activePost.id)}
                className={`inline-flex items-center gap-1.5 cursor-pointer ${
                  activePost.bookmarkedByUser ? 'text-[#1D4ED8] dark:text-[#60A5FA]' : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                <Bookmark className={`w-4 h-4 ${activePost.bookmarkedByUser ? 'fill-current' : ''}`} />
                <span>{activePost.bookmarkedByUser ? 'Saved' : 'Save'}</span>
              </button>
            </div>

            <div className="space-y-4 pt-2">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Replies ({activePost.comments.length})
              </h3>
              {activePost.comments.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  No replies yet. Be the first to help out.
                </p>
              ) : (
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {activePost.comments.map((cmt) => (
                    <div key={cmt.id} className="py-3 flex gap-3">
                      <Avatar name={cmt.authorName} size="sm" />
                      <div className="min-w-0 flex-1">
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          <span className="font-semibold text-slate-800 dark:text-slate-200">
                            {cmt.authorName}
                          </span>{' '}
                          · {cmt.authorDepartment} · {formatShortDate(cmt.createdAt)}
                        </div>
                        <p className="text-sm text-slate-700 dark:text-slate-300 mt-1">
                          {cmt.body}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <form onSubmit={handleCommentSubmit} className="pt-2 space-y-2">
                {commentError && (
                  <p role="alert" className="text-xs text-rose-600 dark:text-rose-400">
                    {commentError}
                  </p>
                )}
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    placeholder="Write a helpful reply..."
                    aria-label="Reply text"
                    className="flex-1 px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg cursor-pointer shrink-0"
                  >
                    <Send className="w-3.5 h-3.5" />
                    Reply
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </ModalDialog>

      {/* Report Modal */}
      <ModalDialog
        open={Boolean(reportTarget)}
        onClose={() => setReportTarget(null)}
        title="Report Content"
        subtitle={reportTarget?.title}
        maxWidth="md"
      >
        <form onSubmit={handleReportSubmit} className="space-y-4">
          {reportError && (
            <p role="alert" className="text-xs text-rose-600 dark:text-rose-400">
              {reportError}
            </p>
          )}
          <div>
            <label htmlFor="report-reason" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Why should moderators review this post?
            </label>
            <textarea
              id="report-reason"
              rows={3}
              value={reportReason}
              onChange={(e) => setReportReason(e.target.value)}
              placeholder="Spam, inappropriate language, off-topic advertisement..."
              className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setReportTarget(null)}
              className="px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm font-medium text-white bg-rose-600 hover:bg-rose-700 rounded-lg cursor-pointer"
            >
              Submit Report
            </button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}
