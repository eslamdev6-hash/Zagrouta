import type { Timestamp } from 'firebase/firestore';

export type Platform = 'instagram' | 'tiktok' | 'youtube' | 'facebook' | 'snapchat' | 'x';

export type PageCategory =
  | 'food'
  | 'fashion'
  | 'tech'
  | 'travel'
  | 'home'
  | 'business'
  | 'sports'
  | 'beauty'
  | 'lifestyle';

export type PageStatus = 'available' | 'reserved' | 'sold';

export type OrderStatus = 'pending' | 'transferring' | 'completed' | 'cancelled';

export type PaymentMethod =
  | 'vodafone_cash'
  | 'instapay'
  | 'bank_transfer'
  | 'escrow_inspection';

export interface SocialPage {
  id: string;
  title: string;
  handle: string;
  platform: Platform;
  category: PageCategory;
  price: number;
  followers: number;
  engagementRate: number;
  monthlyReach: number;
  audienceCountry: string;
  createdYear: number;
  monetized: boolean;
  verifiedBadge: boolean;
  transferMethod: string;
  description: string;
  imageUrl: string;
  status: PageStatus;
  featured: boolean;
  sellerId: string;
  sellerName: string;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface OrderRecord {
  id: string;
  orderCode: string;
  pageId: string;
  pageTitle: string;
  pageHandle: string;
  platform: Platform;
  price: number;
  buyerId: string;
  sellerId: string;
  buyerName: string;
  buyerPhone: string;
  buyerEmail: string;
  paymentMethod: PaymentMethod;
  notes: string;
  status: OrderStatus;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  phone: string;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export type ActiveView = 'store' | 'orders' | 'sell' | 'saved' | 'admin';

export interface PageDraftInput {
  title: string;
  handle: string;
  platform: Platform;
  category: PageCategory;
  price: number;
  followers: number;
  engagementRate: number;
  monthlyReach: number;
  audienceCountry: string;
  createdYear: number;
  monetized: boolean;
  verifiedBadge: boolean;
  transferMethod: string;
  description: string;
  imageUrl: string;
  featured: boolean;
}
