import type {
  CareerOpportunity,
  DiscussionCategory,
  DiscussionPost,
  MaterialType,
  ProjectItem,
  ProjectMilestone,
  ProjectStatus,
  StudyMaterialItem,
} from '../types/hub';

export function isSafeHttpUrl(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function sanitizeExternalHref(raw?: string): string | undefined {
  if (!raw) return undefined;
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  return isSafeHttpUrl(trimmed) ? trimmed : undefined;
}

export function filterDiscussions(
  posts: DiscussionPost[],
  queryText: string,
  category: DiscussionCategory | 'All',
  includeRemoved = false,
): DiscussionPost[] {
  const normalized = queryText.trim().toLowerCase();
  return posts.filter((post) => {
    if (!includeRemoved && post.status === 'removed') return false;
    if (category !== 'All' && post.category !== category) return false;
    if (!normalized) return true;
    return (
      post.title.toLowerCase().includes(normalized) ||
      post.body.toLowerCase().includes(normalized) ||
      post.authorName.toLowerCase().includes(normalized) ||
      post.category.toLowerCase().includes(normalized) ||
      post.tags.some((t) => t.toLowerCase().includes(normalized))
    );
  });
}

export function filterProjects(
  projects: ProjectItem[],
  queryText: string,
  status: ProjectStatus | 'All',
  category: string,
): ProjectItem[] {
  const normalized = queryText.trim().toLowerCase();
  return projects.filter((project) => {
    if (status !== 'All' && project.status !== status) return false;
    if (category !== 'All' && project.category !== category) return false;
    if (!normalized) return true;
    return (
      project.title.toLowerCase().includes(normalized) ||
      project.summary.toLowerCase().includes(normalized) ||
      project.objectives.toLowerCase().includes(normalized) ||
      project.techStack.some((tech) => tech.toLowerCase().includes(normalized)) ||
      project.neededRoles.some((role) => role.toLowerCase().includes(normalized))
    );
  });
}

export function filterMaterials(
  materials: StudyMaterialItem[],
  queryText: string,
  semester: number | 'All',
  resourceType: MaterialType | 'All',
  department: string,
  onlyApproved = true,
): StudyMaterialItem[] {
  const normalized = queryText.trim().toLowerCase();
  return materials.filter((item) => {
    if (onlyApproved && item.approvalStatus !== 'approved') return false;
    if (semester !== 'All' && item.semester !== semester) return false;
    if (resourceType !== 'All' && item.resourceType !== resourceType) return false;
    if (department !== 'All' && item.department !== department) return false;
    if (!normalized) return true;
    return (
      item.title.toLowerCase().includes(normalized) ||
      item.subject.toLowerCase().includes(normalized) ||
      item.subjectCode.toLowerCase().includes(normalized) ||
      item.uploaderName.toLowerCase().includes(normalized) ||
      item.fileName.toLowerCase().includes(normalized)
    );
  });
}

export function filterOpportunities(
  opportunities: CareerOpportunity[],
  queryText: string,
  kind: CareerOpportunity['kind'] | 'All',
): CareerOpportunity[] {
  const normalized = queryText.trim().toLowerCase();
  return opportunities.filter((opp) => {
    if (kind !== 'All' && opp.kind !== kind) return false;
    if (!normalized) return true;
    return (
      opp.title.toLowerCase().includes(normalized) ||
      opp.company.toLowerCase().includes(normalized) ||
      opp.location.toLowerCase().includes(normalized) ||
      opp.departmentFocus.toLowerCase().includes(normalized)
    );
  });
}

export function computeUpdatedRating(
  currentAvg: number,
  currentCount: number,
  newRating: number,
): { ratingAvg: number; ratingCount: number } {
  const bounded = Math.max(1, Math.min(5, Math.round(newRating)));
  const nextCount = Math.max(0, currentCount) + 1;
  const total = currentAvg * Math.max(0, currentCount) + bounded;
  const ratingAvg = Number((total / nextCount).toFixed(1));
  return { ratingAvg, ratingCount: nextCount };
}

export function computeMilestoneProgress(milestones: ProjectMilestone[]): number {
  if (milestones.length === 0) return 0;
  const doneCount = milestones.filter((m) => m.done).length;
  return Math.round((doneCount / milestones.length) * 100);
}

export function computeInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'NS';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function formatShortDate(isoOrDate: string): string {
  const d = new Date(isoOrDate);
  if (Number.isNaN(d.getTime())) return isoOrDate;
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function validatePostInput(title: string, body: string): string | null {
  const t = title.trim();
  const b = body.trim();
  if (t.length < 4) return 'Title must be at least 4 characters long.';
  if (t.length > 140) return 'Title must be 140 characters or fewer.';
  if (b.length < 10) return 'Please provide at least 10 characters of detail.';
  if (b.length > 3000) return 'Discussion body must be 3,000 characters or fewer.';
  return null;
}

export function validateProjectInput(
  title: string,
  summary: string,
  objectives: string,
  repoUrl?: string,
): string | null {
  if (title.trim().length < 3) return 'Project title must be at least 3 characters.';
  if (summary.trim().length < 10) return 'Add a short summary of at least 10 characters.';
  if (objectives.trim().length < 10) return 'Outline project objectives (at least 10 characters).';
  if (repoUrl && !isSafeHttpUrl(repoUrl)) return 'Repository URL must start with https:// or http://.';
  return null;
}

export function validateMaterialInput(
  title: string,
  subject: string,
  fileName: string,
  externalUrl?: string,
): string | null {
  if (title.trim().length < 3) return 'Material title must be at least 3 characters.';
  if (subject.trim().length < 2) return 'Please enter the subject name.';
  if (fileName.trim().length < 3) return 'Please attach a file or enter a file name.';
  if (externalUrl && !isSafeHttpUrl(externalUrl)) return 'Reference link must start with https:// or http://.';
  return null;
}

export function parseCsvTags(raw: string, maxItems = 8): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const part of raw.split(',')) {
    const cleaned = part.trim();
    if (!cleaned) continue;
    const key = cleaned.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(cleaned.slice(0, 32));
    if (out.length >= maxItems) break;
  }
  return out;
}
