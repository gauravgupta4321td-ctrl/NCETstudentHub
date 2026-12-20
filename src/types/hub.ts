export type UserRole = 'student' | 'faculty' | 'moderator' | 'super_admin';

export type AppSection =
  | 'home'
  | 'community'
  | 'projects'
  | 'materials'
  | 'messages'
  | 'events'
  | 'clubs'
  | 'career'
  | 'profile'
  | 'admin';

export type ThemeMode = 'light' | 'dark';

export type DiscussionCategory =
  | 'Programming and Coding'
  | 'Civil Engineering'
  | 'Computer Science'
  | 'Electronics'
  | 'Mechanical Engineering'
  | 'Artificial Intelligence'
  | 'General Discussion'
  | 'Career and Placement'
  | 'College Life';

export const DISCUSSION_CATEGORIES: DiscussionCategory[] = [
  'Programming and Coding',
  'Civil Engineering',
  'Computer Science',
  'Electronics',
  'Mechanical Engineering',
  'Artificial Intelligence',
  'General Discussion',
  'Career and Placement',
  'College Life',
];

export type ProjectStatus = 'Idea' | 'Looking for Team' | 'In Progress' | 'Completed';

export const PROJECT_STATUSES: ProjectStatus[] = [
  'Idea',
  'Looking for Team',
  'In Progress',
  'Completed',
];

export type MaterialType =
  | 'Notes PDF'
  | 'Question Paper'
  | 'Lab Manual'
  | 'Assignment'
  | 'Reference Deck';

export const MATERIAL_TYPES: MaterialType[] = [
  'Notes PDF',
  'Question Paper',
  'Lab Manual',
  'Assignment',
  'Reference Deck',
];

export const DEPARTMENTS = [
  'Computer Science & Engineering',
  'AI & Machine Learning',
  'Information Science & Engineering',
  'Electronics & Communication',
  'Mechanical Engineering',
  'Civil Engineering',
  'Data Science',
];

export interface StudentProfile {
  id: string;
  name: string;
  email: string;
  department: string;
  semester: number;
  section: string;
  role: UserRole;
  avatarUrl?: string;
  initials: string;
  bio: string;
  skills: string[];
  interests: string[];
  achievements: string[];
  githubUrl: string;
  linkedinUrl: string;
  portfolioUrl: string;
  isDemo?: boolean;
  status: 'active' | 'suspended';
  joinedAt: string;
}

export interface DiscussionComment {
  id: string;
  authorId: string;
  authorName: string;
  authorDepartment: string;
  body: string;
  createdAt: string;
  likes: number;
}

export interface DiscussionPost {
  id: string;
  authorId: string;
  authorName: string;
  authorDepartment: string;
  authorRole: UserRole;
  title: string;
  body: string;
  category: DiscussionCategory;
  tags: string[];
  likesCount: number;
  likedByUser: boolean;
  bookmarkedByUser: boolean;
  comments: DiscussionComment[];
  status: 'published' | 'flagged' | 'removed';
  createdAt: string;
  isDemo?: boolean;
}

export interface ProjectMilestone {
  id: string;
  title: string;
  done: boolean;
}

export interface TeamRequest {
  id: string;
  applicantId: string;
  applicantName: string;
  applicantDepartment: string;
  roleApplied: string;
  message: string;
  status: 'pending' | 'accepted' | 'rejected';
  createdAt: string;
}

export interface ProjectMessage {
  id: string;
  senderId: string;
  senderName: string;
  text: string;
  createdAt: string;
}

export interface ProjectItem {
  id: string;
  ownerId: string;
  ownerName: string;
  ownerDepartment: string;
  title: string;
  summary: string;
  objectives: string;
  category: string;
  status: ProjectStatus;
  techStack: string[];
  neededRoles: string[];
  members: string[];
  requests: TeamRequest[];
  milestones: ProjectMilestone[];
  spaceMessages: ProjectMessage[];
  progress: number;
  imageUrl?: string;
  repoUrl?: string;
  createdAt: string;
  isDemo?: boolean;
}

export interface MaterialReview {
  id: string;
  reviewerName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface StudyMaterialItem {
  id: string;
  uploaderId: string;
  uploaderName: string;
  title: string;
  subject: string;
  subjectCode: string;
  department: string;
  semester: number;
  resourceType: MaterialType;
  fileName: string;
  fileSize: string;
  externalUrl?: string;
  description: string;
  approvalStatus: 'pending' | 'approved' | 'rejected';
  downloadsCount: number;
  ratingAvg: number;
  ratingCount: number;
  reviews: MaterialReview[];
  createdAt: string;
  isDemo?: boolean;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  text: string;
  attachmentName?: string;
  createdAt: string;
}

export interface ConversationThread {
  id: string;
  kind: 'direct' | 'group';
  title: string;
  subtitle: string;
  participants: string[];
  unreadCount: number;
  messages: ChatMessage[];
  isDemo?: boolean;
}

export interface CampusEvent {
  id: string;
  title: string;
  organizer: string;
  category: 'Hackathon' | 'Workshop' | 'Competition' | 'Seminar' | 'Club Event';
  date: string;
  time: string;
  venue: string;
  description: string;
  registeredCount: number;
  capacity: number;
  registeredByUser: boolean;
  imageUrl?: string;
  isDemo?: boolean;
}

export interface CampusClub {
  id: string;
  name: string;
  category: 'Coding' | 'Robotics' | 'AI/ML' | 'Entrepreneurship' | 'Technical' | 'Cultural' | 'Sports';
  leadName: string;
  meetingSchedule: string;
  description: string;
  membersCount: number;
  joinedByUser: boolean;
  isDemo?: boolean;
}

export interface CareerOpportunity {
  id: string;
  title: string;
  company: string;
  kind: 'Internship' | 'Full-Time' | 'Hackathon' | 'Competition' | 'Resource';
  location: string;
  stipendOrCtc: string;
  deadline: string;
  departmentFocus: string;
  description: string;
  applyUrl: string;
  savedByUser: boolean;
  isDemo?: boolean;
}

export interface AnnouncementItem {
  id: string;
  authorId: string;
  authorName: string;
  title: string;
  body: string;
  category: 'Academic' | 'Event' | 'Placement' | 'Community';
  createdAt: string;
  pinned?: boolean;
  isDemo?: boolean;
}

export interface ContentReportItem {
  id: string;
  reporterId: string;
  reporterName: string;
  targetType: 'discussion' | 'project' | 'material';
  targetId: string;
  targetTitle: string;
  reason: string;
  status: 'open' | 'resolved' | 'dismissed';
  createdAt: string;
  isDemo?: boolean;
}

export interface NotificationItem {
  id: string;
  title: string;
  detail: string;
  timeLabel: string;
  read: boolean;
  targetSection: AppSection;
}
