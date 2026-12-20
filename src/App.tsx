/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { onAuthStateChanged, type User as FirebaseUser } from 'firebase/auth';
import {
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import {
  DEMO_CURRENT_USER,
  SEED_ANNOUNCEMENTS,
  SEED_CLUBS,
  SEED_CONVERSATIONS,
  SEED_DISCUSSIONS,
  SEED_EVENTS,
  SEED_MATERIALS,
  SEED_NOTIFICATIONS,
  SEED_OPPORTUNITIES,
  SEED_PROJECTS,
  SEED_REPORTS,
  SEED_STUDENTS,
} from './data/seedData';
import type {
  AnnouncementItem,
  AppSection,
  CampusClub,
  CampusEvent,
  CareerOpportunity,
  ContentReportItem,
  ConversationThread,
  DiscussionCategory,
  DiscussionPost,
  MaterialType,
  NotificationItem,
  ProjectItem,
  ProjectStatus,
  StudentProfile,
  StudyMaterialItem,
  ThemeMode,
  UserRole,
} from './types/hub';
import { computeInitials, computeMilestoneProgress, computeUpdatedRating } from './utils/hubLogic';
import { auth, db, handleFirestoreError, logOut, OperationType, signInWithGoogle } from './lib/firebase';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LandingPage } from './components/LandingPage';
import { AppShell } from './components/AppShell';
import { DashboardHome } from './components/DashboardHome';
import { CommunityView } from './components/CommunityView';
import { ProjectsView } from './components/ProjectsView';
import { MaterialsView } from './components/MaterialsView';
import { MessagesView } from './components/MessagesView';
import { EventsView } from './components/EventsView';
import { ClubsView } from './components/ClubsView';
import { CareerView } from './components/CareerView';
import { ProfileView } from './components/ProfileView';
import { AdminDashboardView } from './components/AdminDashboardView';
import { AuthModal } from './components/AuthModal';

const STORAGE_THEME_KEY = 'ncet_hub_theme';
const STORAGE_STATE_KEY = 'ncet_hub_workspace_v1';

interface PersistedWorkspace {
  currentUser: StudentProfile;
  students: StudentProfile[];
  discussions: DiscussionPost[];
  projects: ProjectItem[];
  materials: StudyMaterialItem[];
  conversations: ConversationThread[];
  events: CampusEvent[];
  clubs: CampusClub[];
  opportunities: CareerOpportunity[];
  announcements: AnnouncementItem[];
  reports: ContentReportItem[];
  notifications: NotificationItem[];
}

function loadInitialWorkspace(): PersistedWorkspace {
  try {
    const raw = localStorage.getItem(STORAGE_STATE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedWorkspace>;
      if (parsed.discussions && parsed.projects && parsed.materials) {
        return {
          currentUser: parsed.currentUser ?? DEMO_CURRENT_USER,
          students: parsed.students ?? SEED_STUDENTS,
          discussions: parsed.discussions,
          projects: parsed.projects,
          materials: parsed.materials,
          conversations: parsed.conversations ?? SEED_CONVERSATIONS,
          events: parsed.events ?? SEED_EVENTS,
          clubs: parsed.clubs ?? SEED_CLUBS,
          opportunities: parsed.opportunities ?? SEED_OPPORTUNITIES,
          announcements: parsed.announcements ?? SEED_ANNOUNCEMENTS,
          reports: parsed.reports ?? SEED_REPORTS,
          notifications: parsed.notifications ?? SEED_NOTIFICATIONS,
        };
      }
    }
  } catch {
    // ignore invalid localStorage cache
  }
  return {
    currentUser: DEMO_CURRENT_USER,
    students: SEED_STUDENTS,
    discussions: SEED_DISCUSSIONS,
    projects: SEED_PROJECTS,
    materials: SEED_MATERIALS,
    conversations: SEED_CONVERSATIONS,
    events: SEED_EVENTS,
    clubs: SEED_CLUBS,
    opportunities: SEED_OPPORTUNITIES,
    announcements: SEED_ANNOUNCEMENTS,
    reports: SEED_REPORTS,
    notifications: SEED_NOTIFICATIONS,
  };
}

function getInitialTheme(): ThemeMode {
  try {
    const stored = localStorage.getItem(STORAGE_THEME_KEY);
    if (stored === 'dark' || stored === 'light') return stored;
  } catch {
    // ignore
  }
  return 'light';
}

function hasAutostartParam(): boolean {
  try {
    return new URLSearchParams(window.location.search).get('autostart') === '1';
  } catch {
    return false;
  }
}

export default function App() {
  const initial = loadInitialWorkspace();
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);
  const [inWorkspace, setInWorkspace] = useState<boolean>(hasAutostartParam);
  const [section, setSection] = useState<AppSection>('home');
  const [globalSearch, setGlobalSearch] = useState('');

  // Auth
  const [fbUser, setFbUser] = useState<FirebaseUser | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Domain state
  const [currentUser, setCurrentUser] = useState<StudentProfile>(initial.currentUser);
  const [students, setStudents] = useState<StudentProfile[]>(initial.students);
  const [discussions, setDiscussions] = useState<DiscussionPost[]>(initial.discussions);
  const [projects, setProjects] = useState<ProjectItem[]>(initial.projects);
  const [materials, setMaterials] = useState<StudyMaterialItem[]>(initial.materials);
  const [conversations, setConversations] = useState<ConversationThread[]>(initial.conversations);
  const [events, setEvents] = useState<CampusEvent[]>(initial.events);
  const [clubs, setClubs] = useState<CampusClub[]>(initial.clubs);
  const [opportunities, setOpportunities] = useState<CareerOpportunity[]>(initial.opportunities);
  const [announcements, setAnnouncements] = useState<AnnouncementItem[]>(initial.announcements);
  const [reports, setReports] = useState<ContentReportItem[]>(initial.reports);
  const [notifications, setNotifications] = useState<NotificationItem[]>(initial.notifications);

  // Modal & selection triggers across views
  const [createPostOpen, setCreatePostOpen] = useState(false);
  const [selectedPostId, setSelectedPostId] = useState<string | null>(null);
  const [createProjectOpen, setCreateProjectOpen] = useState(false);
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(
    initial.conversations[0]?.id ?? null,
  );
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Sync Tailwind v4 dark class on <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try {
      localStorage.setItem(STORAGE_THEME_KEY, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  // Persist workspace mutations to localStorage for seamless preview reload persistence
  useEffect(() => {
    try {
      const payload: PersistedWorkspace = {
        currentUser,
        students,
        discussions,
        projects,
        materials,
        conversations,
        events,
        clubs,
        opportunities,
        announcements,
        reports,
        notifications,
      };
      localStorage.setItem(STORAGE_STATE_KEY, JSON.stringify(payload));
    } catch {
      // ignore storage quota errors
    }
  }, [
    currentUser,
    students,
    discussions,
    projects,
    materials,
    conversations,
    events,
    clubs,
    opportunities,
    announcements,
    reports,
    notifications,
  ]);

  // Toast auto-clear
  useEffect(() => {
    if (!toastMessage) return;
    const t = window.setTimeout(() => setToastMessage(null), 3200);
    return () => window.clearTimeout(t);
  }, [toastMessage]);

  // Subscribe to Firebase Auth
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFbUser(user);
      if (!user) return;
      const fallbackName = user.displayName || user.email?.split('@')[0] || 'NCET Student';
      let nextProfile: StudentProfile = {
        ...DEMO_CURRENT_USER,
        id: user.uid,
        name: fallbackName,
        email: user.email || '',
        avatarUrl: user.photoURL || undefined,
        initials: computeInitials(fallbackName),
        role: 'student',
        isDemo: false,
      };

      // Hydrate or bootstrap Firestore user records when verified
      if (user.emailVerified && user.email) {
        const userRef = doc(db, 'users', user.uid);
        try {
          const snap = await getDoc(userRef);
          if (snap.exists()) {
            const data = snap.data();
            nextProfile = {
              ...nextProfile,
              name: typeof data.displayName === 'string' ? data.displayName : fallbackName,
              department: typeof data.department === 'string' ? data.department : nextProfile.department,
              semester: typeof data.semester === 'number' ? data.semester : nextProfile.semester,
              section: typeof data.section === 'string' ? data.section : nextProfile.section,
              role: (data.role as UserRole) || 'student',
            };
          } else {
            await setDoc(userRef, {
              uid: user.uid,
              email: user.email,
              displayName: fallbackName.slice(0, 80),
              role: 'student',
              department: nextProfile.department,
              semester: nextProfile.semester,
              section: nextProfile.section,
              updatedAt: serverTimestamp(),
            });
            await setDoc(doc(db, 'publicProfiles', user.uid), {
              uid: user.uid,
              displayName: fallbackName.slice(0, 80),
              department: nextProfile.department,
              semester: nextProfile.semester,
              section: nextProfile.section,
              bio: nextProfile.bio,
              skills: nextProfile.skills,
              interests: nextProfile.interests,
              githubUrl: '',
              linkedinUrl: '',
              portfolioUrl: '',
              updatedAt: serverTimestamp(),
            });
          }
        } catch (error) {
          console.error('Could not sync Firebase profile:', error);
        }
      }

      setCurrentUser(nextProfile);
      setStudents((prev) =>
        prev.some((s) => s.id === nextProfile.id)
          ? prev.map((s) => (s.id === nextProfile.id ? nextProfile : s))
          : [nextProfile, ...prev],
      );
      setInWorkspace(true);
      setAuthModalOpen(false);
    });
    return unsubscribe;
  }, []);

  const showToast = (msg: string) => setToastMessage(msg);

  const handleGoogleSignIn = async () => {
    setAuthBusy(true);
    setAuthError(null);
    try {
      await signInWithGoogle();
      showToast('Signed in with Google.');
    } catch (error) {
      setAuthError(
        error instanceof Error
          ? error.message.replace('Firebase: ', '')
          : 'Could not complete Google Sign-In.',
      );
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await logOut();
      setCurrentUser(DEMO_CURRENT_USER);
      showToast('Signed out. Returned to demo workspace.');
    } catch (error) {
      console.error('Sign out error:', error);
    }
  };

  const pushNotification = (title: string, detail: string, targetSection: AppSection) => {
    setNotifications((prev) => [
      {
        id: `notif-${Date.now()}`,
        title,
        detail,
        timeLabel: 'Just now',
        read: false,
        targetSection,
      },
      ...prev,
    ]);
  };

  // --- Community handlers ---
  const handleCreatePost = async (payload: {
    title: string;
    body: string;
    category: DiscussionCategory;
    tags: string[];
  }) => {
    const id = `disc-${Date.now()}`;
    const newPost: DiscussionPost = {
      id,
      authorId: currentUser.id,
      authorName: currentUser.name,
      authorDepartment: currentUser.department,
      authorRole: currentUser.role,
      title: payload.title,
      body: payload.body,
      category: payload.category,
      tags: payload.tags,
      likesCount: 0,
      likedByUser: false,
      bookmarkedByUser: false,
      comments: [],
      status: 'published',
      createdAt: new Date().toISOString(),
      isDemo: !fbUser,
    };
    setDiscussions((prev) => [newPost, ...prev]);
    setSection('community');
    showToast('Discussion published.');

    if (fbUser && fbUser.emailVerified) {
      try {
        await setDoc(doc(db, 'discussions', id), {
          authorId: fbUser.uid,
          authorName: currentUser.name.slice(0, 80),
          authorDepartment: currentUser.department,
          title: payload.title,
          body: payload.body,
          category: payload.category,
          tags: payload.tags.slice(0, 8),
          likesCount: 0,
          commentsCount: 0,
          status: 'published',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `discussions/${id}`);
      }
    }
  };

  const handleTogglePostLike = (postId: string) => {
    setDiscussions((prev) =>
      prev.map((post) =>
        post.id === postId
          ? {
              ...post,
              likedByUser: !post.likedByUser,
              likesCount: post.likedByUser ? Math.max(0, post.likesCount - 1) : post.likesCount + 1,
            }
          : post,
      ),
    );
  };

  const handleTogglePostBookmark = (postId: string) => {
    setDiscussions((prev) =>
      prev.map((post) =>
        post.id === postId ? { ...post, bookmarkedByUser: !post.bookmarkedByUser } : post,
      ),
    );
  };

  const handleAddComment = (postId: string, body: string) => {
    setDiscussions((prev) =>
      prev.map((post) =>
        post.id === postId
          ? {
              ...post,
              comments: [
                ...post.comments,
                {
                  id: `cmt-${Date.now()}`,
                  authorId: currentUser.id,
                  authorName: currentUser.name,
                  authorDepartment: currentUser.department,
                  body,
                  createdAt: new Date().toISOString(),
                  likes: 0,
                },
              ],
            }
          : post,
      ),
    );
    showToast('Reply posted.');
  };

  const handleReportContent = async (postId: string, postTitle: string, reason: string) => {
    const id = `rep-${Date.now()}`;
    const report: ContentReportItem = {
      id,
      reporterId: currentUser.id,
      reporterName: currentUser.name,
      targetType: 'discussion',
      targetId: postId,
      targetTitle: postTitle,
      reason,
      status: 'open',
      createdAt: new Date().toISOString(),
      isDemo: !fbUser,
    };
    setReports((prev) => [report, ...prev]);
    pushNotification('Report submitted', `Moderators notified about "${postTitle}".`, 'admin');
    showToast('Report submitted for moderation review.');

    if (fbUser && fbUser.emailVerified) {
      try {
        await setDoc(doc(db, 'reports', id), {
          reporterId: fbUser.uid,
          targetType: 'discussion',
          targetId: postId,
          reason: reason.slice(0, 500),
          status: 'open',
          createdAt: serverTimestamp(),
        });
      } catch (error) {
        console.error('Could not persist report:', error);
      }
    }
  };

  // --- Project handlers ---
  const handleCreateProject = async (payload: {
    title: string;
    summary: string;
    objectives: string;
    category: string;
    status: ProjectStatus;
    techStack: string[];
    neededRoles: string[];
    repoUrl: string;
  }) => {
    const id = `proj-${Date.now()}`;
    const newProject: ProjectItem = {
      id,
      ownerId: currentUser.id,
      ownerName: currentUser.name,
      ownerDepartment: currentUser.department,
      title: payload.title,
      summary: payload.summary,
      objectives: payload.objectives,
      category: payload.category,
      status: payload.status,
      techStack: payload.techStack,
      neededRoles: payload.neededRoles,
      members: [currentUser.name],
      requests: [],
      milestones: [
        { id: `ms-${Date.now()}-1`, title: 'Scope & architecture kickoff', done: false },
        { id: `ms-${Date.now()}-2`, title: 'Core prototype build', done: false },
        { id: `ms-${Date.now()}-3`, title: 'Testing & showcase demo', done: false },
      ],
      spaceMessages: [],
      progress: 0,
      repoUrl: payload.repoUrl || undefined,
      createdAt: new Date().toISOString(),
      isDemo: !fbUser,
    };
    setProjects((prev) => [newProject, ...prev]);
    setSection('projects');
    showToast('Project published to Collaboration Hub.');

    if (fbUser && fbUser.emailVerified) {
      try {
        await setDoc(doc(db, 'projects', id), {
          ownerId: fbUser.uid,
          ownerName: currentUser.name.slice(0, 80),
          title: payload.title,
          summary: payload.summary,
          objectives: payload.objectives,
          category: payload.category,
          status: payload.status,
          techStack: payload.techStack.slice(0, 10),
          neededRoles: payload.neededRoles.slice(0, 8),
          progress: 0,
          memberCount: 1,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `projects/${id}`);
      }
    }
  };

  const handleApplyToProject = (projectId: string, roleApplied: string, message: string) => {
    setProjects((prev) =>
      prev.map((proj) =>
        proj.id === projectId
          ? {
              ...proj,
              requests: [
                ...proj.requests,
                {
                  id: `req-${Date.now()}`,
                  applicantId: currentUser.id,
                  applicantName: currentUser.name,
                  applicantDepartment: currentUser.department,
                  roleApplied,
                  message,
                  status: 'pending',
                  createdAt: new Date().toISOString(),
                },
              ],
            }
          : proj,
      ),
    );
    showToast('Collaboration request sent.');
  };

  const handleRespondToRequest = (
    projectId: string,
    requestId: string,
    decision: 'accepted' | 'rejected',
  ) => {
    setProjects((prev) =>
      prev.map((proj) => {
        if (proj.id !== projectId) return proj;
        const target = proj.requests.find((r) => r.id === requestId);
        const updatedRequests = proj.requests.map((r) =>
          r.id === requestId ? { ...r, status: decision } : r,
        );
        const updatedMembers =
          decision === 'accepted' && target && !proj.members.includes(target.applicantName)
            ? [...proj.members, target.applicantName]
            : proj.members;
        return { ...proj, requests: updatedRequests, members: updatedMembers };
      }),
    );
    showToast(decision === 'accepted' ? 'Member added to project team.' : 'Request declined.');
  };

  const handleToggleMilestone = (projectId: string, milestoneId: string) => {
    setProjects((prev) =>
      prev.map((proj) => {
        if (proj.id !== projectId) return proj;
        const nextMilestones = proj.milestones.map((m) =>
          m.id === milestoneId ? { ...m, done: !m.done } : m,
        );
        return {
          ...proj,
          milestones: nextMilestones,
          progress: computeMilestoneProgress(nextMilestones),
        };
      }),
    );
  };

  const handleSendProjectSpaceMessage = (projectId: string, text: string) => {
    setProjects((prev) =>
      prev.map((proj) =>
        proj.id === projectId
          ? {
              ...proj,
              spaceMessages: [
                ...proj.spaceMessages,
                {
                  id: `pm-${Date.now()}`,
                  senderId: currentUser.id,
                  senderName: currentUser.name,
                  text,
                  createdAt: new Date().toISOString(),
                },
              ],
            }
          : proj,
      ),
    );
  };

  const handleUpdateProjectStatus = (projectId: string, status: ProjectStatus) => {
    setProjects((prev) =>
      prev.map((proj) => (proj.id === projectId ? { ...proj, status } : proj)),
    );
    showToast(`Project status updated to ${status}.`);
  };

  // --- Materials handlers ---
  const handleUploadMaterial = async (payload: {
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
  }) => {
    const id = `mat-${Date.now()}`;
    const item: StudyMaterialItem = {
      id,
      uploaderId: currentUser.id,
      uploaderName: currentUser.name,
      title: payload.title,
      subject: payload.subject,
      subjectCode: payload.subjectCode,
      department: payload.department,
      semester: payload.semester,
      resourceType: payload.resourceType,
      fileName: payload.fileName,
      fileSize: payload.fileSize,
      externalUrl: payload.externalUrl || undefined,
      description: payload.description,
      approvalStatus: 'pending',
      downloadsCount: 0,
      ratingAvg: 0,
      ratingCount: 0,
      reviews: [],
      createdAt: new Date().toISOString(),
      isDemo: !fbUser,
    };
    setMaterials((prev) => [item, ...prev]);
    pushNotification('Material awaiting approval', `"${payload.title}" added to moderation queue.`, 'admin');
    showToast('Submitted for moderator approval.');

    if (fbUser && fbUser.emailVerified) {
      try {
        await setDoc(doc(db, 'materials', id), {
          uploaderId: fbUser.uid,
          uploaderName: currentUser.name.slice(0, 80),
          title: payload.title,
          subject: payload.subject,
          department: payload.department,
          semester: payload.semester,
          resourceType: payload.resourceType,
          fileName: payload.fileName,
          externalUrl: payload.externalUrl || '',
          approvalStatus: 'pending',
          downloadsCount: 0,
          ratingAvg: 0,
          ratingCount: 0,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        console.error('Could not save material to Firestore:', error);
      }
    }
  };

  const handleDownloadMaterial = (id: string) => {
    setMaterials((prev) =>
      prev.map((m) => (m.id === id ? { ...m, downloadsCount: m.downloadsCount + 1 } : m)),
    );
  };

  const handleRateMaterial = (id: string, rating: number, comment: string) => {
    setMaterials((prev) =>
      prev.map((m) => {
        if (m.id !== id) return m;
        const { ratingAvg, ratingCount } = computeUpdatedRating(m.ratingAvg, m.ratingCount, rating);
        return {
          ...m,
          ratingAvg,
          ratingCount,
          reviews: [
            {
              id: `rev-${Date.now()}`,
              reviewerName: currentUser.name,
              rating,
              comment,
              createdAt: new Date().toISOString(),
            },
            ...m.reviews,
          ],
        };
      }),
    );
    showToast('Thanks for rating this resource.');
  };

  // --- Messaging handlers ---
  const handleSelectConversation = (id: string) => {
    setActiveConversationId(id);
    setConversations((prev) =>
      prev.map((c) => (c.id === id ? { ...c, unreadCount: 0 } : c)),
    );
  };

  const handleSendMessage = (conversationId: string, text: string, attachmentName?: string) => {
    setConversations((prev) =>
      prev.map((c) =>
        c.id === conversationId
          ? {
              ...c,
              messages: [
                ...c.messages,
                {
                  id: `msg-${Date.now()}`,
                  senderId: currentUser.id,
                  senderName: currentUser.name,
                  text,
                  attachmentName,
                  createdAt: new Date().toISOString(),
                },
              ],
            }
          : c,
      ),
    );
  };

  const handleStartDirectChat = (peerName: string, peerSubtitle = 'NCET Student') => {
    const existing = conversations.find(
      (c) => c.kind === 'direct' && c.title.toLowerCase() === peerName.toLowerCase(),
    );
    if (existing) {
      handleSelectConversation(existing.id);
      setSection('messages');
      return;
    }
    const id = `conv-${Date.now()}`;
    const thread: ConversationThread = {
      id,
      kind: 'direct',
      title: peerName,
      subtitle: peerSubtitle,
      participants: [currentUser.name, peerName],
      unreadCount: 0,
      messages: [],
      isDemo: !fbUser,
    };
    setConversations((prev) => [thread, ...prev]);
    setActiveConversationId(id);
    setSection('messages');
  };

  // --- Events, Clubs, Career, Profile, Admin ---
  const handleToggleEventRegister = (eventId: string) => {
    setEvents((prev) =>
      prev.map((evt) =>
        evt.id === eventId
          ? {
              ...evt,
              registeredByUser: !evt.registeredByUser,
              registeredCount: evt.registeredByUser
                ? Math.max(0, evt.registeredCount - 1)
                : Math.min(evt.capacity, evt.registeredCount + 1),
            }
          : evt,
      ),
    );
  };

  const handleCreateEvent = (payload: {
    title: string;
    organizer: string;
    category: CampusEvent['category'];
    date: string;
    time: string;
    venue: string;
    description: string;
    capacity: number;
  }) => {
    setEvents((prev) => [
      {
        id: `evt-${Date.now()}`,
        ...payload,
        registeredCount: 1,
        registeredByUser: true,
        isDemo: !fbUser,
      },
      ...prev,
    ]);
    showToast('Event added.');
  };

  const handleToggleClubJoin = (clubId: string) => {
    setClubs((prev) =>
      prev.map((c) =>
        c.id === clubId
          ? {
              ...c,
              joinedByUser: !c.joinedByUser,
              membersCount: c.joinedByUser ? Math.max(0, c.membersCount - 1) : c.membersCount + 1,
            }
          : c,
      ),
    );
  };

  const handleCreateClub = (payload: {
    name: string;
    category: CampusClub['category'];
    meetingSchedule: string;
    description: string;
  }) => {
    setClubs((prev) => [
      {
        id: `club-${Date.now()}`,
        ...payload,
        leadName: currentUser.name,
        membersCount: 1,
        joinedByUser: true,
        isDemo: !fbUser,
      },
      ...prev,
    ]);
    showToast('Club created.');
  };

  const handleToggleSaveOpportunity = (id: string) => {
    setOpportunities((prev) =>
      prev.map((o) => (o.id === id ? { ...o, savedByUser: !o.savedByUser } : o)),
    );
  };

  const handleUpdateProfile = async (patch: Partial<StudentProfile>) => {
    const next = { ...currentUser, ...patch, initials: computeInitials(patch.name || currentUser.name) };
    setCurrentUser(next);
    setStudents((prev) => prev.map((s) => (s.id === currentUser.id ? next : s)));
    showToast('Profile saved.');

    if (fbUser && fbUser.emailVerified) {
      try {
        await setDoc(
          doc(db, 'users', fbUser.uid),
          {
            uid: fbUser.uid,
            email: fbUser.email,
            displayName: next.name.slice(0, 80),
            role: next.role,
            department: next.department,
            semester: next.semester,
            section: next.section,
            updatedAt: serverTimestamp(),
          },
          { merge: true },
        );
        await setDoc(
          doc(db, 'publicProfiles', fbUser.uid),
          {
            uid: fbUser.uid,
            displayName: next.name.slice(0, 80),
            department: next.department,
            semester: next.semester,
            section: next.section,
            bio: next.bio.slice(0, 500),
            skills: next.skills.slice(0, 15),
            interests: next.interests.slice(0, 10),
            githubUrl: next.githubUrl,
            linkedinUrl: next.linkedinUrl,
            portfolioUrl: next.portfolioUrl,
            updatedAt: serverTimestamp(),
          },
          { merge: true },
        );
      } catch (error) {
        console.error('Could not sync profile update:', error);
      }
    }
  };

  const unreadMessagesCount = conversations.reduce((sum, c) => sum + c.unreadCount, 0);
  const pendingModerationCount =
    materials.filter((m) => m.approvalStatus === 'pending').length +
    reports.filter((r) => r.status === 'open').length;

  return (
    <ErrorBoundary>
      {!inWorkspace ? (
        <LandingPage
          theme={theme}
          onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
          onOpenAuth={() => {
            setAuthError(null);
            setAuthModalOpen(true);
          }}
          onEnterWorkspace={(target = 'home') => {
            setSection(target);
            setInWorkspace(true);
          }}
          authBusy={authBusy}
          stats={{
            discussions: discussions.filter((d) => d.status !== 'removed').length,
            projects: projects.length,
            materials: materials.filter((m) => m.approvalStatus === 'approved').length,
            clubs: clubs.length,
          }}
        />
      ) : (
        <AppShell
          section={section}
          onSelectSection={setSection}
          globalSearch={globalSearch}
          onGlobalSearchChange={setGlobalSearch}
          theme={theme}
          onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
          currentUser={currentUser}
          isFirebaseUser={Boolean(fbUser)}
          onOpenAuth={() => {
            setAuthError(null);
            setAuthModalOpen(true);
          }}
          onSignOut={handleSignOut}
          onBackToLanding={() => setInWorkspace(false)}
          notifications={notifications}
          onMarkAllNotificationsRead={() =>
            setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
          }
          onNotificationClick={(notif) => {
            setNotifications((prev) =>
              prev.map((n) => (n.id === notif.id ? { ...n, read: true } : n)),
            );
            setSection(notif.targetSection);
          }}
          unreadMessagesCount={unreadMessagesCount}
          pendingModerationCount={pendingModerationCount}
        >
          {section === 'home' && (
            <DashboardHome
              currentUser={currentUser}
              discussions={discussions}
              projects={projects}
              announcements={announcements}
              events={events}
              materials={materials}
              students={students}
              onNavigate={setSection}
              onStartPost={() => {
                setSection('community');
                setCreatePostOpen(true);
              }}
              onStartProject={() => {
                setSection('projects');
                setCreateProjectOpen(true);
              }}
              onSelectDiscussion={(id) => {
                setSelectedPostId(id);
                setSection('community');
              }}
              onSelectProject={(id) => {
                setSelectedProjectId(id);
                setSection('projects');
              }}
              onMessagePeer={(name) => handleStartDirectChat(name)}
            />
          )}

          {section === 'community' && (
            <CommunityView
              posts={discussions}
              globalSearch={globalSearch}
              createOpen={createPostOpen}
              onSetCreateOpen={setCreatePostOpen}
              selectedPostId={selectedPostId}
              onSelectPostId={setSelectedPostId}
              onCreatePost={handleCreatePost}
              onToggleLike={handleTogglePostLike}
              onToggleBookmark={handleTogglePostBookmark}
              onAddComment={handleAddComment}
              onReportPost={handleReportContent}
            />
          )}

          {section === 'projects' && (
            <ProjectsView
              projects={projects}
              currentUser={currentUser}
              globalSearch={globalSearch}
              createOpen={createProjectOpen}
              onSetCreateOpen={setCreateProjectOpen}
              selectedProjectId={selectedProjectId}
              onSelectProjectId={setSelectedProjectId}
              onCreateProject={handleCreateProject}
              onApplyToProject={handleApplyToProject}
              onRespondToRequest={handleRespondToRequest}
              onToggleMilestone={handleToggleMilestone}
              onSendProjectSpaceMessage={handleSendProjectSpaceMessage}
              onUpdateProjectStatus={handleUpdateProjectStatus}
            />
          )}

          {section === 'materials' && (
            <MaterialsView
              materials={materials}
              globalSearch={globalSearch}
              onUploadMaterial={handleUploadMaterial}
              onDownloadMaterial={handleDownloadMaterial}
              onRateMaterial={handleRateMaterial}
            />
          )}

          {section === 'messages' && (
            <MessagesView
              conversations={conversations}
              activeConversationId={activeConversationId}
              onSelectConversation={handleSelectConversation}
              currentUser={currentUser}
              students={students}
              onSendMessage={handleSendMessage}
              onStartDirectChat={handleStartDirectChat}
            />
          )}

          {section === 'events' && (
            <EventsView
              events={events}
              announcements={announcements}
              onToggleRegister={handleToggleEventRegister}
              onCreateEvent={handleCreateEvent}
            />
          )}

          {section === 'clubs' && (
            <ClubsView
              clubs={clubs}
              onToggleJoin={handleToggleClubJoin}
              onCreateClub={handleCreateClub}
            />
          )}

          {section === 'career' && (
            <CareerView
              opportunities={opportunities}
              globalSearch={globalSearch}
              onToggleSave={handleToggleSaveOpportunity}
            />
          )}

          {section === 'profile' && (
            <ProfileView
              profile={currentUser}
              projects={projects}
              isFirebaseUser={Boolean(fbUser)}
              onUpdateProfile={handleUpdateProfile}
              onSelectProject={(id) => {
                setSelectedProjectId(id);
                setSection('projects');
              }}
            />
          )}

          {section === 'admin' && (
            <AdminDashboardView
              students={students}
              discussions={discussions}
              projects={projects}
              materials={materials}
              reports={reports}
              announcements={announcements}
              onChangeUserRole={(userId, role) => {
                setStudents((prev) => prev.map((s) => (s.id === userId ? { ...s, role } : s)));
                if (userId === currentUser.id) setCurrentUser((prev) => ({ ...prev, role }));
                showToast('Role updated.');
              }}
              onToggleSuspendUser={(userId) => {
                setStudents((prev) =>
                  prev.map((s) =>
                    s.id === userId
                      ? { ...s, status: s.status === 'active' ? 'suspended' : 'active' }
                      : s,
                  ),
                );
              }}
              onSetMaterialApproval={(id, status) => {
                setMaterials((prev) =>
                  prev.map((m) => (m.id === id ? { ...m, approvalStatus: status } : m)),
                );
                showToast(`Material marked ${status}.`);
              }}
              onSetDiscussionStatus={(id, status) => {
                setDiscussions((prev) =>
                  prev.map((d) => (d.id === id ? { ...d, status } : d)),
                );
                showToast(status === 'removed' ? 'Discussion removed.' : 'Discussion restored.');
              }}
              onResolveReport={(reportId, status) => {
                setReports((prev) =>
                  prev.map((r) => (r.id === reportId ? { ...r, status } : r)),
                );
                showToast(`Report marked ${status}.`);
              }}
              onPublishAnnouncement={(payload) => {
                setAnnouncements((prev) => [
                  {
                    id: `ann-${Date.now()}`,
                    authorId: currentUser.id,
                    authorName: currentUser.name,
                    title: payload.title,
                    body: payload.body,
                    category: payload.category,
                    createdAt: new Date().toISOString(),
                    isDemo: !fbUser,
                  },
                  ...prev,
                ]);
                showToast('Announcement published.');
              }}
              onDeleteAnnouncement={(id) => {
                setAnnouncements((prev) => prev.filter((a) => a.id !== id));
                showToast('Announcement removed.');
              }}
            />
          )}
        </AppShell>
      )}

      <AuthModal
        open={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onGoogleSignIn={handleGoogleSignIn}
        onEnterDemo={() => {
          setAuthModalOpen(false);
          setInWorkspace(true);
        }}
        busy={authBusy}
        error={authError}
      />

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 px-4 py-2.5 text-sm font-medium text-white bg-slate-900 dark:bg-slate-100 dark:text-slate-900 rounded-lg shadow-lg"
        >
          {toastMessage}
        </div>
      )}
    </ErrorBoundary>
  );
}
