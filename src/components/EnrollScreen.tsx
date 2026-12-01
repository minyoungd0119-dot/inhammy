import React, { useState } from 'react';
import {
  Camera,
  CheckCircle2,
  ChevronDown,
  Lightbulb,
  Sparkles,
  X,
} from 'lucide-react';
import {
  CAMPUS_ZONES,
  CATEGORY_AVG_PRICES,
  DEPARTMENTS,
  ENROLL_CATEGORIES,
} from '../data/seedData';
import { Listing, UserProfile } from '../types/market';
import { CameraCaptureModal } from './CameraCaptureModal';

interface EnrollScreenProps {
  profile: UserProfile;
  onClose: () => void;
  onSubmitListing: (listing: Omit<Listing, 'id' | 'created_at' | 'chat_count' | 'likes_count'>) => Promise<void> | void;
}

export const EnrollScreen: React.FC<EnrollScreenProps> = ({
  profile,
  onClose,
  onSubmitListing,
}) => {
  const [images, setImages] = useState<string[]>([]);
  const [cameraModalOpen, setCameraModalOpen] = useState(false);

  const [title, setTitle] = useState('');
  const [department, setDepartment] = useState('전체 학과');
  const [category, setCategory] = useState('의류/잡화');
  const [priceInput, setPriceInput] = useState('16,000');
  const [isFree, setIsFree] = useState(false);
  const [allowPriceOffer, setAllowPriceOffer] = useState(true);
  const [description, setDescription] = useState('');
  const [preferredZones, setPreferredZones] = useState<string[]>(['도서관 앞', '7호관 로비']);

  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handlePriceChange = (raw: string) => {
    const digits = raw.replace(/[^0-9]/g, '');
    if (!digits) {
      setPriceInput('');
      return;
    }
    setPriceInput(Number(digits).toLocaleString('ko-KR'));
  };

  const toggleZone = (zone: string) => {
    setPreferredZones((prev) =>
      prev.includes(zone) ? prev.filter((z) => z !== zone) : [...prev, zone]
    );
  };

  const handleSetPrimaryImage = (idx: number) => {
    if (idx === 0) return;
    setImages((prev) => {
      const target = prev[idx];
      const rest = prev.filter((_, i) => i !== idx);
      return [target, ...rest];
    });
  };

  const handleRemoveImage = (idx: number) => {
    setImages((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async () => {
    if (!title.trim()) {
      setErrorMsg('글 제목을 입력해 주세요.');
      return;
    }
    const parsedPrice = isFree ? 0 : Number(priceInput.replace(/[^0-9]/g, '') || '0');
    if (!isFree && parsedPrice <= 0) {
      setErrorMsg('판매 가격을 입력하거나 무료나눔을 선택해 주세요.');
      return;
    }
    if (preferredZones.length === 0) {
      setErrorMsg('선호 거래 장소를 최소 1곳 이상 선택해 주세요.');
      return;
    }

    setErrorMsg('');
    setSubmitting(true);
    try {
      const normalizedCategory =
        category === '전공서적'
          ? '전공서적/교재'
          : category === '실습기자재'
          ? '실습기자재/노트북'
          : category;

      await onSubmitListing({
        title: title.trim(),
        price_krw: parsedPrice,
        is_free: isFree,
        allow_price_offer: allowPriceOffer,
        category: normalizedCategory,
        department: department === '전체 학과' ? profile.department : department,
        description:
          description.trim() ||
          `${profile.department} ${profile.grade_year} 학우가 깨끗하게 사용한 물품입니다. 캠퍼스 공강 직거래 환영합니다!`,
        seller_name: profile.name,
        seller_dept: `${profile.department} ${profile.grade_year}`,
        seller_manner_score: profile.manner_score,
        seller_verified: true,
        campus_zone: preferredZones[0],
        preferred_zones: preferredZones,
        urgency_badge: null,
        status: '판매중',
        image_url: images[0] || null,
        image_urls: images,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F7FB] pb-12">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-100">
        <div className="max-w-2xl mx-auto px-4 h-14 flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 -ml-2 rounded-full flex items-center justify-center text-slate-700 hover:bg-slate-100"
            aria-label="닫기"
          >
            <X className="w-5 h-5" />
          </button>

          <h1 className="text-[17px] font-extrabold text-[#111827]">인하공전 내놓기</h1>

          <button
            type="button"
            disabled={submitting}
            onClick={handleSubmit}
            className="text-[15px] font-extrabold text-[#4A3AFF] hover:text-[#3728CC] disabled:opacity-50 px-2 py-1"
          >
            {submitting ? '등록 중...' : '등록 완료'}
          </button>
        </div>
      </header>

      <div className="max-w-2xl mx-auto px-4 pt-4 space-y-4">
        {/* Tip Banner */}
        <div className="rounded-2xl bg-[#EEF0FF] border border-[#4A3AFF]/15 px-4 py-3 flex items-start gap-2.5 text-[#2E268A]">
          <Lightbulb className="w-4 h-4 text-[#4A3AFF] fill-[#4A3AFF]/20 shrink-0 mt-0.5" />
          <p className="text-[12.5px] font-medium leading-relaxed">
            망설이지 마세요! 이번 학기 인하공전 학우 78%가 안 쓰는 실습 장비를 팔아 평균{' '}
            <span className="font-extrabold">94,000원</span>을 벌었어요.
          </p>
        </div>

        {/* Photo Upload & Camera Slot Row */}
        <div className="flex items-center gap-3 overflow-x-auto no-scrollbar py-1">
          <button
            type="button"
            onClick={() => setCameraModalOpen(true)}
            className="w-20 h-20 rounded-2xl border-2 border-dashed border-slate-300 bg-white hover:border-[#4A3AFF] hover:bg-[#EEF0FF]/30 flex flex-col items-center justify-center gap-1 shrink-0 transition-colors"
          >
            <Camera className="w-6 h-6 text-slate-500" />
            <span className="text-xs font-bold text-slate-500 tabular-nums">
              {images.length}/10
            </span>
          </button>

          {images.map((imgUrl, idx) => (
            <div
              key={`${imgUrl.slice(0, 32)}-${idx}`}
              onClick={() => handleSetPrimaryImage(idx)}
              className="relative w-20 h-20 rounded-2xl bg-white border border-slate-200 overflow-visible shrink-0 cursor-pointer group"
              title="클릭하여 대표 이미지로 설정"
            >
              <img
                src={imgUrl}
                alt={`등록 사진 ${idx + 1}`}
                className="w-full h-full object-cover rounded-2xl"
              />
              {idx === 0 && (
                <span className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded-md bg-slate-900/85 text-white text-[10px] font-bold">
                  대표
                </span>
              )}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleRemoveImage(idx);
                }}
                className="absolute -top-1.5 -right-1.5 w-6 h-6 rounded-full bg-slate-900 text-white flex items-center justify-center shadow-sm hover:bg-[#C83214] transition-colors"
                aria-label="사진 삭제"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>

        {/* Main Listing Form Card */}
        <div className="bg-white rounded-3xl p-4 sm:p-5 border border-slate-200/75 shadow-2xs space-y-5">
          {/* Title */}
          <div className="space-y-1.5">
            <label className="block text-[13px] font-bold text-slate-800">글 제목</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="글 제목 (예: 항공서비스과 면접용 구두 240mm)"
              className="w-full h-12 px-4 rounded-2xl bg-[#F8FAFC] border border-slate-200 text-[14px] text-slate-900 focus:outline-none focus:border-[#4A3AFF] focus:bg-white transition-colors"
            />
          </div>

          {/* Target Department */}
          <div className="space-y-1.5">
            <label className="block text-[13px] font-bold text-slate-800">거래 희망 학과</label>
            <div className="relative">
              <select
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full h-12 pl-4 pr-10 rounded-2xl bg-[#F8FAFC] border border-slate-200 text-[14px] text-slate-800 appearance-none focus:outline-none focus:border-[#4A3AFF] focus:bg-white transition-colors"
              >
                <option value="전체 학과">거래 희망 학과 선택 (예: 항공운항과 / 전체 대상)</option>
                {DEPARTMENTS.slice(1).map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 text-slate-500 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          {/* Category */}
          <div className="space-y-2">
            <label className="block text-[13px] font-bold text-slate-800">카테고리</label>
            <div className="flex flex-wrap gap-2">
              {ENROLL_CATEGORIES.map((cat) => {
                const active = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`px-3.5 py-2 rounded-full text-[13px] font-bold transition-all ${
                      active
                        ? 'bg-[#4A3AFF] text-white shadow-xs'
                        : 'bg-white text-slate-700 border border-slate-200 hover:border-[#4A3AFF]/40'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Price */}
          <div className="space-y-2.5">
            <label className="block text-[13px] font-bold text-slate-800">판매 가격</label>
            <div className="flex items-center gap-2 h-12 px-4 rounded-2xl bg-[#F8FAFC] border border-slate-200 focus-within:border-[#4A3AFF] focus-within:bg-white">
              <span className="text-base font-extrabold text-slate-800">₩</span>
              <input
                type="text"
                inputMode="numeric"
                disabled={isFree}
                value={isFree ? '0' : priceInput}
                onChange={(e) => handlePriceChange(e.target.value)}
                placeholder="16,000"
                className="flex-1 bg-transparent text-[15px] font-bold text-slate-900 tabular-nums focus:outline-none disabled:text-slate-400"
              />
            </div>

            <div className="flex items-center justify-between pt-0.5">
              <button
                type="button"
                onClick={() => setIsFree((prev) => !prev)}
                className="inline-flex items-center gap-2 text-[13px] font-semibold text-slate-600"
              >
                <span
                  className={`w-4 h-4 rounded-full border flex items-center justify-center transition-colors ${
                    isFree
                      ? 'border-[#4A3AFF] bg-[#4A3AFF]'
                      : 'border-slate-300 bg-white'
                  }`}
                >
                  {isFree && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                </span>
                <span>무료나눔</span>
              </button>

              <div className="flex items-center gap-2.5">
                <span className="text-[13px] font-bold text-slate-800">가격 제안 받기</span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={allowPriceOffer}
                  onClick={() => setAllowPriceOffer((prev) => !prev)}
                  className={`w-12 h-7 rounded-full p-0.5 transition-colors ${
                    allowPriceOffer ? 'bg-[#4A3AFF]' : 'bg-slate-300'
                  }`}
                >
                  <span
                    className={`block w-6 h-6 rounded-full bg-white shadow-xs transition-transform ${
                      allowPriceOffer ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            </div>
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <label className="block text-[13px] font-bold text-slate-800">자세한 설명</label>
            <textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="물품 상태, 사용 학기, 실습 과목명, 거래 희망 장소를 적어주세요."
              className="w-full p-4 rounded-2xl bg-[#F8FAFC] border border-slate-200 text-[13.5px] text-slate-900 leading-relaxed focus:outline-none focus:border-[#4A3AFF] focus:bg-white resize-none"
            />
          </div>
        </div>

        {/* Preferred Campus Trade Locations Card */}
        <div className="bg-white rounded-3xl p-4 sm:p-5 border border-slate-200/75 shadow-2xs space-y-3">
          <h2 className="text-[13.5px] font-bold text-slate-900">
            캠퍼스 내 선호 거래 장소 (복수 선택 가능)
          </h2>
          <div className="flex flex-wrap gap-2">
            {CAMPUS_ZONES.map((zone) => {
              const active = preferredZones.includes(zone);
              return (
                <button
                  key={zone}
                  type="button"
                  onClick={() => toggleZone(zone)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-[12.5px] font-bold transition-all ${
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

        {errorMsg && (
          <p className="text-xs font-bold text-[#C83214] px-1">{errorMsg}</p>
        )}

        {/* Average Campus Price Guide */}
        <div className="flex items-center justify-center gap-2 py-2 text-[13px]">
          <span className="w-7 h-7 rounded-full bg-[#EEF0FF] text-[#4A3AFF] flex items-center justify-center shrink-0">
            <Sparkles className="w-3.5 h-3.5" />
          </span>
          <span className="font-semibold text-slate-700">인하공전 동일 물품 평균 거래가:</span>
          <span className="font-extrabold text-[#4A3AFF] tabular-nums">
            {CATEGORY_AVG_PRICES[category] || '₩15,000 ~ ₩18,000'}
          </span>
        </div>

        {/* Bottom Submit CTA for easy reach */}
        <button
          type="button"
          disabled={submitting}
          onClick={handleSubmit}
          className="w-full h-13 rounded-2xl bg-[#4A3AFF] hover:bg-[#3B2CE0] text-white text-[15px] font-bold shadow-md shadow-[#4A3AFF]/20 transition-all disabled:opacity-60"
        >
          {submitting ? 'Supabase에 등록하는 중...' : '물품 등록 완료하기'}
        </button>
      </div>

      {/* Camera / Multi-Image Picker Modal */}
      <CameraCaptureModal
        isOpen={cameraModalOpen}
        onClose={() => setCameraModalOpen(false)}
        onImagesReady={(newUrls) => {
          setImages((prev) => [...prev, ...newUrls].slice(0, 10));
        }}
        allowMultiple={true}
        maxCount={10}
        currentCount={images.length}
        folder="listings"
        title="물품 사진 촬영 및 앨범 업로드"
      />
    </div>
  );
};
