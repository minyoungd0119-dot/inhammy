export type AppScreen =
  | 'onboarding'
  | 'home'
  | 'categories'
  | 'detail'
  | 'chat'
  | 'enroll'
  | 'profile';

export type Language = 'KOR' | 'ENG';

export type ListingStatus = '판매중' | '예약중' | '거래완료';

export interface Listing {
  id: string;
  title: string;
  price_krw: number;
  is_free: boolean;
  allow_price_offer: boolean;
  category: string;
  department: string;
  description: string;
  seller_name: string;
  seller_dept: string;
  seller_manner_score: number;
  seller_verified: boolean;
  campus_zone: string;
  preferred_zones: string[];
  urgency_badge: string | null;
  status: ListingStatus;
  chat_count: number;
  likes_count: number;
  image_url: string | null;
  image_urls: string[];
  created_at: string;
}

export type ChatMessageType = 'text' | 'appointment' | 'image' | 'transfer';

export interface ChatMessageMeta {
  time_slot?: string;
  campus_zone?: string;
  deposit_krw?: number;
  image_url?: string;
  transfer_amount?: number;
  date_label?: string;
}

export interface ChatMessage {
  id: string;
  listing_id: string;
  room_id: string;
  sender_name: string;
  sender_dept: string;
  is_me: boolean;
  message_type: ChatMessageType;
  content: string;
  meta?: ChatMessageMeta | null;
  is_read: boolean;
  created_at: string;
}

export interface ChatRoom {
  room_id: string;
  listing_id: string;
  listing_title: string;
  listing_price: number;
  listing_status: ListingStatus;
  listing_image: string | null;
  partner_name: string;
  partner_dept: string;
  partner_manner_score: number;
  partner_grade: string;
  partner_avatar?: string | null;
  matched_slot: string;
  unread_count: number;
  last_message: string;
  last_time: string;
}

export interface PraiseTag {
  id: string;
  icon: 'thumbs' | 'box' | 'chat' | 'handshake';
  label: string;
  count: number;
}

export interface TradeReview {
  id: string;
  reviewer_name: string;
  reviewer_dept: string;
  rating: number;
  comment: string;
  item_title: string;
  created_at: string;
}

export interface UserProfile {
  id: string;
  student_id: string;
  name: string;
  department: string;
  grade_year: string;
  location_text: string;
  avatar_url: string | null;
  manner_score: number;
  manner_grade: string;
  manner_percent: number;
  verified_webmail: boolean;
  verified_student_id: boolean;
  praise_tags: PraiseTag[];
  sales_count: number;
  purchase_count: number;
  liked_listing_ids: string[];
  created_at: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  body: string;
  time_label: string;
  unread: boolean;
  target_screen?: AppScreen;
  listing_id?: string;
}
