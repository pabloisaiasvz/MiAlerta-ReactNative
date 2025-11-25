export interface UserData {
  uid: string;
  email: string;
  hash: string;
  createdAt: Date;
  subscriptions: string[]; 
}

export interface Subscription {
  subscriberHash: string;
  targetHash: string;
  createdAt: Date;
}

export interface AlertData {
  id: string;
  userHash: string;
  timestamp: number;
  date: string;
  latitude: number;
  longitude: number;
  photoPath: string;
  synced: boolean;
}