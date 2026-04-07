export interface AppConfig {
  id: string;
  userId: string;
  url: string;
  name: string;
  packageName: string;
  themeColor: string;
  iconUrl: string;
  splashUrl: string;
  enablePush: boolean;
  admobAppId: string;
  admobBannerId: string;
  platform: 'android' | 'ios' | 'pwa';
  status: 'pending' | 'building' | 'completed' | 'failed';
  apkUrl?: string;
  aabUrl?: string;
  ipaUrl?: string;
  createdAt: string;
}

export interface UserProfile {
  uid: string;
  email: string;
  role: 'user' | 'admin';
  plan: 'free' | 'pro' | 'enterprise';
  createdAt: string;
}
