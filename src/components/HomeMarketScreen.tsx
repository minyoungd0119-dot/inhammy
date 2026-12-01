import React, { useMemo, useState } from 'react';
import {
  Bell,
  ChevronDown,
  Flame,
  Heart,
  MapPin,
  Plus,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { CATEGORIES, DEPARTMENTS } from '../data/seedData';
import { AppScreen, Listing, NotificationItem } from '../types/market';

interface HomeMarketScreenProps {
  listings: Listing[];
  likedIds: string[];
  notifications: NotificationItem[];
  onSelectListing: (listing: Listing) => void;
  onToggleLike: (listingId: string) => void;
  onOpenEnroll: () => void;
  onNavigate: (screen: AppScreen, listingId?: string) => void;
  onMarkNotificationsRead: () => void;
  initialViewMode?: 'home' | 'categories';
}

export function formatRelativeTime(isoDate: string): string {
  const diffMs = Date.now() - new Date(isoDate).getTime();
  const minutes = Math.max(1, Math.floor(diffMs / 60000));
  if (minutes < 60) return `${minutes}분 전`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}시간 전`;
  const days = Math.floor(hours / 24);
  return `${days}일 전`;
}

export function formatKrw(amount: number, isFree?: boolean): string {
  if (isFree || amount === 0) return '무료나눔';
  return `₩${amount.toLocaleString('ko-KR')}`;
}

export const HomeMarketScreen: React.FC<HomeMarketScreenProps> = ({
  listings,
  likedIds,
  notifications,
  onSelectListing,
  onToggleLike,
  onOpenEnroll,
  onNavigate,
  onMarkNotificationsRead,
  initialViewMode = 'home',
}) => {
  const [selectedDept, setSelectedDept] = useState('전체 학과');
  const [deptMenuOpen, setDeptMenuOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('전체');
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [notiOpen, setNotiOpen] = useState(false);

  const unreadCount = notifications.filter((n) => n.unread).length;

  const filteredListings = useMemo(() => {
    return listings.filter((item) => {
      if (selectedDept !== '전체 학과' && item.department !== selectedDept) {
        return false;
      }
      if (selectedCategory !== '전체') {
        const normalizedCat = selectedCategory.split('/')[0];
        if (
          item.category !== selectedCategory &&
          !item.category.includes(normalizedCat)
        ) {
          return false;
        }
      }
      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        const matches =
          item.title.toLowerCase().includes(q) ||
          item.department.toLowerCase().includes(q) ||
          item.campus_zone.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q);
        if (!matches) return false;
      }
      return true;
    });
  }, [listings, selectedDept, selectedCategory, searchQuery]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { 전체: listings.length };
    for (const cat of CATEGORIES.slice(1)) {
      const prefix = cat.split('/')[0];
      counts[cat] = listings.filter(
        (l) => l.category === cat || l.category.includes(prefix)
      ).length;
    }
    return counts;
  }, [listings]);

  return (
    <div className="min-h-full bg-[#F6F7FB] pb-24">
      {/* Top Sticky App Header */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-100">
        <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <MapPin className="w-5 h-5 text-[#4A3AFF] shrink-0 fill-[#4A3AFF]/15" />
            <h1 className="text-[17px] font-extrabold tracking-tight text-[#111827] whitespace-nowrap">
              {initialViewMode === 'categories' ? '카테고리 & 학과 탐색' : '인하공전 마켓'}
            </h1>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {/* Department Filter Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setDeptMenuOpen((prev) => !prev)}
                className="h-8 px-3 rounded-full bg-[#F1F3F9] hover:bg-slate-200/70 text-[12px] font-semibold text-slate-700 flex items-center gap-1 whitespace-nowrap transition-colors"
              >
                <span>{selectedDept}</span>
                <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
              </button>

              {deptMenuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-30"
                    onClick={() => setDeptMenuOpen(false)}
                  />
                  <div className="absolute right-0 mt-1.5 w-44 bg-white rounded-2xl shadow-xl border border-slate-100 py-1.5 z-40 animate-slide-up">
                    {DEPARTMENTS.map((dept) => (
                      <button
                        key={dept}
                        type="button"
                        onClick={() => {
                          setSelectedDept(dept);
                          setDeptMenuOpen(false);
                        }}
                        className={`w-full text-left px-3.5 py-2 text-[13px] font-medium transition-colors ${
                          selectedDept === dept
                            ? 'bg-[#EEF0FF] text-[#4A3AFF] font-bold'
                            : 'text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        {dept}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={() => setSearchOpen((prev) => !prev)}
              className="w-9 h-9 rounded-full flex items-center justify-center text-slate-700 hover:bg-slate-100 transition-colors"
              aria-label="검색"
            >
              <Search className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={() => {
                setNotiOpen(true);
                onMarkNotificationsRead();
              }}
              className="relative w-9 h-9 rounded-full flex items-center justify-center text-slate-700 hover:bg-slate-100 transition-colors"
              aria-label="알림"
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#D9381E] ring-2 ring-white" />
              )}
            </button>
          </div>
        </div>

        {/* Expandable Search Bar */}
        {searchOpen && (
          <div className="max-w-6xl mx-auto px-4 pb-3 animate-slide-up">
            <div className="flex items-center gap-2 h-10 px-3.5 rounded-2xl bg-[#F3F5FA] border border-slate-200/80 focus-within:border-[#4A3AFF] focus-within:bg-white">
              <Search className="w-4 h-4 text-slate-400 shrink-0" />
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="전공서적, 실습장비, 7호관 등 검색..."
                className="flex-1 bg-transparent text-sm text-slate-900 focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="text-slate-400 hover:text-slate-600"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Main Feed Container */}
      <div className="max-w-6xl mx-auto px-3.5 sm:px-6 pt-3 space-y-3.5">
        {/* Daily Campus Trade Highlight Banner */}
        <div className="rounded-2xl bg-[#EEF0FF] px-4 py-2.5 flex items-center justify-center gap-2 text-[#2E268A]">
          <Flame className="w-4 h-4 text-[#D9381E] fill-[#D9381E] shrink-0" />
          <p className="text-[13px] font-bold tracking-tight tabular-nums">
            오늘 인하공전 캠퍼스에서 성사된 직거래 142건!
          </p>
        </div>

        {/* Categories View Quick Grid when on 'categories' tab */}
        {initialViewMode === 'categories' && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {CATEGORIES.slice(1).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`p-3.5 rounded-2xl border text-left transition-all ${
                  selectedCategory === cat
                    ? 'bg-[#4A3AFF] text-white border-[#4A3AFF] shadow-sm'
                    : 'bg-white text-slate-800 border-slate-200/70 hover:border-[#4A3AFF]/40'
                }`}
              >
                <p className="text-sm font-bold">{cat}</p>
                <p
                  className={`text-xs mt-1 tabular-nums ${
                    selectedCategory === cat ? 'text-indigo-100' : 'text-slate-400'
                  }`}
                >
                  등록 매물 {categoryCounts[cat] ?? 0}건
                </p>
              </button>
            ))}
          </div>
        )}

        {/* Horizontal Category Chips */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
          {CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`px-3.5 py-2 rounded-full text-[13px] font-bold whitespace-nowrap shrink-0 transition-all ${
                  active
                    ? 'bg-[#4A3AFF] text-white shadow-xs shadow-[#4A3AFF]/25'
                    : 'bg-white text-slate-700 border border-slate-200/80 hover:border-[#4A3AFF]/40'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        {/* Listings Grid (2 cols on mobile, 3 on md, 4 on lg) */}
        {filteredListings.length === 0 ? (
          <div className="bg-white rounded-3xl p-10 text-center border border-slate-100 space-y-3 my-4">
            <Sparkles className="w-8 h-8 text-[#4A3AFF] mx-auto opacity-75" />
            <p className="text-[15px] font-bold text-slate-800">조건에 맞는 캠퍼스 매물이 아직 없어요</p>
            <p className="text-xs text-slate-500">학과나 카테고리 필터를 변경하거나 첫 물품을 등록해 보세요!</p>
            <button
              type="button"
              onClick={() => {
                setSelectedDept('전체 학과');
                setSelectedCategory('전체');
                setSearchQuery('');
              }}
              className="px-4 py-2 rounded-xl bg-[#EEF0FF] text-[#4A3AFF] text-xs font-bold"
            >
              전체 매물 보기
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
            {filteredListings.map((item) => {
              const isLiked = likedIds.includes(item.id);
              const thumbUrl = item.image_url || item.image_urls?.[0] || null;
              const isChatHint = item.urgency_badge?.includes('채팅');

              return (
                <article
                  key={item.id}
                  onClick={() => onSelectListing(item)}
                  className="group bg-white rounded-2xl overflow-hidden border border-slate-200/70 shadow-2xs hover:shadow-md transition-all cursor-pointer flex flex-col"
                >
                  {/* Thumbnail + Department Badge */}
                  <div className="relative aspect-[4/3] bg-slate-100 overflow-hidden">
                    {thumbUrl ? (
                      <img
                        src={thumbUrl}
                        alt={item.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-200"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-indigo-50 to-slate-100 flex items-center justify-center text-xs text-slate-400 font-medium">
                        이미지 없음
                      </div>
                    )}

                    <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-[#4A3AFF] text-white text-[10.5px] font-bold shadow-xs">
                      {item.department}
                    </span>

                    {item.status !== '판매중' && (
                      <span
                        className={`absolute bottom-2 left-2 px-2 py-0.5 rounded-full text-[10.5px] font-bold ${
                          item.status === '예약중'
                            ? 'bg-[#EEF0FF]/95 text-[#4A3AFF]'
                            : 'bg-slate-900/80 text-white'
                        }`}
                      >
                        {item.status}
                      </span>
                    )}
                  </div>

                  {/* Card Body */}
                  <div className="p-3 flex-1 flex flex-col justify-between gap-2">
                    <div className="space-y-1">
                      <h2 className="text-[13.5px] font-bold text-[#111827] leading-[1.35] line-clamp-2">
                        {item.title}
                      </h2>
                      <p className="text-[16px] font-extrabold text-[#111827] tabular-nums">
                        {formatKrw(item.price_krw, item.is_free)}
                      </p>
                      <p className="text-[11px] text-slate-500 truncate">
                        {item.campus_zone} · {formatRelativeTime(item.created_at)}
                      </p>
                    </div>

                    {/* Footer row: Urgency / Chat + Like button */}
                    <div className="flex items-center justify-between pt-1 border-t border-slate-100/80 min-h-[24px]">
                      <span
                        className={`text-[11px] font-bold truncate ${
                          !item.urgency_badge
                            ? 'text-transparent'
                            : isChatHint
                            ? 'text-[#4A3AFF]'
                            : 'text-[#D9381E]'
                        }`}
                      >
                        {item.urgency_badge
                          ? item.urgency_badge.length > 18
                            ? `채팅 ${item.chat_count}건`
                            : item.urgency_badge
                          : '.'}
                      </span>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleLike(item.id);
                        }}
                        className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-slate-500 hover:text-[#D9381E] py-0.5 px-1 rounded-md shrink-0"
                        aria-label={`찜하기 ${item.likes_count}`}
                      >
                        <Heart
                          className={`w-3.5 h-3.5 transition-colors ${
                            isLiked
                              ? 'text-[#D9381E] fill-[#D9381E]'
                              : 'text-slate-400'
                          }`}
                        />
                        <span className="tabular-nums">{item.likes_count}</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Floating + 글쓰기 CTA */}
      <button
        type="button"
        onClick={onOpenEnroll}
        className="fixed bottom-20 right-4 sm:right-8 z-30 h-11 px-4 rounded-full bg-[#D9381E] hover:bg-[#B82D16] active:scale-95 text-white font-bold text-sm shadow-lg shadow-[#D9381E]/30 flex items-center gap-1.5 transition-all"
      >
        <Plus className="w-4 h-4 stroke-[2.5]" />
        <span>글쓰기</span>
      </button>

      {/* Notification Drawer Modal */}
      {notiOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 p-0 sm:p-4">
          <div className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-5 shadow-2xl space-y-3 animate-slide-up">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">캠퍼스 알림</h3>
              <button
                type="button"
                onClick={() => setNotiOpen(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="divide-y divide-slate-100 max-h-80 overflow-y-auto">
              {notifications.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => {
                    setNotiOpen(false);
                    if (n.target_screen) {
                      onNavigate(n.target_screen, n.listing_id);
                    }
                  }}
                  className="w-full text-left py-3 hover:bg-slate-50 rounded-xl px-2 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#4A3AFF]">{n.title}</span>
                    <span className="text-[11px] text-slate-400">{n.time_label}</span>
                  </div>
                  <p className="text-[13px] text-slate-700 mt-1 leading-snug">{n.body}</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
