import { createClient, type SupabaseClient } from '@supabase/supabase-js';

// ============================================================================
// [Supabase 연동 설정]
// 아래 두 상수에 본인의 Supabase Project URL과 Anon Key를 입력하면 즉시 연동됩니다.
// ============================================================================
export const SUPABASE_URL = 'YOUR_SUPABASE_URL';
export const SUPABASE_ANON_KEY = 'YOUR_SUPABASE_ANON_KEY';

export const LISTING_IMAGES_BUCKET = 'listing-images';

const RUNTIME_URL_KEY = 'inhatc_supabase_url';
const RUNTIME_KEY_KEY = 'inhatc_supabase_anon_key';

export function getEffectiveSupabaseConfig(): { url: string; anonKey: string; isConfigured: boolean } {
  let url = SUPABASE_URL;
  let anonKey = SUPABASE_ANON_KEY;

  if (typeof window !== 'undefined') {
    const savedUrl = window.localStorage.getItem(RUNTIME_URL_KEY);
    const savedKey = window.localStorage.getItem(RUNTIME_KEY_KEY);
    if (savedUrl && savedKey && savedUrl.startsWith('http')) {
      url = savedUrl.trim();
      anonKey = savedKey.trim();
    }
  }

  const isConfigured =
    Boolean(url) &&
    Boolean(anonKey) &&
    url !== 'YOUR_SUPABASE_URL' &&
    anonKey !== 'YOUR_SUPABASE_ANON_KEY' &&
    url.startsWith('http');

  return { url, anonKey, isConfigured };
}

export function saveRuntimeSupabaseConfig(url: string, anonKey: string) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(RUNTIME_URL_KEY, url.trim());
  window.localStorage.setItem(RUNTIME_KEY_KEY, anonKey.trim());
  cachedClient = null;
}

export function clearRuntimeSupabaseConfig() {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(RUNTIME_URL_KEY);
  window.localStorage.removeItem(RUNTIME_KEY_KEY);
  cachedClient = null;
}

let cachedClient: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient | null {
  const { url, anonKey, isConfigured } = getEffectiveSupabaseConfig();
  if (!isConfigured) return null;
  if (!cachedClient) {
    cachedClient = createClient(url, anonKey, {
      realtime: {
        params: {
          eventsPerSecond: 10,
        },
      },
    });
  }
  return cachedClient;
}

export const isSupabaseConfigured = (): boolean => getEffectiveSupabaseConfig().isConfigured;

/**
 * 이미지 파일을 리사이징/압축하고, Supabase Storage `listing-images` 버킷에 업로드합니다.
 * Supabase 미연동 상태이거나 버킷 업로드 실패 시 브라우저 DataURL을 반환해 UI가 중단되지 않도록 합니다.
 */
export async function compressImageFile(file: File, maxDimension = 1280, quality = 0.82): Promise<{ blob: Blob; dataUrl: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const originalDataUrl = reader.result as string;
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve({ blob: file, dataUrl: originalDataUrl });
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const compressedDataUrl = canvas.toDataURL('image/jpeg', quality);
        canvas.toBlob(
          (blob) => {
            resolve({ blob: blob || file, dataUrl: compressedDataUrl });
          },
          'image/jpeg',
          quality
        );
      };
      img.onerror = () => resolve({ blob: file, dataUrl: originalDataUrl });
      img.src = originalDataUrl;
    };
    reader.onerror = () => reject(new Error('이미지를 읽을 수 없습니다.'));
    reader.readAsDataURL(file);
  });
}

export async function uploadImageToStorage(
  file: File,
  folder: 'listings' | 'avatars' | 'chat' = 'listings'
): Promise<{ url: string; uploadedToSupabase: boolean }> {
  const { blob, dataUrl } = await compressImageFile(file);
  const client = getSupabaseClient();

  if (!client) {
    return { url: dataUrl, uploadedToSupabase: false };
  }

  try {
    const ext = 'jpg';
    const fileName = `${folder}/${Date.now()}_${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const { error: uploadError } = await client.storage
      .from(LISTING_IMAGES_BUCKET)
      .upload(fileName, blob, {
        contentType: 'image/jpeg',
        cacheControl: '3600',
        upsert: false,
      });

    if (uploadError) {
      console.warn('Supabase Storage upload fallback to local DataURL:', uploadError.message);
      return { url: dataUrl, uploadedToSupabase: false };
    }

    const { data } = client.storage.from(LISTING_IMAGES_BUCKET).getPublicUrl(fileName);
    if (data?.publicUrl) {
      return { url: data.publicUrl, uploadedToSupabase: true };
    }
    return { url: dataUrl, uploadedToSupabase: false };
  } catch (err) {
    console.warn('Storage upload error, using local fallback:', err);
    return { url: dataUrl, uploadedToSupabase: false };
  }
}

export const SUPABASE_SCHEMA_SQL = `-- 인하공전 마켓 (InhaTC Market) Supabase Schema
create extension if not exists "pgcrypto";

create table if not exists public.listings (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  price_krw integer not null default 0,
  is_free boolean not null default false,
  allow_price_offer boolean not null default true,
  category text not null default '전공서적',
  department text not null default '전체 학과',
  description text not null default '',
  seller_name text not null,
  seller_dept text not null,
  seller_manner_score numeric not null default 4.45,
  seller_verified boolean not null default true,
  campus_zone text not null default '학생회관 1층 로비',
  preferred_zones text[] not null default '{}',
  urgency_badge text,
  status text not null default '판매중',
  chat_count integer not null default 0,
  likes_count integer not null default 0,
  image_url text,
  image_urls text[] not null default '{}',
  created_at timestamptz not null default now()
);

create table if not exists public.chat_messages (
  id uuid primary key default gen_random_uuid(),
  listing_id text not null,
  room_id text not null,
  sender_name text not null,
  sender_dept text not null,
  is_me boolean not null default true,
  message_type text not null default 'text',
  content text not null,
  meta jsonb,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.user_profiles (
  id text primary key,
  student_id text not null,
  name text not null,
  department text not null,
  grade_year text not null,
  location_text text not null,
  avatar_url text,
  manner_score numeric not null default 4.48,
  manner_grade text not null default 'A+',
  manner_percent integer not null default 99,
  verified_webmail boolean not null default true,
  verified_student_id boolean not null default true,
  praise_tags jsonb not null default '[]'::jsonb,
  sales_count integer not null default 0,
  purchase_count integer not null default 0,
  liked_listing_ids text[] not null default '{}',
  created_at timestamptz not null default now()
);

-- Storage 버킷 (public 읽기 및 업로드 허용 예시)
insert into storage.buckets (id, name, public)
values ('listing-images', 'listing-images', true)
on conflict (id) do nothing;

alter table public.listings enable row level security;
alter table public.chat_messages enable row level security;
alter table public.user_profiles enable row level security;

create policy "Public read/write listings" on public.listings for all using (true) with check (true);
create policy "Public read/write chat_messages" on public.chat_messages for all using (true) with check (true);
create policy "Public read/write user_profiles" on public.user_profiles for all using (true) with check (true);
create policy "Public access listing-images" on storage.objects for all using (bucket_id = 'listing-images') with check (bucket_id = 'listing-images');`;
