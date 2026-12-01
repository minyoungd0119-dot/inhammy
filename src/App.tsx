import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Home,
  LayoutGrid,
  MessageCircle,
  PlusSquare,
  User,
} from 'lucide-react';
import { ChatScreen } from './components/ChatScreen';
import { EnrollScreen } from './components/EnrollScreen';
import { HomeMarketScreen } from './components/HomeMarketScreen';
import { ListingDetailScreen } from './components/ListingDetailScreen';
import { MyInhaScreen } from './components/MyInhaScreen';
import { OnboardingScreen } from './components/OnboardingScreen';
import { SupabaseSetupBanner } from './components/SupabaseSetupBanner';
import {
  INITIAL_CHAT_MESSAGES,
  INITIAL_CHAT_ROOMS,
  INITIAL_LISTINGS,
  INITIAL_NOTIFICATIONS,
  INITIAL_REVIEWS,
  INITIAL_USER_PROFILE,
} from './data/seedData';
import { getSupabaseClient } from './lib/supabase';
import {
  AppScreen,
  ChatMessage,
  ChatRoom,
  Language,
  Listing,
  ListingStatus,
  NotificationItem,
  UserProfile,
} from './types/market';

const STORAGE_KEYS = {
  VERIFIED: 'inhatc_verified_v1',
  LISTINGS: 'inhatc_listings_v1',
  PROFILE: 'inhatc_profile_v1',
  ROOMS: 'inhatc_chat_rooms_v1',
  MESSAGES: 'inhatc_chat_messages_v1',
};

function loadLocal<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [isVerified, setIsVerified] = useState<boolean>(() =>
    loadLocal<boolean>(STORAGE_KEYS.VERIFIED, false)
  );
  const [screen, setScreen] = useState<AppScreen>(() =>
    loadLocal<boolean>(STORAGE_KEYS.VERIFIED, false) ? 'home' : 'onboarding'
  );
  const [language, setLanguage] = useState<Language>('KOR');

  const [listings, setListings] = useState<Listing[]>(() =>
    loadLocal<Listing[]>(STORAGE_KEYS.LISTINGS, INITIAL_LISTINGS)
  );
  const [profile, setProfile] = useState<UserProfile>(() =>
    loadLocal<UserProfile>(STORAGE_KEYS.PROFILE, INITIAL_USER_PROFILE)
  );
  const [chatRooms, setChatRooms] = useState<ChatRoom[]>(() =>
    loadLocal<ChatRoom[]>(STORAGE_KEYS.ROOMS, INITIAL_CHAT_ROOMS)
  );
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(() =>
    loadLocal<ChatMessage[]>(STORAGE_KEYS.MESSAGES, INITIAL_CHAT_MESSAGES)
  );
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);

  const [selectedListingId, setSelectedListingId] = useState<string>('listing-5');
  const [activeRoomId, setActiveRoomId] = useState<string>(INITIAL_CHAT_ROOMS[0].room_id);
  const [preselectedZone, setPreselectedZone] = useState<string | null>(null);
  const [supabaseModalOpen, setSupabaseModalOpen] = useState(false);
  const [configEpoch, setConfigEpoch] = useState(0);

  // Sync local persistence
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.VERIFIED, JSON.stringify(isVerified));
      window.localStorage.setItem(STORAGE_KEYS.LISTINGS, JSON.stringify(listings));
      window.localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(profile));
      window.localStorage.setItem(STORAGE_KEYS.ROOMS, JSON.stringify(chatRooms));
      window.localStorage.setItem(STORAGE_KEYS.MESSAGES, JSON.stringify(chatMessages));
    } catch {
      // Ignore storage quota warnings on large dataURLs
    }
  }, [isVerified, listings, profile, chatRooms, chatMessages]);

  // Fetch & Subscribe to Supabase when configured
  const syncFromSupabase = useCallback(async () => {
    const supabase = getSupabaseClient();
    if (!supabase) return;

    try {
      const [listingsRes, messagesRes, profileRes] = await Promise.all([
        supabase.from('listings').select('*').order('created_at', { ascending: false }),
        supabase.from('chat_messages').select('*').order('created_at', { ascending: true }),
        supabase.from('user_profiles').select('*').eq('id', profile.id).maybeSingle(),
      ]);

      if (!listingsRes.error && listingsRes.data && listingsRes.data.length > 0) {
        setListings(listingsRes.data as Listing[]);
      } else if (!listingsRes.error && listingsRes.data && listingsRes.data.length === 0) {
        // Seed initial listings to Supabase once if empty
        const seedRows = INITIAL_LISTINGS.map(({ id: _unused, ...rest }) => rest);
        const { data: inserted } = await supabase.from('listings').insert(seedRows).select('*');
        if (inserted && inserted.length > 0) {
          setListings(inserted as Listing[]);
        }
      }

      if (!messagesRes.error && messagesRes.data && messagesRes.data.length > 0) {
        setChatMessages(messagesRes.data as ChatMessage[]);
      }

      if (!profileRes.error && profileRes.data) {
        setProfile(profileRes.data as UserProfile);
      } else if (!profileRes.error && !profileRes.data) {
        await supabase.from('user_profiles').upsert(profile);
      }
    } catch (err) {
      console.warn('Supabase sync fallback to local state:', err);
    }
  }, [profile.id]);

  useEffect(() => {
    syncFromSupabase();
    const supabase = getSupabaseClient();
    if (!supabase) return;

    const channel = supabase
      .channel('inhatc-market-realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'listings' },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            const created = payload.new as Listing;
            setListings((prev) =>
              prev.some((l) => l.id === created.id) ? prev : [created, ...prev]
            );
          } else if (payload.eventType === 'UPDATE') {
            const updated = payload.new as Listing;
            setListings((prev) =>
              prev.map((l) => (l.id === updated.id ? updated : l))
            );
          } else if (payload.eventType === 'DELETE') {
            const removed = payload.old as { id: string };
            setListings((prev) => prev.filter((l) => l.id !== removed.id));
          }
        }
      )
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'chat_messages' },
        (payload) => {
          const incoming = payload.new as ChatMessage;
          setChatMessages((prev) =>
            prev.some((m) => m.id === incoming.id) ? prev : [...prev, incoming]
          );
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [configEpoch, syncFromSupabase]);

  const selectedListing = useMemo(
    () => listings.find((l) => l.id === selectedListingId) || listings[0],
    [listings, selectedListingId]
  );

  const myListings = useMemo(
    () => listings.filter((l) => l.seller_name === profile.name),
    [listings, profile.name]
  );

  const likedListings = useMemo(
    () => listings.filter((l) => profile.liked_listing_ids.includes(l.id)),
    [listings, profile.liked_listing_ids]
  );

  const totalUnreadChats = useMemo(
    () => chatRooms.reduce((acc, r) => acc + r.unread_count, 0),
    [chatRooms]
  );

  // Handlers
  const handleAuthenticated = async (info: {
    studentId: string;
    name: string;
    department: string;
  }) => {
    const updatedProfile: UserProfile = {
      ...profile,
      student_id: info.studentId,
      name: info.name,
      department: info.department,
      verified_webmail: true,
      verified_student_id: true,
    };
    setProfile(updatedProfile);
    setIsVerified(true);
    setScreen('home');

    const supabase = getSupabaseClient();
    if (supabase) {
      await supabase.from('user_profiles').upsert(updatedProfile);
    }
  };

  const handleToggleLike = async (listingId: string) => {
    const currentlyLiked = profile.liked_listing_ids.includes(listingId);
    const nextLikedIds = currentlyLiked
      ? profile.liked_listing_ids.filter((id) => id !== listingId)
      : [...profile.liked_listing_ids, listingId];

    const target = listings.find((l) => l.id === listingId);
    const nextLikesCount = Math.max(
      0,
      (target?.likes_count ?? 0) + (currentlyLiked ? -1 : 1)
    );

    setProfile((prev) => ({ ...prev, liked_listing_ids: nextLikedIds }));
    setListings((prev) =>
      prev.map((l) =>
        l.id === listingId ? { ...l, likes_count: nextLikesCount } : l
      )
    );

    const supabase = getSupabaseClient();
    if (supabase) {
      await Promise.all([
        supabase
          .from('listings')
          .update({ likes_count: nextLikesCount })
          .eq('id', listingId),
        supabase
          .from('user_profiles')
          .update({ liked_listing_ids: nextLikedIds })
          .eq('id', profile.id),
      ]);
    }
  };

  const handleSubmitListing = async (
    newListingInput: Omit<Listing, 'id' | 'created_at' | 'chat_count' | 'likes_count'>
  ) => {
    const optimisticListing: Listing = {
      ...newListingInput,
      id: `listing-${Date.now()}`,
      chat_count: 0,
      likes_count: 0,
      created_at: new Date().toISOString(),
    };

    const supabase = getSupabaseClient();
    if (supabase) {
      const { data, error } = await supabase
        .from('listings')
        .insert({
          ...newListingInput,
          chat_count: 0,
          likes_count: 0,
        })
        .select('*')
        .single();

      if (!error && data) {
        setListings((prev) => [data as Listing, ...prev]);
        setProfile((prev) => ({ ...prev, sales_count: prev.sales_count + 1 }));
        setScreen('home');
        return;
      }
    }

    setListings((prev) => [optimisticListing, ...prev]);
    setProfile((prev) => ({ ...prev, sales_count: prev.sales_count + 1 }));
    setScreen('home');
  };

  const handleChangeListingStatus = async (listingId: string, status: ListingStatus) => {
    setListings((prev) =>
      prev.map((l) => (l.id === listingId ? { ...l, status } : l))
    );
    const supabase = getSupabaseClient();
    if (supabase) {
      await supabase.from('listings').update({ status }).eq('id', listingId);
    }
  };

  const handleDeleteListing = async (listingId: string) => {
    setListings((prev) => prev.filter((l) => l.id !== listingId));
    setScreen('home');
    const supabase = getSupabaseClient();
    if (supabase) {
      await supabase.from('listings').delete().eq('id', listingId);
    }
  };

  const handleSendMessage = async (
    roomId: string,
    payload: {
      message_type: 'text' | 'appointment' | 'image' | 'transfer';
      content: string;
      meta?: ChatMessage['meta'];
    }
  ) => {
    const room = chatRooms.find((r) => r.room_id === roomId);
    if (!room) return;

    const newMsg: ChatMessage = {
      id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      listing_id: room.listing_id,
      room_id: roomId,
      sender_name:
        payload.message_type === 'appointment' ? '시스템' : profile.name,
      sender_dept: `${profile.department} ${profile.grade_year}`,
      is_me: payload.message_type !== 'appointment',
      message_type: payload.message_type,
      content: payload.content,
      meta: payload.meta || null,
      is_read: true,
      created_at: new Date().toISOString(),
    };

    setChatMessages((prev) => [...prev, newMsg]);
    setChatRooms((prev) =>
      prev.map((r) =>
        r.room_id === roomId
          ? {
              ...r,
              last_message: payload.content,
              last_time: '방금 전',
              unread_count: 0,
              listing_status:
                payload.message_type === 'appointment' ? '예약중' : r.listing_status,
            }
          : r
      )
    );

    const supabase = getSupabaseClient();
    if (supabase) {
      await supabase.from('chat_messages').insert({
        listing_id: newMsg.listing_id,
        room_id: newMsg.room_id,
        sender_name: newMsg.sender_name,
        sender_dept: newMsg.sender_dept,
        is_me: newMsg.is_me,
        message_type: newMsg.message_type,
        content: newMsg.content,
        meta: newMsg.meta,
        is_read: newMsg.is_read,
      });
    }
  };

  const handleBookMeetingFromDetail = async (listing: Listing, selectedZone: string) => {
    setPreselectedZone(selectedZone);

    let targetRoom = chatRooms.find((r) => r.listing_id === listing.id);
    if (!targetRoom) {
      targetRoom = {
        room_id: `room-${listing.id}`,
        listing_id: listing.id,
        listing_title: listing.title,
        listing_price: listing.price_krw,
        listing_status: listing.status,
        listing_image: listing.image_url,
        partner_name: listing.seller_name,
        partner_dept: listing.seller_dept,
        partner_manner_score: listing.seller_manner_score,
        partner_grade: `A+ (${listing.seller_manner_score.toFixed(2)})`,
        matched_slot: '오늘 13:00~14:30',
        unread_count: 0,
        last_message: `${selectedZone} 공강 직거래를 요청했습니다.`,
        last_time: '방금 전',
      };
      setChatRooms((prev) => [targetRoom!, ...prev]);
    }

    setActiveRoomId(targetRoom.room_id);
    setScreen('chat');

    // Automatically add a booking intent message
    await handleSendMessage(targetRoom.room_id, {
      message_type: 'text',
      content: `안녕하세요! '${listing.title}' ${selectedZone}에서 공강 직거래 예약 희망합니다.`,
    });
  };

  const handleUpdateProfile = async (patch: Partial<UserProfile>) => {
    const next = { ...profile, ...patch };
    setProfile(next);
    const supabase = getSupabaseClient();
    if (supabase) {
      await supabase.from('user_profiles').upsert(next);
    }
  };

  const showBottomNav =
    screen === 'home' ||
    screen === 'categories' ||
    screen === 'chat' ||
    screen === 'profile';

  return (
    <div className="min-h-screen bg-[#F6F7FB] text-[#111827] flex flex-col">
      <SupabaseSetupBanner
        onConfigChanged={() => setConfigEpoch((c) => c + 1)}
        externalModalOpen={supabaseModalOpen}
        onCloseExternalModal={() => setSupabaseModalOpen(false)}
      />

      <div className="flex-1 flex flex-col">
        {screen === 'onboarding' && (
          <OnboardingScreen
            language={language}
            onToggleLanguage={() =>
              setLanguage((prev) => (prev === 'KOR' ? 'ENG' : 'KOR'))
            }
            onAuthenticated={handleAuthenticated}
          />
        )}

        {(screen === 'home' || screen === 'categories') && (
          <HomeMarketScreen
            listings={listings}
            likedIds={profile.liked_listing_ids}
            notifications={notifications}
            initialViewMode={screen === 'categories' ? 'categories' : 'home'}
            onSelectListing={(item) => {
              setSelectedListingId(item.id);
              setScreen('detail');
            }}
            onToggleLike={handleToggleLike}
            onOpenEnroll={() => setScreen('enroll')}
            onNavigate={(target, listingId) => {
              if (listingId) setSelectedListingId(listingId);
              setScreen(target);
            }}
            onMarkNotificationsRead={() =>
              setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })))
            }
          />
        )}

        {screen === 'detail' && selectedListing && (
          <ListingDetailScreen
            listing={selectedListing}
            isLiked={profile.liked_listing_ids.includes(selectedListing.id)}
            isOwner={selectedListing.seller_name === profile.name}
            onBack={() => setScreen('home')}
            onToggleLike={handleToggleLike}
            onBookMeeting={handleBookMeetingFromDetail}
            onChangeStatus={handleChangeListingStatus}
            onDeleteListing={handleDeleteListing}
          />
        )}

        {screen === 'chat' && (
          <ChatScreen
            rooms={chatRooms}
            activeRoomId={activeRoomId}
            messages={chatMessages}
            preselectedZone={preselectedZone}
            onSelectRoom={(rid) => {
              setActiveRoomId(rid);
              setChatRooms((prev) =>
                prev.map((r) => (r.room_id === rid ? { ...r, unread_count: 0 } : r))
              );
            }}
            onBackToHome={() => setScreen('home')}
            onSendMessage={handleSendMessage}
          />
        )}

        {screen === 'enroll' && (
          <EnrollScreen
            profile={profile}
            onClose={() => setScreen('home')}
            onSubmitListing={handleSubmitListing}
          />
        )}

        {screen === 'profile' && (
          <MyInhaScreen
            profile={profile}
            myListings={myListings}
            likedListings={likedListings}
            reviews={INITIAL_REVIEWS}
            onUpdateProfile={handleUpdateProfile}
            onSelectListing={(item) => {
              setSelectedListingId(item.id);
              setScreen('detail');
            }}
            onChangeListingStatus={handleChangeListingStatus}
            onOpenSupabaseSettings={() => setSupabaseModalOpen(true)}
            onLogoutToOnboarding={() => {
              setIsVerified(false);
              setScreen('onboarding');
            }}
          />
        )}
      </div>

      {/* Bottom 5-Tab Navigation (홈 / 카테고리 / 등록 / 채팅 / 내 정보) */}
      {showBottomNav && (
        <nav
          aria-label="하단 내비게이션"
          className="fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/80"
        >
          <div className="max-w-3xl mx-auto grid grid-cols-5 h-16">
            <button
              type="button"
              onClick={() => setScreen('home')}
              className={`flex flex-col items-center justify-center gap-1 transition-colors ${
                screen === 'home'
                  ? 'text-[#4A3AFF]'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Home
                className={`w-5 h-5 ${screen === 'home' ? 'fill-[#4A3AFF]/15' : ''}`}
              />
              <span className="text-[11px] font-bold">홈</span>
            </button>

            <button
              type="button"
              onClick={() => setScreen('categories')}
              className={`flex flex-col items-center justify-center gap-1 transition-colors ${
                screen === 'categories'
                  ? 'text-[#4A3AFF]'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <LayoutGrid
                className={`w-5 h-5 ${
                  screen === 'categories' ? 'fill-[#4A3AFF]/15' : ''
                }`}
              />
              <span className="text-[11px] font-bold">카테고리</span>
            </button>

            <button
              type="button"
              onClick={() => setScreen('enroll')}
              className="flex flex-col items-center justify-center gap-1 text-slate-500 hover:text-[#4A3AFF] transition-colors"
            >
              <PlusSquare className="w-5 h-5" />
              <span className="text-[11px] font-bold">등록</span>
            </button>

            <button
              type="button"
              onClick={() => setScreen('chat')}
              className={`relative flex flex-col items-center justify-center gap-1 transition-colors ${
                screen === 'chat'
                  ? 'text-[#4A3AFF]'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <div className="relative">
                <MessageCircle
                  className={`w-5 h-5 ${screen === 'chat' ? 'fill-[#4A3AFF]/15' : ''}`}
                />
                {totalUnreadChats > 0 && (
                  <span className="absolute -top-1 -right-1.5 min-w-[15px] h-[15px] px-1 rounded-full bg-[#D9381E] text-white text-[9px] font-extrabold flex items-center justify-center tabular-nums">
                    {totalUnreadChats}
                  </span>
                )}
              </div>
              <span className="text-[11px] font-bold">채팅</span>
            </button>

            <button
              type="button"
              onClick={() => setScreen('profile')}
              className={`flex flex-col items-center justify-center gap-1 transition-colors ${
                screen === 'profile'
                  ? 'text-[#4A3AFF]'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <User
                className={`w-5 h-5 ${screen === 'profile' ? 'fill-[#4A3AFF]/15' : ''}`}
              />
              <span className="text-[11px] font-bold">내 정보</span>
            </button>
          </div>
        </nav>
      )}
    </div>
  );
}
