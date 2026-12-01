import React, { useState } from 'react';
import {
  ArrowLeft,
  BadgeCheck,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  Heart,
  MoreVertical,
  Share2,
  Shield,
  ShieldCheck,
  Star,
  Trash2,
  Zap,
} from 'lucide-react';
import { DETAIL_SAFE_ZONES } from '../data/seedData';
import { Listing, ListingStatus } from '../types/market';
import { formatKrw, formatRelativeTime } from './HomeMarketScreen';

interface ListingDetailScreenProps {
  listing: Listing;
  isLiked: boolean;
  isOwner: boolean;
  onBack: () => void;
  onToggleLike: (listingId: string) => void;
  onBookMeeting: (listing: Listing, selectedZone: string) => void;
  onChangeStatus?: (listingId: string, status: ListingStatus) => void;
  onDeleteListing?: (listingId: string) => void;
}

export const ListingDetailScreen: React.FC<ListingDetailScreenProps> = ({
  listing,
  isLiked,
  isOwner,
  onBack,
  onToggleLike,
  onBookMeeting,
  onChangeStatus,
  onDeleteListing,
}) => {
  const images =
    listing.image_urls && listing.image_urls.length > 0
      ? listing.image_urls
      : listing.image_url
      ? [listing.image_url]
      : [];

  const zoneOptions =
    listing.preferred_zones && listing.preferred_zones.length > 0
      ? listing.preferred_zones
      : DETAIL_SAFE_ZONES;

  const [slideIndex, setSlideIndex] = useState(0);
  const [selectedZone, setSelectedZone] = useState(zoneOptions[0]);
  const [moreOpen, setMoreOpen] = useState(false);
  const [shareToast, setShareToast] = useState(false);

  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: listing.title,
          text: `${listing.title} - ${formatKrw(listing.price_krw, listing.is_free)}`,
        });
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(window.location.href);
        setShareToast(true);
        setTimeout(() => setShareToast(false), 2000);
      }
    } catch {
      setShareToast(true);
      setTimeout(() => setShareToast(false), 2000);
    }
  };

  const mannerGrade =
    listing.seller_manner_score >= 4.2
      ? 'A+'
      : listing.seller_manner_score >= 3.8
      ? 'A0'
      : 'B+';

  return (
    <div className="min-h-screen bg-[#F6F7FB] pb-28">
      <div className="max-w-4xl mx-auto bg-white min-h-screen md:my-6 md:min-h-0 md:rounded-3xl md:overflow-hidden md:shadow-sm md:border md:border-slate-200/70">
        {/* Image Slider Header */}
        <div className="relative bg-slate-200 aspect-[4/3] sm:aspect-[16/10] overflow-hidden">
          {images.length > 0 ? (
            <img
              src={images[slideIndex]}
              alt={`${listing.title} 이미지 ${slideIndex + 1}`}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-slate-200 to-slate-100 flex items-center justify-center text-slate-400 text-sm">
              등록된 상품 이미지가 없습니다
            </div>
          )}

          {/* Top Scrim & Action Buttons */}
          <div className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-black/40 to-transparent pointer-events-none" />
          <div className="absolute top-3.5 inset-x-3.5 flex items-center justify-between z-10">
            <button
              type="button"
              onClick={onBack}
              className="w-10 h-10 rounded-full bg-black/40 hover:bg-black/55 backdrop-blur-xs text-white flex items-center justify-center transition-colors"
              aria-label="뒤로가기"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 relative">
              <button
                type="button"
                onClick={handleShare}
                className="w-10 h-10 rounded-full bg-black/40 hover:bg-black/55 backdrop-blur-xs text-white flex items-center justify-center transition-colors"
                aria-label="공유하기"
              >
                <Share2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setMoreOpen((prev) => !prev)}
                className="w-10 h-10 rounded-full bg-black/40 hover:bg-black/55 backdrop-blur-xs text-white flex items-center justify-center transition-colors"
                aria-label="더보기"
              >
                <MoreVertical className="w-4 h-4" />
              </button>

              {moreOpen && (
                <>
                  <div className="fixed inset-0 z-20" onClick={() => setMoreOpen(false)} />
                  <div className="absolute right-0 top-12 w-44 bg-white rounded-2xl shadow-xl border border-slate-100 py-1.5 z-30 text-sm animate-slide-up">
                    {isOwner && onChangeStatus && (
                      <>
                        {(['판매중', '예약중', '거래완료'] as ListingStatus[]).map((st) => (
                          <button
                            key={st}
                            type="button"
                            onClick={() => {
                              onChangeStatus(listing.id, st);
                              setMoreOpen(false);
                            }}
                            className={`w-full text-left px-3.5 py-2 hover:bg-slate-50 ${
                              listing.status === st ? 'font-bold text-[#4A3AFF]' : 'text-slate-700'
                            }`}
                          >
                            상태 변경: {st}
                          </button>
                        ))}
                        {onDeleteListing && (
                          <button
                            type="button"
                            onClick={() => {
                              setMoreOpen(false);
                              onDeleteListing(listing.id);
                            }}
                            className="w-full text-left px-3.5 py-2 text-[#C83214] hover:bg-red-50 flex items-center gap-1.5 border-t border-slate-100 mt-1 pt-2"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>게시글 삭제</span>
                          </button>
                        )}
                      </>
                    )}
                    {!isOwner && (
                      <button
                        type="button"
                        onClick={() => {
                          setMoreOpen(false);
                          setShareToast(true);
                          setTimeout(() => setShareToast(false), 2000);
                        }}
                        className="w-full text-left px-3.5 py-2 text-slate-700 hover:bg-slate-50"
                      >
                        학우 매물 신고하기
                      </button>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Left/Right Slider Arrows */}
          {images.length > 1 && (
            <>
              <button
                type="button"
                onClick={() => setSlideIndex((prev) => (prev - 1 + images.length) % images.length)}
                className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/35 text-white flex items-center justify-center hover:bg-black/50"
                aria-label="이전 사진"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setSlideIndex((prev) => (prev + 1) % images.length)}
                className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/35 text-white flex items-center justify-center hover:bg-black/50"
                aria-label="다음 사진"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </>
          )}

          {/* Bottom Image Overlays */}
          <div className="absolute bottom-3 inset-x-3.5 flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-900/65 backdrop-blur-xs text-white text-[11.5px] font-bold">
              <ShieldCheck className="w-3.5 h-3.5 text-indigo-300" />
              <span>인하공전 인증 매물</span>
            </span>

            {images.length > 0 && (
              <span className="px-2.5 py-1 rounded-full bg-slate-900/65 backdrop-blur-xs text-white text-[11.5px] font-bold tabular-nums">
                {slideIndex + 1}/{images.length}
              </span>
            )}
          </div>
        </div>

        {/* Share / Action Toast */}
        {shareToast && (
          <div className="mx-4 mt-3 px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-medium text-center animate-slide-up">
            매물 링크가 복사되었습니다.
          </div>
        )}

        {/* Detail Content */}
        <div className="p-4 sm:p-6 space-y-4">
          {/* Seller Card */}
          <div className="bg-white rounded-2xl p-3.5 border border-slate-200/75 shadow-2xs flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="relative w-12 h-12 rounded-full bg-[#EEF0FF] border border-[#4A3AFF]/15 flex items-center justify-center text-[#4A3AFF] font-bold text-base shrink-0">
                {listing.seller_name.slice(0, 1)}
                <span className="absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full bg-[#4A3AFF] text-white flex items-center justify-center ring-2 ring-white">
                  <GraduationCap className="w-3 h-3" />
                </span>
              </div>
              <div className="min-w-0">
                <p className="text-[14.5px] font-bold text-slate-900 truncate">
                  {listing.seller_dept.includes(listing.department)
                    ? `${listing.seller_dept} ${listing.seller_name}`
                    : `${listing.department} ${listing.seller_dept} ${listing.seller_name}`}
                </p>
                {listing.seller_verified && (
                  <p className="flex items-center gap-1 text-xs font-semibold text-[#4A3AFF] mt-0.5">
                    <BadgeCheck className="w-3.5 h-3.5 fill-[#4A3AFF] text-white" />
                    <span>인증된 재학생</span>
                  </p>
                )}
              </div>
            </div>

            <div className="px-2.5 py-1.5 rounded-full bg-[#EEF0FF] text-[#4A3AFF] text-xs font-bold flex items-center gap-1 shrink-0 tabular-nums">
              <Star className="w-3.5 h-3.5 fill-[#4A3AFF]" />
              <span>
                {mannerGrade} ({listing.seller_manner_score.toFixed(2)}/4.5)
              </span>
            </div>
          </div>

          {/* Urgency Notice Banner */}
          <div className="rounded-2xl bg-[#FFF3F0] border border-[#FFD8CE] px-3.5 py-3 flex items-start gap-2.5 text-[#B42A0F]">
            <Zap className="w-4 h-4 fill-[#D9381E] text-[#D9381E] shrink-0 mt-0.5" />
            <p className="text-[12.5px] font-bold leading-snug">
              {listing.urgency_badge && listing.urgency_badge.length > 15
                ? listing.urgency_badge
                : `현재 ${Math.max(2, listing.chat_count)}명의 학우가 채팅 중! 캠퍼스 공강 시간 직거래가 가장 빠릅니다.`}
            </p>
          </div>

          {/* Title, Category & Description */}
          <div className="space-y-2.5 pt-1">
            <div className="flex items-center gap-2">
              {listing.status !== '판매중' && (
                <span className="px-2 py-0.5 rounded-md bg-[#EEF0FF] text-[#4A3AFF] text-xs font-bold">
                  {listing.status}
                </span>
              )}
              <h1 className="text-[20px] sm:text-[22px] font-extrabold text-[#111827] leading-snug text-balance">
                {listing.title}
              </h1>
            </div>

            <p className="text-[12.5px] text-slate-400 font-medium">
              {listing.category} · {formatRelativeTime(listing.created_at)} 끌어올림
              {listing.allow_price_offer ? ' · 가격 제안 가능' : ''}
            </p>

            <p className="text-[14.5px] text-slate-700 leading-[1.65] whitespace-pre-line pt-1">
              {listing.description}
            </p>
          </div>

          {/* Recommended Safe Trade Zones Card */}
          <div className="rounded-2xl bg-[#F8F9FD] border border-slate-200/75 p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <Shield className="w-4 h-4 text-[#4A3AFF] fill-[#4A3AFF]/15" />
                <h2 className="text-[13.5px] font-bold text-slate-900">
                  캠퍼스 안심 직거래 추천 구역
                </h2>
              </div>
              <span className="text-xs font-bold text-[#4A3AFF]">CCTV 운영</span>
            </div>

            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
              {zoneOptions.map((zone) => {
                const active = selectedZone === zone;
                return (
                  <button
                    key={zone}
                    type="button"
                    onClick={() => setSelectedZone(zone)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-[12.5px] font-bold whitespace-nowrap shrink-0 transition-all ${
                      active
                        ? 'bg-[#4A3AFF] text-white shadow-xs'
                        : 'bg-white text-slate-700 border border-slate-200 hover:border-[#4A3AFF]/40'
                    }`}
                  >
                    {active ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-white shrink-0" />
                    ) : (
                      <span className="w-3.5 h-3.5 rounded-full border border-slate-400 shrink-0" />
                    )}
                    <span>{zone}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Sticky Reservation Bar */}
      <div className="fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/80">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => onToggleLike(listing.id)}
              className="flex flex-col items-center justify-center min-w-[40px] py-0.5 text-slate-600 hover:text-[#D9381E] transition-colors"
              aria-label="찜하기"
            >
              <Heart
                className={`w-5 h-5 ${
                  isLiked ? 'text-[#D9381E] fill-[#D9381E]' : 'text-slate-400'
                }`}
              />
              <span className="text-[11px] font-bold tabular-nums mt-0.5">
                {listing.likes_count}
              </span>
            </button>

            <div className="h-8 w-px bg-slate-200 shrink-0" />

            <div className="min-w-0">
              <p className="text-[19px] font-extrabold text-[#111827] leading-tight tabular-nums truncate">
                {formatKrw(listing.price_krw, listing.is_free)}
              </p>
              <p className="text-[11px] text-slate-500 font-medium">직거래 가격</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onBookMeeting(listing, selectedZone)}
            className="h-12 px-5 sm:px-7 rounded-2xl bg-[#C83214] hover:bg-[#B42A0F] active:scale-[0.98] text-white text-[14.5px] font-bold shadow-md shadow-[#C83214]/20 whitespace-nowrap shrink-0 transition-all"
          >
            공강 직거래 예약하기
          </button>
        </div>
      </div>
    </div>
  );
};
