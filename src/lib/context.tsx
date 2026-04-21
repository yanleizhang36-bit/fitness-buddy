'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, Appointment, Message, Review, FilterOptions, Goal, Level, TimeSlot, Activity, Content, ContentType, TagType, TrainingSummary, Circle, CircleStory, GymCheckIn, BodyPart } from './types';
import mockData from '../../data/mock.json';

interface UserSettings {
  shareEnabled: boolean;
  likesGiven: string[];
}

interface AppState {
  currentUser: User | null;
  users: User[];
  appointments: Appointment[];
  messages: Message[];
  reviews: Review[];
  contents: Content[];
  trainingSummaries: TrainingSummary[];
  circles: Circle[];
  circleStories: CircleStory[];
  gymCheckIns: GymCheckIn[];
  userSettings: Record<string, UserSettings>;
  isLoading: boolean;
}

interface AppContextType extends AppState {
  login: (nickname: string) => void;
  register: (user: Omit<User, 'id' | 'avatar' | 'lastActive' | 'appointmentCount'>) => void;
  logout: () => void;
  getFilteredUsers: (filters: FilterOptions) => User[];
  getUserById: (id: string) => User | undefined;
  createAppointment: (toUser: string, datetime: string, note: string) => Appointment;
  updateAppointmentStatus: (id: string, status: Appointment['status']) => void;
  getMyAppointments: () => Appointment[];
  getAppointmentMessages: (appointmentId: string) => Message[];
  sendMessage: (appointmentId: string, content: string) => void;
  createReview: (appointmentId: string, toUserId: string, rating: number, tags: string[]) => void;
  getUserReviews: (userId: string) => Review[];
  isShareEnabled: boolean;
  toggleShareEnabled: () => void;
  getContents: () => Content[];
  getContentById: (id: string) => Content | undefined;
  createContent: (type: ContentType, title: string, body: string, tags: TagType[], correctPractice?: string, relatedAppointmentId?: string) => void;
  likeContent: (contentId: string) => void;
  hasLikedContent: (contentId: string) => boolean;
  isCertifiedCreator: (userId: string) => boolean;
  getCreatorContentCount: (userId: string) => number;
  getCreatorTotalLikes: (userId: string) => number;
  getCompletedAppointmentCount: (userId: string) => number;
  getUserPositiveReviewRate: (userId: string) => number;
  // Growth Archive
  getTrainingSummaries: () => TrainingSummary[];
  getMyTrainingDays: () => number;
  getMyTotalDuration: () => number;
  getMyTopBodyParts: () => { part: BodyPart; count: number }[];
  getMyBuddyCount: () => { buddyId: string; count: number }[];
  getMyMostActiveBuddy: () => { buddyId: string; count: number } | null;
  getMyRecentHighlight: () => TrainingSummary | null;
  getMonthlyStats: () => { month: string; count: number }[];
  getThisMonthVsLastMonth: () => { thisMonth: number; lastMonth: number; diff: number };
  // Circles
  getMyCircles: () => Circle[];
  getCircleById: (id: string) => Circle | undefined;
  getCircleStories: (circleId: string) => CircleStory[];
  getCircleGymStats: (circleId: string) => { gymName: string; count: number; lastDate: string }[];
  createCircle: (name: string, emoji: string, memberIds: string[]) => Circle;
  createTrainingSummary: (appointmentId: string, duration: number, bodyParts: BodyPart[], oneSentence: string, highlight: string) => void;
}

const AppContext = createContext<AppContextType | null>(null);

const CURRENT_USER_KEY = 'fitness_buddy_current_user';
const APPOINTMENTS_KEY = 'fitness_buddy_appointments';
const MESSAGES_KEY = 'fitness_buddy_messages';
const REVIEWS_KEY = 'fitness_buddy_reviews';
const CONTENTS_KEY = 'fitness_buddy_contents';
const USER_SETTINGS_KEY = 'fitness_buddy_user_settings';
const TRAINING_SUMMARIES_KEY = 'fitness_buddy_training_summaries';
const CIRCLES_KEY = 'fitness_buddy_circles';
const CIRCLE_STORIES_KEY = 'fitness_buddy_circle_stories';
const GYM_CHECKINS_KEY = 'fitness_buddy_gym_checkins';

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>({
    currentUser: null,
    users: [],
    appointments: [],
    messages: [],
    reviews: [],
    contents: [],
    trainingSummaries: [],
    circles: [],
    circleStories: [],
    gymCheckIns: [],
    userSettings: {},
    isLoading: true,
  });

  useEffect(() => {
    const savedUser = localStorage.getItem(CURRENT_USER_KEY);
    const savedAppointments = localStorage.getItem(APPOINTMENTS_KEY);
    const savedMessages = localStorage.getItem(MESSAGES_KEY);
    const savedReviews = localStorage.getItem(REVIEWS_KEY);
    const savedContents = localStorage.getItem(CONTENTS_KEY);
    const savedSettings = localStorage.getItem(USER_SETTINGS_KEY);
    const savedSummaries = localStorage.getItem(TRAINING_SUMMARIES_KEY);
    const savedCircles = localStorage.getItem(CIRCLES_KEY);
    const savedCircleStories = localStorage.getItem(CIRCLE_STORIES_KEY);
    const savedCheckIns = localStorage.getItem(GYM_CHECKINS_KEY);

    const settings = savedSettings ? JSON.parse(savedSettings) : (mockData.userSettings || {});

    setState({
      currentUser: savedUser ? JSON.parse(savedUser) : null,
      users: mockData.users as User[],
      appointments: savedAppointments ? JSON.parse(savedAppointments) : (mockData.appointments as Appointment[]),
      messages: savedMessages ? JSON.parse(savedMessages) : (mockData.messages as Message[]),
      reviews: savedReviews ? JSON.parse(savedReviews) : (mockData.reviews as Review[]),
      contents: savedContents ? JSON.parse(savedContents) : (mockData.contents as Content[]),
      trainingSummaries: savedSummaries ? JSON.parse(savedSummaries) : (mockData.trainingSummaries as TrainingSummary[]),
      circles: savedCircles ? JSON.parse(savedCircles) : (mockData.circles as Circle[]),
      circleStories: savedCircleStories ? JSON.parse(savedCircleStories) : (mockData.circleStories as CircleStory[]),
      gymCheckIns: savedCheckIns ? JSON.parse(savedCheckIns) : (mockData.gymCheckIns as GymCheckIn[]),
      userSettings: settings,
      isLoading: false,
    });
  }, []);

  const saveSettings = (settings: Record<string, UserSettings>) => {
    localStorage.setItem(USER_SETTINGS_KEY, JSON.stringify(settings));
    setState(prev => ({ ...prev, userSettings: settings }));
  };

  const login = (nickname: string) => {
    const user = {
      id: 'user_current',
      nickname,
      gender: 'secret' as const,
      age: 25,
      avatar: '😎',
      goals: ['增肌'] as Goal[],
      level: '新手' as Level,
      activities: ['力量'] as Activity[],
      gym: '',
      timeSlots: ['晚上'] as TimeSlot[],
      lastActive: new Date().toISOString(),
      appointmentCount: 0,
      bio: '',
    };
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
    setState(prev => ({ ...prev, currentUser: user }));
  };

  const register = (userData: Omit<User, 'id' | 'avatar' | 'lastActive' | 'appointmentCount'>) => {
    const user: User = {
      ...userData,
      id: 'user_current',
      avatar: userData.gender === 'male' ? '💪' : userData.gender === 'female' ? '💃' : '😎',
      lastActive: new Date().toISOString(),
      appointmentCount: 0,
    };
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
    setState(prev => ({ ...prev, currentUser: user }));
  };

  const logout = () => {
    localStorage.removeItem(CURRENT_USER_KEY);
    setState(prev => ({ ...prev, currentUser: null }));
  };

  const getFilteredUsers = (filters: FilterOptions): User[] => {
    return state.users.filter(user => {
      if (user.id === 'user_current') return false;
      if (filters.goal && !user.goals.includes(filters.goal)) return false;
      if (filters.level && user.level !== filters.level) return false;
      if (filters.timeSlot && !user.timeSlots.includes(filters.timeSlot)) return false;
      return true;
    });
  };

  const getUserById = (id: string): User | undefined => {
    if (id === 'user_current') return state.currentUser || undefined;
    return state.users.find(u => u.id === id);
  };

  const createAppointment = (toUser: string, datetime: string, note: string): Appointment => {
    const apt: Appointment = {
      id: `apt_${Date.now()}`,
      fromUser: 'user_current',
      toUser,
      datetime,
      note,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };
    const newAppointments = [...state.appointments, apt];
    localStorage.setItem(APPOINTMENTS_KEY, JSON.stringify(newAppointments));
    setState(prev => ({ ...prev, appointments: newAppointments }));
    return apt;
  };

  const updateAppointmentStatus = (id: string, status: Appointment['status']) => {
    const newAppointments = state.appointments.map(apt =>
      apt.id === id ? { ...apt, status } : apt
    );
    localStorage.setItem(APPOINTMENTS_KEY, JSON.stringify(newAppointments));
    setState(prev => ({ ...prev, appointments: newAppointments }));
  };

  const getMyAppointments = (): Appointment[] => {
    return state.appointments.filter(
      apt => apt.fromUser === 'user_current' || apt.toUser === 'user_current'
    );
  };

  const getAppointmentMessages = (appointmentId: string): Message[] => {
    return state.messages.filter(msg => msg.appointmentId === appointmentId);
  };

  const sendMessage = (appointmentId: string, content: string) => {
    const msg: Message = {
      id: `msg_${Date.now()}`,
      appointmentId,
      fromUser: 'user_current',
      content,
      createdAt: new Date().toISOString(),
    };
    const newMessages = [...state.messages, msg];
    localStorage.setItem(MESSAGES_KEY, JSON.stringify(newMessages));
    setState(prev => ({ ...prev, messages: newMessages }));
  };

  const createReview = (appointmentId: string, toUserId: string, rating: number, tags: string[]) => {
    const review: Review = {
      id: `review_${Date.now()}`,
      appointmentId,
      fromUserId: 'user_current',
      toUserId,
      rating,
      tags,
      createdAt: new Date().toISOString(),
    };
    const newReviews = [...state.reviews, review];
    localStorage.setItem(REVIEWS_KEY, JSON.stringify(newReviews));
    setState(prev => ({ ...prev, reviews: newReviews }));
  };

  const getUserReviews = (userId: string): Review[] => {
    return state.reviews.filter(r => r.toUserId === userId);
  };

  // Share Experience
  const isShareEnabled = state.userSettings['user_current']?.shareEnabled || false;

  const toggleShareEnabled = () => {
    const current = state.userSettings['user_current']?.shareEnabled || false;
    const newSettings = {
      ...state.userSettings,
      'user_current': {
        ...(state.userSettings['user_current'] || { likesGiven: [] }),
        shareEnabled: !current,
      },
    };
    saveSettings(newSettings);
  };

  // Content
  const getContents = (): Content[] => {
    return [...state.contents].sort((a, b) =>
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  };

  const getContentById = (id: string): Content | undefined => {
    return state.contents.find(c => c.id === id);
  };

  const createContent = (
    type: ContentType,
    title: string,
    body: string,
    tags: TagType[],
    correctPractice?: string,
    relatedAppointmentId?: string
  ) => {
    const content: Content = {
      id: `content_${Date.now()}`,
      type,
      title,
      body,
      correctPractice,
      tags,
      authorId: 'user_current',
      likes: 0,
      createdAt: new Date().toISOString(),
      relatedAppointmentId,
    };
    const newContents = [...state.contents, content];
    localStorage.setItem(CONTENTS_KEY, JSON.stringify(newContents));
    setState(prev => ({ ...prev, contents: newContents }));
  };

  const likeContent = (contentId: string) => {
    const settings = state.userSettings['user_current'] || { shareEnabled: false, likesGiven: [] };
    if (settings.likesGiven.includes(contentId)) return;

    const newContents = state.contents.map(c =>
      c.id === contentId ? { ...c, likes: c.likes + 1 } : c
    );
    localStorage.setItem(CONTENTS_KEY, JSON.stringify(newContents));

    const newSettings = {
      ...state.userSettings,
      'user_current': {
        ...settings,
        likesGiven: [...settings.likesGiven, contentId],
      },
    };
    saveSettings(newSettings);

    setState(prev => ({ ...prev, contents: newContents }));
  };

  const hasLikedContent = (contentId: string): boolean => {
    return state.userSettings['user_current']?.likesGiven?.includes(contentId) || false;
  };

  // Certification check
  const getCompletedAppointmentCount = (userId: string): number => {
    if (userId === 'user_current') {
      return state.appointments.filter(
        apt => (apt.fromUser === 'user_current' || apt.toUser === 'user_current') && apt.status === 'completed'
      ).length;
    }
    return state.appointments.filter(
      apt => (apt.fromUser === userId || apt.toUser === userId) && apt.status === 'completed'
    ).length;
  };

  const getUserPositiveReviewRate = (userId: string): number => {
    const reviews = getUserReviews(userId);
    if (reviews.length === 0) return 0;
    const positive = reviews.filter(r => r.rating >= 4).length;
    return (positive / reviews.length) * 100;
  };

  const getCreatorContentCount = (userId: string): number => {
    return state.contents.filter(c => c.authorId === userId).length;
  };

  const getCreatorTotalLikes = (userId: string): number => {
    return state.contents
      .filter(c => c.authorId === userId)
      .reduce((sum, c) => sum + c.likes, 0);
  };

  const isCertifiedCreator = (userId: string): boolean => {
    const completedCount = getCompletedAppointmentCount(userId);
    const positiveRate = getUserPositiveReviewRate(userId);
    if (completedCount >= 20 && positiveRate >= 80) return true;

    const contentCount = getCreatorContentCount(userId);
    const totalLikes = getCreatorTotalLikes(userId);
    if (contentCount >= 5 && totalLikes >= 50) return true;

    return false;
  };

  // Training Summaries
  const getTrainingSummaries = (): TrainingSummary[] => {
    return state.trainingSummaries.filter(s => s.authorId === 'user_current');
  };

  const getMyTrainingDays = (): number => {
    const completedApts = state.appointments.filter(
      apt => (apt.fromUser === 'user_current' || apt.toUser === 'user_current') && apt.status === 'completed'
    );
    if (completedApts.length === 0) return 0;

    const dates = completedApts.map(apt => new Date(apt.datetime).toDateString());
    const uniqueDates = new Set(dates);
    return uniqueDates.size;
  };

  const getMyTotalDuration = (): number => {
    return getTrainingSummaries().reduce((sum, s) => sum + s.duration, 0);
  };

  const getMyTopBodyParts = (): { part: BodyPart; count: number }[] => {
    const summaries = getTrainingSummaries();
    const counts: Record<string, number> = {};
    summaries.forEach(s => {
      s.bodyParts.forEach(part => {
        counts[part] = (counts[part] || 0) + 1;
      });
    });
    return Object.entries(counts)
      .map(([part, count]) => ({ part: part as BodyPart, count }))
      .sort((a, b) => b.count - a.count);
  };

  const getMyBuddyCount = (): { buddyId: string; count: number }[] => {
    const completedApts = state.appointments.filter(
      apt => apt.fromUser === 'user_current' && apt.status === 'completed'
    );
    const counts: Record<string, number> = {};
    completedApts.forEach(apt => {
      counts[apt.toUser] = (counts[apt.toUser] || 0) + 1;
    });
    return Object.entries(counts)
      .map(([buddyId, count]) => ({ buddyId, count }))
      .sort((a, b) => b.count - a.count);
  };

  const getMyMostActiveBuddy = (): { buddyId: string; count: number } | null => {
    const buddies = getMyBuddyCount();
    return buddies.length > 0 ? buddies[0] : null;
  };

  const getMyRecentHighlight = (): TrainingSummary | null => {
    const summaries = getTrainingSummaries().sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    return summaries.length > 0 ? summaries[0] : null;
  };

  const getMonthlyStats = (): { month: string; count: number }[] => {
    const now = new Date();
    const stats: { month: string; count: number }[] = [];

    for (let i = 5; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      const count = state.appointments.filter(apt => {
        const aptDate = new Date(apt.datetime);
        return aptDate.getFullYear() === date.getFullYear() &&
               aptDate.getMonth() === date.getMonth() &&
               (apt.fromUser === 'user_current' || apt.toUser === 'user_current') &&
               apt.status === 'completed';
      }).length;
      stats.push({
        month: `${date.getMonth() + 1}月`,
        count,
      });
    }
    return stats;
  };

  const getThisMonthVsLastMonth = (): { thisMonth: number; lastMonth: number; diff: number } => {
    const now = new Date();
    const thisMonth = now.getMonth();
    const lastMonth = now.getMonth() - 1;

    const thisMonthCount = state.appointments.filter(apt => {
      const aptDate = new Date(apt.datetime);
      return aptDate.getFullYear() === now.getFullYear() &&
             aptDate.getMonth() === thisMonth &&
             (apt.fromUser === 'user_current' || apt.toUser === 'user_current') &&
             apt.status === 'completed';
    }).length;

    const lastMonthCount = state.appointments.filter(apt => {
      const aptDate = new Date(apt.datetime);
      const targetMonth = lastMonth < 0 ? 11 : lastMonth;
      const targetYear = lastMonth < 0 ? now.getFullYear() - 1 : now.getFullYear();
      return aptDate.getFullYear() === targetYear &&
             aptDate.getMonth() === targetMonth &&
             (apt.fromUser === 'user_current' || apt.toUser === 'user_current') &&
             apt.status === 'completed';
    }).length;

    return {
      thisMonth: thisMonthCount,
      lastMonth: lastMonthCount,
      diff: thisMonthCount - lastMonthCount,
    };
  };

  // Circles
  const getMyCircles = (): Circle[] => {
    return state.circles.filter(c => c.memberIds.includes('user_current'));
  };

  const getCircleById = (id: string): Circle | undefined => {
    return state.circles.find(c => c.id === id);
  };

  const getCircleStories = (circleId: string): CircleStory[] => {
    return state.circleStories
      .filter(s => s.circleId === circleId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  };

  const getCircleGymStats = (circleId: string): { gymName: string; count: number; lastDate: string }[] => {
    const circle = getCircleById(circleId);
    if (!circle) return [];

    const checkIns = state.gymCheckIns.filter(
      ci => circle.memberIds.includes(ci.userId)
    );

    const gymCounts: Record<string, { count: number; lastDate: string }> = {};
    checkIns.forEach(ci => {
      if (!gymCounts[ci.gymName]) {
        gymCounts[ci.gymName] = { count: 0, lastDate: ci.date };
      }
      gymCounts[ci.gymName].count++;
      if (ci.date > gymCounts[ci.gymName].lastDate) {
        gymCounts[ci.gymName].lastDate = ci.date;
      }
    });

    return Object.entries(gymCounts)
      .map(([gymName, data]) => ({ gymName, count: data.count, lastDate: data.lastDate }))
      .sort((a, b) => b.count - a.count);
  };

  const createCircle = (name: string, emoji: string, memberIds: string[]): Circle => {
    const circle: Circle = {
      id: `circle_${Date.now()}`,
      name,
      emoji,
      memberIds: ['user_current', ...memberIds],
      createdAt: new Date().toISOString(),
      totalTrainings: 0,
    };
    const newCircles = [...state.circles, circle];
    localStorage.setItem(CIRCLES_KEY, JSON.stringify(newCircles));
    setState(prev => ({ ...prev, circles: newCircles }));
    return circle;
  };

  const createTrainingSummary = (
    appointmentId: string,
    duration: number,
    bodyParts: BodyPart[],
    oneSentence: string,
    highlight: string
  ) => {
    const summary: TrainingSummary = {
      id: `summary_${Date.now()}`,
      appointmentId,
      authorId: 'user_current',
      duration,
      bodyParts,
      oneSentence,
      highlight,
      createdAt: new Date().toISOString(),
    };
    const newSummaries = [...state.trainingSummaries, summary];
    localStorage.setItem(TRAINING_SUMMARIES_KEY, JSON.stringify(newSummaries));
    setState(prev => ({ ...prev, trainingSummaries: newSummaries }));
  };

  return (
    <AppContext.Provider
      value={{
        ...state,
        login,
        register,
        logout,
        getFilteredUsers,
        getUserById,
        createAppointment,
        updateAppointmentStatus,
        getMyAppointments,
        getAppointmentMessages,
        sendMessage,
        createReview,
        getUserReviews,
        isShareEnabled,
        toggleShareEnabled,
        getContents,
        getContentById,
        createContent,
        likeContent,
        hasLikedContent,
        isCertifiedCreator,
        getCreatorContentCount,
        getCreatorTotalLikes,
        getCompletedAppointmentCount,
        getUserPositiveReviewRate,
        getTrainingSummaries,
        getMyTrainingDays,
        getMyTotalDuration,
        getMyTopBodyParts,
        getMyBuddyCount,
        getMyMostActiveBuddy,
        getMyRecentHighlight,
        getMonthlyStats,
        getThisMonthVsLastMonth,
        getMyCircles,
        getCircleById,
        getCircleStories,
        getCircleGymStats,
        createCircle,
        createTrainingSummary,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
}
