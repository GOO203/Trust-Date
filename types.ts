export enum Gender {
  Male = 'Male',
  Female = 'Female',
  NonBinary = 'Non-binary',
  Other = 'Other'
}

export enum AppMode {
  Dating = 'Dating',
  BFF = 'BFF',
  Biz = 'Biz'
}

export type MessagingMode = 'women_first' | 'open';

export interface UserProfile {
  id: string;
  name: string;
  age: number;
  gender: Gender;
  photos: string[];
  bio: string;
  job: string;
  education: string;
  interests: string[];
  isVerified: boolean;
  location: string;
  distance: number; // km
  mode: AppMode;
}

export interface Message {
  id: string;
  senderId: string;
  content: string;
  timestamp: number;
  type: 'text' | 'image' | 'voice';
  isSafe: boolean;
  isBlurred?: boolean;
}

export interface Match {
  id: string;
  userId: string;
  profile: UserProfile;
  messages: Message[];
  timestamp: number;
}

export type ViewState = 'onboarding' | 'swipe' | 'matches' | 'chat' | 'profile' | 'safety_center';

export interface CurrentUser extends UserProfile {
  preferences: {
    ageRange: [number, number];
    distanceMax: number;
    genderInterest: Gender[];
    messagingMode: MessagingMode;
  };
}