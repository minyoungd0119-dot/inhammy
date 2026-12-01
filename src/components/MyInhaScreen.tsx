import React, { useState } from 'react';
import {
  Archive,
  Camera,
  Check,
  Handshake,
  MapPin,
  MessageSquareText,
  Settings,
  Share2,
  ShieldCheck,
  Star,
  ThumbsUp,
  X,
} from 'lucide-react';
import { DEPARTMENTS } from '../data/seedData';
import { Listing, ListingStatus, TradeReview, UserProfile } from '../types/market';
import { CameraCaptureModal } from './CameraCaptureModal';
import { formatKrw } from './HomeMarketScreen';

interface MyInhaScreenProps {
  profile: UserProfile;
  myListings: Listing[];
  likedListings: Listing[];
  reviews: TradeReview[];
  onUpdateProfile: (patch: Partial<UserProfile>) => void;
  onSelectListing: (listing: Listing) => void;
  onChangeListingStatus: (listingId: string, status: ListingStatus) => void;
  onOpenSupabaseSettings: () => void;
  onLogoutToOnboarding: () => void;
}

export const MyInhaScreen: React.FC<MyInhaScreenProps> = ({
  profile,
  myListings,
  likedListings,
  reviews,
  onUpdateProfile,
  onSelectListing,
  onChangeListingStatus,
  onOpenSupabaseSettings,
  onLogoutToOnboarding,
}) => {
  const [activeTab, setActiveTab] = useState<'selling' | 'completed' | 'reviews' | 'liked'>('completed');
  const [avatarModalOpen, setAvatarModalOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [shareToast, setShareToast] = useState(false);

  // Edit profile form
  const [editName, setEditName] = useState(profile.name);
  const [editDept, setEditDept] = useState(profile.department);
  const [editGrade, setEditGrade] = useState(profile.grade_year);
  const [editLocation, setEditLocation] = useState(profile.location_text);

  const sellingItems = myListings.filter((l) => l.status !== '거래완료');
  const completedItems = myListings.filter((l) => l.status === '거래완료');

  const circleRadius = 30;
  const circleCircumference = 2 * Math.PI * circleRadius;
  const strokeDashoffset =
    circleCircumference - (profile.manner_percent / 100) * circleCircumference;

  const renderPraiseIcon = (icon: string) => {
    switch (icon) {
      case 'thumbs':
        return <ThumbsUp className="w-3.5 h-3.5 text-[#4A3AFF]" />;
      case 'box':
        return <Archive className="w-3.5 h-3.5 text-[#4A3AFF]" />;
      case 'chat':
        return <MessageSquareText className="w-3.5 h-3.5 text-[#4A3AFF]" />;
      default:
        return <Handshake className="w-3.5 h-3.5 text-[#4A3AFF]" />;
    }
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile({
      name: editName.trim() || profile.name,
      department: editDept,
      grade_year: editGrade.trim() || profile.grade_year,
      location_text: editLocation.trim() || profile.location_text,
    });
    setSettingsOpen(false);
  };

  const handleShareProfile = async () => {
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(`${profile.name} (${profile.department} ${profile.grade_year}) - 매너학점 ${profile.manner_score}/4.5`);
      }
    } catch {
      // ignore
    }
    setShareToast(true);
    setTimeout(() => setShareToast(false), 2000);
  };

  const displayedList =
    activeTab === 'selling'
      ? sellingItems
      : activeTab === 'completed'
      ? completedItems
      : activeTab === 'liked'
      ? likedListings
      : [];

  return (
    <div className="min-h-full bg-[#F6F7FB] pb-24">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-100">
        <div className="max-w-3xl mx-auto px-4 h-14 flex items-center justify-between">
          <h1 className="text-[18px] font-extrabold text-[#111827]">내 프로필</h1>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={handleShareProfile}
              className="w-9 h-9 rounded-full flex items-center justify-center text-slate-700 hover:bg-slate-100"
              aria-label="프로필 공유"
            >
              <Share2 className="w-4.5 h-4.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                setEditName(profile.name);
                setEditDept(profile.department);
                setEditGrade(profile.grade_year);
                setEditLocation(profile.location_text);
                setSettingsOpen(true);
              }}
              className="w-9 h-9 rounded-full flex items-center justify-center text-slate-700 hover:bg-slate-100"
              aria-label="설정"
            >
              <Settings className="w-4.5 h-4.5" />
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-3xl mx-auto px-4 pt-4 space-y-4">
        {shareToast && (
          <div className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold text-center animate-slide-up">
            프로필 정보가 클립보드에 복사되었습니다.
          </div>
        )}

        {/* Profile Identity Card */}
        <section className="bg-white rounded-3xl p-4 sm:p-5 border border-slate-200/70 shadow-2xs space-y-4">
          <div className="flex items-center gap-4">
            <div className="relative shrink-0">
              <div className="w-18 h-18 rounded-full bg-[#F4F6FB] border border-slate-200 overflow-hidden flex items-center justify-center text-xl font-extrabold text-[#4A3AFF]">
                {profile.avatar_url ? (
                  <img
                    src={profile.avatar_url}
                    alt={profile.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  profile.name.slice(0, 1)
                )}
              </div>
              <button
                type="button"
                onClick={() => setAvatarModalOpen(true)}
                className="absolute -bottom-0.5 -right-0.5 w-7 h-7 rounded-full bg-white border border-slate-200 shadow-xs flex items-center justify-center text-slate-600 hover:text-[#4A3AFF]"
                aria-label="프로필 사진 변경"
              >
                <Camera className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="min-w-0">
              <h2 className="text-[18px] font-extrabold text-[#111827] truncate">
                {profile.name} ({profile.department} {profile.grade_year})
              </h2>
              <p className="flex items-center gap-1 text-[12.5px] text-slate-500 mt-1">
                <MapPin className="w-3.5 h-3.5 text-[#4A3AFF] shrink-0" />
                <span className="truncate">{profile.location_text}</span>
              </p>
            </div>
          </div>

          <div className="rounded-2xl bg-[#EEF0FF] px-3.5 py-2.5 flex items-center gap-2 text-[#4A3AFF]">
            <ShieldCheck className="w-4 h-4 fill-[#4A3AFF] text-white shrink-0" />
            <span className="text-[12.5px] font-bold">
              인하공전 웹메일 & 모바일 학생증 2중 인증 완료
            </span>
          </div>
        </section>

        {/* Campus Manner Score Card */}
        <section className="bg-white rounded-3xl p-4 sm:p-5 border border-slate-200/70 shadow-2xs space-y-4">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1">
              <p className="text-[13px] font-semibold text-slate-500">캠퍼스 매너 학점</p>
              <div className="flex items-center gap-2">
                <span className="text-[28px] font-black text-[#111827] tracking-tight tabular-nums leading-none">
                  {profile.manner_score.toFixed(2)} / 4.5
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-[#4A3AFF] text-white text-xs font-extrabold">
                  {profile.manner_grade}
                </span>
              </div>
              <p className="text-[12.5px] font-bold text-[#4A3AFF] pt-0.5">
                상위 2% 모범 거래 학우예요!
              </p>
            </div>

            {/* Circular Gauge */}
            <div className="relative w-18 h-18 shrink-0 flex items-center justify-center">
              <svg className="w-18 h-18 -rotate-90" viewBox="0 0 72 72">
                <circle
                  cx="36"
                  cy="36"
                  r={circleRadius}
                  stroke="#EEF0FF"
                  strokeWidth="6"
                  fill="none"
                />
                <circle
                  cx="36"
                  cy="36"
                  r={circleRadius}
                  stroke="#4A3AFF"
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeDasharray={circleCircumference}
                  strokeDashoffset={strokeDashoffset}
                  fill="none"
                />
              </svg>
              <span className="absolute text-[13px] font-extrabold text-[#4A3AFF] tabular-nums">
                {profile.manner_percent}%
              </span>
            </div>
          </div>

          {/* Praise Tags */}
          <div className="flex flex-col items-start gap-2 pt-1">
            {profile.praise_tags.map((tag) => (
              <div
                key={tag.id}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#F4F6FB] border border-slate-200/60 text-[12px] font-bold text-slate-700"
              >
                {renderPraiseIcon(tag.icon)}
                <span>
                  {tag.label} ({tag.count})
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Summary Stats Bar */}
        <section className="bg-white rounded-3xl border border-slate-200/70 shadow-2xs grid grid-cols-3 divide-x divide-slate-100">
          <button
            type="button"
            onClick={() => setActiveTab('selling')}
            className="py-4 text-center hover:bg-slate-50 rounded-l-3xl transition-colors"
          >
            <p className="text-[17px] font-extrabold text-[#111827] tabular-nums">
              {profile.sales_count}건
            </p>
            <p className="text-[12px] text-slate-500 mt-0.5">판매내역</p>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('completed')}
            className="py-4 text-center hover:bg-slate-50 transition-colors"
          >
            <p className="text-[17px] font-extrabold text-[#111827] tabular-nums">
              {profile.purchase_count}건
            </p>
            <p className="text-[12px] text-slate-500 mt-0.5">구매내역</p>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('liked')}
            className="py-4 text-center hover:bg-slate-50 rounded-r-3xl transition-colors"
          >
            <p className="text-[17px] font-extrabold text-[#111827] tabular-nums">
              {likedListings.length}개
            </p>
            <p className="text-[12px] text-slate-500 mt-0.5">찜한 물품</p>
          </button>
        </section>

        {/* Trade History & Reviews Card */}
        <section className="bg-white rounded-3xl border border-slate-200/70 shadow-2xs overflow-hidden">
          <div className="grid grid-cols-3 border-b border-slate-100">
            <button
              type="button"
              onClick={() => setActiveTab('selling')}
              className={`py-3.5 text-[13px] font-bold transition-colors border-b-2 ${
                activeTab === 'selling'
                  ? 'text-[#4A3AFF] border-[#4A3AFF]'
                  : 'text-slate-500 border-transparent hover:text-slate-800'
              }`}
            >
              판매중 ({sellingItems.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('completed')}
              className={`py-3.5 text-[13px] font-bold transition-colors border-b-2 ${
                activeTab === 'completed'
                  ? 'text-[#4A3AFF] border-[#4A3AFF]'
                  : 'text-slate-500 border-transparent hover:text-slate-800'
              }`}
            >
              거래완료 ({completedItems.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('reviews')}
              className={`py-3.5 text-[13px] font-bold transition-colors border-b-2 ${
                activeTab === 'reviews'
                  ? 'text-[#4A3AFF] border-[#4A3AFF]'
                  : 'text-slate-500 border-transparent hover:text-slate-800'
              }`}
            >
              받은 거래 후기
            </button>
          </div>

          <div className="divide-y divide-slate-100">
            {activeTab === 'reviews' ? (
              reviews.map((rev) => (
                <div key={rev.id} className="p-4 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[13.5px] font-bold text-slate-900">
                      {rev.reviewer_name}{' '}
                      <span className="text-xs font-medium text-slate-400">
                        · {rev.reviewer_dept}
                      </span>
                    </span>
                    <span className="inline-flex items-center gap-0.5 text-xs font-bold text-[#4A3AFF] tabular-nums">
                      <Star className="w-3.5 h-3.5 fill-[#4A3AFF]" /> {rev.rating.toFixed(1)}
                    </span>
                  </div>
                  <p className="text-[13px] text-slate-700 leading-relaxed">{rev.comment}</p>
                  <p className="text-[11px] text-slate-400">
                    거래 물품: {rev.item_title} · {rev.created_at}
                  </p>
                </div>
              ))
            ) : displayedList.length === 0 ? (
              <div className="py-10 text-center text-xs text-slate-400">
                해당 내역이 아직 없습니다.
              </div>
            ) : (
              displayedList.map((item) => (
                <div
                  key={item.id}
                  onClick={() => onSelectListing(item)}
                  className="p-4 flex items-center gap-3.5 hover:bg-slate-50/80 cursor-pointer transition-colors"
                >
                  <div className="w-16 h-16 rounded-2xl bg-slate-100 border border-slate-200/70 overflow-hidden shrink-0">
                    {item.image_url ? (
                      <img
                        src={item.image_url}
                        alt={item.title}
                        className="w-full h-full object-cover"
                      />
                    ) : null}
                  </div>
                  <div className="flex-1 min-w-0 space-y-1.5">
                    <p className="text-[14px] font-bold text-[#111827] truncate">{item.title}</p>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className={`px-2 py-0.5 rounded-md text-[11px] font-bold ${
                          item.status === '거래완료'
                            ? 'bg-slate-100 text-slate-500'
                            : item.status === '예약중'
                            ? 'bg-[#EEF0FF] text-[#4A3AFF]'
                            : 'bg-emerald-50 text-emerald-700'
                        }`}
                      >
                        {item.status}
                      </span>
                      <span className="text-[15px] font-extrabold text-[#111827] tabular-nums">
                        {formatKrw(item.price_krw, item.is_free)}
                      </span>
                    </div>
                  </div>

                  {activeTab !== 'liked' && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        const nextStatus: ListingStatus =
                          item.status === '판매중'
                            ? '예약중'
                            : item.status === '예약중'
                            ? '거래완료'
                            : '판매중';
                        onChangeListingStatus(item.id, nextStatus);
                      }}
                      className="px-2.5 py-1.5 rounded-xl border border-slate-200 bg-white hover:border-[#4A3AFF] text-[11px] font-bold text-slate-600 hover:text-[#4A3AFF] whitespace-nowrap shrink-0"
                    >
                      상태 전환
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        </section>
      </div>

      {/* Avatar Camera / Gallery Modal */}
      <CameraCaptureModal
        isOpen={avatarModalOpen}
        onClose={() => setAvatarModalOpen(false)}
        onImagesReady={(urls) => {
          if (urls[0]) onUpdateProfile({ avatar_url: urls[0] });
        }}
        allowMultiple={false}
        folder="avatars"
        title="프로필 사진 촬영 / 변경"
      />

      {/* Profile Settings & Supabase Config Modal */}
      {settingsOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 p-0 sm:p-4">
          <div className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-5 space-y-4 shadow-2xl animate-slide-up">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-slate-900">프로필 및 계정 설정</h3>
              <button
                type="button"
                onClick={() => setSettingsOpen(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveSettings} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">이름</label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#4A3AFF]"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">학과</label>
                  <select
                    value={editDept}
                    onChange={(e) => setEditDept(e.target.value)}
                    className="w-full h-11 px-3 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:border-[#4A3AFF]"
                  >
                    {DEPARTMENTS.slice(1).map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">학번</label>
                  <input
                    type="text"
                    value={editGrade}
                    onChange={(e) => setEditGrade(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#4A3AFF]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">캠퍼스/거주 정보</label>
                <input
                  type="text"
                  value={editLocation}
                  onChange={(e) => setEditLocation(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#4A3AFF]"
                />
              </div>

              <button
                type="submit"
                className="w-full h-11 rounded-xl bg-[#4A3AFF] text-white text-sm font-bold flex items-center justify-center gap-1.5"
              >
                <Check className="w-4 h-4" />
                프로필 저장
              </button>
            </form>

            <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => {
                  setSettingsOpen(false);
                  onOpenSupabaseSettings();
                }}
                className="flex-1 h-10 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700"
              >
                Supabase 연동 설정
              </button>
              <button
                type="button"
                onClick={() => {
                  setSettingsOpen(false);
                  onLogoutToOnboarding();
                }}
                className="h-10 px-4 rounded-xl border border-red-200 text-xs font-bold text-[#C83214] hover:bg-red-50"
              >
                학우 인증 화면
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
