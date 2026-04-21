export type Gender = 'male' | 'female' | 'secret';
export type Goal = '增肌' | '减脂' | '塑形';
export type Level = '新手' | '进阶' | '大佬';
export type Activity = '力量' | '有氧' | '瑜伽' | '搏击';
export type TimeSlot = '早晨' | '下午' | '晚上';
export type AppointmentStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled' | 'rejected';

export interface User {
  id: string;
  nickname: string;
  gender: Gender;
  age: number;
  avatar: string;
  goals: Goal[];
  level: Level;
  activities: Activity[];
  gym: string;
  timeSlots: TimeSlot[];
  lastActive: string;
  appointmentCount: number;
  bio: string;
}

export interface Appointment {
  id: string;
  fromUser: string;
  toUser: string;
  datetime: string;
  note: string;
  status: AppointmentStatus;
  createdAt: string;
}

export interface Message {
  id: string;
  appointmentId: string;
  fromUser: string;
  content: string;
  createdAt: string;
}

export interface Review {
  id: string;
  appointmentId: string;
  fromUserId: string;
  toUserId: string;
  rating: number;
  tags: string[];
  createdAt: string;
}

export interface FilterOptions {
  goal?: Goal;
  level?: Level;
  timeSlot?: TimeSlot;
}

export type ContentType = 'training_note' | 'movement_fix';
export type TagType = '力量' | '有氧' | '瑜伽' | '搏击' | '增肌' | '减脂' | '塑形';
export type BodyPart = '胸' | '背' | '腿' | '肩' | '臂' | '腹' | '有氧' | '全身';

export interface Content {
  id: string;
  type: ContentType;
  title: string;
  body: string;              // 正文/描述常见错误
  correctPractice?: string; // 正确做法（动作纠错类）
  tags: TagType[];
  authorId: string;
  likes: number;
  createdAt: string;
  relatedAppointmentId?: string; // 可选的关联约练
}

export interface TrainingSummary {
  id: string;
  appointmentId: string;
  authorId: string;
  duration: number;           // 训练时长（分钟）
  bodyParts: BodyPart[];      // 训练的部位
  oneSentence: string;         // 一句话记录
  highlight: string;           // 高光时刻
  createdAt: string;
}

export interface GymCheckIn {
  id: string;
  appointmentId: string;
  userId: string;
  gymName: string;
  date: string;
}

export interface Circle {
  id: string;
  name: string;
  emoji: string;
  memberIds: string[];
  createdAt: string;
  totalTrainings: number;
}

export type CircleStoryType = 'appointment_completed' | 'training_summary' | 'milestone';
export type CircleMilestone = 5 | 10 | 20 | 50;

export interface CircleStory {
  id: string;
  circleId: string;
  type: CircleStoryType;
  content: string;
  relatedUserIds: string[];
  milestone?: CircleMilestone;
  appointmentId?: string;
  createdAt: string;
}
