import React, { useState } from 'react';
import {
  Check,
  CheckCircle2,
  Globe,
  HelpCircle,
  Lock,
  ScanLine,
  ShieldCheck,
  Sparkles,
  Upload,
  X,
} from 'lucide-react';
import { Language } from '../types/market';
import { CameraCaptureModal } from './CameraCaptureModal';

interface OnboardingScreenProps {
  language: Language;
  onToggleLanguage: () => void;
  onAuthenticated: (info: { studentId: string; name: string; department: string }) => void;
}

const COPY = {
  KOR: {
    brand: '인하공전 마켓',
    badge: '인하공업전문대학 전용',
    headline1: '인하공전 학우들만 모인',
    headline2: '100% 안심 캠퍼스 마켓',
    subline: '외부인과 사기 걱정 없는 우리들만의 중고거래 공간',
    tabEmail: '인하공전 웹메일 (@itc.ac.kr)',
    tabOcr: '모바일 학생증 OCR 인증',
    portalLabel: '학교 포털 아이디',
    emailHelper: '인증 메일이 포털 웹메일함으로 즉시 발송됩니다.',
    privacyNote: '개인정보는 학우 인증 후 즉시 마스킹 암호화됩니다.',
    ctaEmail: '인증 메일 받고 바로 시작하기',
    ctaOcr: '학생증 인증 완료하고 바로 시작하기',
    alreadyText: '이미 인증을 완료하셨나요?',
    login: '로그인',
    support: '고객센터 문의',
  },
  ENG: {
    brand: 'InhaTC Market',
    badge: 'Exclusively for InhaTC',
    headline1: '100% Verified Campus Market',
    headline2: 'Only for InhaTC Students',
    subline: 'Safe peer-to-peer trading on campus without external scammers',
    tabEmail: 'InhaTC Webmail (@itc.ac.kr)',
    tabOcr: 'Mobile Student ID OCR',
    portalLabel: 'Student Portal ID',
    emailHelper: 'A verification link is sent immediately to your portal webmail.',
    privacyNote: 'Personal info is masked and encrypted right after verification.',
    ctaEmail: 'Verify Email & Start Now',
    ctaOcr: 'Complete ID Verification & Start',
    alreadyText: 'Already verified?',
    login: 'Log in',
    support: 'Support',
  },
};

export const OnboardingScreen: React.FC<OnboardingScreenProps> = ({
  language,
  onToggleLanguage,
  onAuthenticated,
}) => {
  const t = COPY[language];
  const [authTab, setAuthTab] = useState<'email' | 'ocr'>('email');
  const [studentId, setStudentId] = useState('202245018');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [emailSentToast, setEmailSentToast] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // OCR simulation state
  const [ocrImage, setOcrImage] = useState<string | null>(null);
  const [ocrScanning, setOcrScanning] = useState(false);
  const [ocrResult, setOcrResult] = useState<{
    studentId: string;
    name: string;
    department: string;
    status: string;
  } | null>(null);
  const [cameraModalOpen, setCameraModalOpen] = useState(false);

  // Modals
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [supportModalOpen, setSupportModalOpen] = useState(false);
  const [supportSubmitted, setSupportSubmitted] = useState(false);

  const runOcrSimulation = (previewUrl?: string) => {
    setOcrImage(previewUrl || 'sample');
    setOcrScanning(true);
    setOcrResult(null);
    setErrorMsg('');
    setTimeout(() => {
      setOcrScanning(false);
      setOcrResult({
        studentId: studentId || '202245018',
        name: '김인하',
        department: '항공기계과',
        status: '재학 중',
      });
    }, 1050);
  };

  const handleStart = () => {
    if (authTab === 'email') {
      if (!studentId.trim() || studentId.trim().length < 5) {
        setErrorMsg('학번(포털 아이디)을 올바르게 입력해 주세요.');
        return;
      }
      setErrorMsg('');
      setIsSubmitting(true);
      setEmailSentToast(true);
      setTimeout(() => {
        setIsSubmitting(false);
        onAuthenticated({
          studentId: studentId.trim(),
          name: '김인하',
          department: '항공기계과',
        });
      }, 900);
    } else {
      if (!ocrResult) {
        setErrorMsg('모바일 학생증 이미지를 업로드하거나 샘플 스캔을 진행해 주세요.');
        return;
      }
      setErrorMsg('');
      setIsSubmitting(true);
      setTimeout(() => {
        setIsSubmitting(false);
        onAuthenticated({
          studentId: ocrResult.studentId,
          name: ocrResult.name,
          department: ocrResult.department,
        });
      }, 650);
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F7FB] flex flex-col items-center justify-between px-4 py-4 sm:py-8">
      <div className="w-full max-w-[430px] md:max-w-[460px] flex flex-col flex-1 justify-between">
        {/* Top Header */}
        <header className="flex items-center justify-between py-2">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#4A3AFF] flex items-center justify-center shadow-sm shadow-[#4A3AFF]/25">
              <svg viewBox="0 0 24 24" className="w-5 h-5 text-white" fill="none" stroke="currentColor" strokeWidth="2.2">
                <path d="M22 10v6M2 10l10-5 10 5-10 5z" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M6 12v5c3 3 9 3 12 0v-5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <span className="text-[18px] font-bold tracking-tight text-[#111827]">{t.brand}</span>
          </div>

          <button
            type="button"
            onClick={onToggleLanguage}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-slate-200/80 text-xs font-bold text-slate-700 shadow-2xs hover:bg-slate-50 active:scale-95 transition-all"
          >
            <Globe className="w-3.5 h-3.5 text-[#4A3AFF]" />
            <span>{language}</span>
          </button>
        </header>

        {/* Main Content */}
        <main className="my-auto py-3 space-y-5">
          {/* Campus Illustration Card */}
          <div className="relative bg-white rounded-3xl p-2.5 shadow-sm border border-slate-100 overflow-hidden">
            <div className="relative rounded-2xl overflow-hidden bg-gradient-to-b from-[#EEF2FF] to-[#F8FAFC] aspect-[16/10] flex items-end justify-center">
              <div className="absolute top-3 left-3 z-10 inline-flex items-center gap-1.5 bg-white/95 backdrop-blur-xs px-3 py-1.5 rounded-full shadow-xs border border-slate-100">
                <ShieldCheck className="w-3.5 h-3.5 text-[#4A3AFF]" />
                <span className="text-[11px] font-bold text-slate-800">{t.badge}</span>
              </div>

              {/* Custom Campus Trade Illustration SVG */}
              <svg viewBox="0 0 400 230" className="w-full h-full" preserveAspectRatio="xMidYMax slice">
                {/* Distant city/campus skyline */}
                <rect x="275" y="72" width="38" height="118" rx="4" fill="#DCE4F5" opacity="0.6" />
                <rect x="320" y="95" width="44" height="95" rx="4" fill="#E2E8F0" opacity="0.7" />
                <rect x="24" y="102" width="30" height="88" rx="4" fill="#E2E8F0" opacity="0.6" />

                {/* Main University Building */}
                <rect x="38" y="64" width="132" height="126" rx="6" fill="#CBD5E1" />
                <rect x="44" y="72" width="120" height="118" fill="#E2E8F0" />
                <rect x="54" y="84" width="20" height="18" rx="2" fill="#FFFFFF" />
                <rect x="82" y="84" width="20" height="18" rx="2" fill="#FFFFFF" />
                <rect x="110" y="84" width="20" height="18" rx="2" fill="#FFFFFF" />
                <rect x="138" y="84" width="18" height="18" rx="2" fill="#FFFFFF" />
                <rect x="54" y="110" width="20" height="18" rx="2" fill="#FFFFFF" />
                <rect x="82" y="110" width="20" height="18" rx="2" fill="#FFFFFF" />
                <rect x="110" y="110" width="20" height="18" rx="2" fill="#FFFFFF" />
                <rect x="138" y="110" width="18" height="18" rx="2" fill="#FFFFFF" />
                <rect x="64" y="138" width="54" height="22" rx="4" fill="#334155" />
                <text x="91" y="153" fontSize="9.5" fontWeight="700" fill="#FFFFFF" textAnchor="middle">인하공전</text>

                {/* Paper airplane + dashed flight path */}
                <path d="M180 62 Q212 42 238 28" stroke="#F97316" strokeWidth="2" strokeDasharray="4 4" fill="none" />
                <polygon points="236,24 274,14 252,44 246,31" fill="#4A3AFF" />
                <polygon points="246,31 274,14 252,44" fill="#3728CC" />

                {/* Ground & bushes */}
                <rect x="0" y="190" width="400" height="40" fill="#E2E8F0" />
                <circle cx="42" cy="186" r="18" fill="#818CF8" opacity="0.45" />
                <circle cx="62" cy="188" r="14" fill="#6366F1" opacity="0.45" />
                <circle cx="352" cy="188" r="16" fill="#CBD5E1" />

                {/* Left Student (Blue Hoodie + Backpack) */}
                <rect x="115" y="106" width="18" height="36" rx="7" fill="#FFFFFF" stroke="#64748B" strokeWidth="1.5" />
                <path d="M126 105 Q128 168 134 198 L168 198 L165 108 Z" fill="#4A3AFF" />
                <rect x="136" y="166" width="11" height="48" rx="4" fill="#1E293B" />
                <rect x="150" y="166" width="11" height="48" rx="4" fill="#334155" />
                <circle cx="148" cy="84" r="14" fill="#FDE2C8" />
                <path d="M134 86 Q134 66 150 68 Q162 70 160 94 Q152 80 134 86 Z" fill="#1E293B" />
                {/* Arm holding book */}
                <path d="M160 116 L186 124 L182 135 L154 128 Z" fill="#4A3AFF" />
                {/* Exchanged Orange Textbook */}
                <rect x="180" y="104" width="24" height="32" rx="3" fill="#EA580C" stroke="#9A3412" strokeWidth="1.5" />
                <rect x="184" y="110" width="14" height="4" rx="1" fill="#FFEDD5" />

                {/* Right Student (Denim Jacket + Orange Book) */}
                <rect x="270" y="105" width="16" height="34" rx="6" fill="#1E293B" />
                <path d="M236 104 L274 104 L272 162 L236 162 Z" fill="#3B82F6" />
                <rect x="249" y="104" width="10" height="58" fill="#EA580C" />
                <rect x="240" y="162" width="12" height="52" rx="4" fill="#1E293B" />
                <rect x="256" y="162" width="12" height="52" rx="4" fill="#0F172A" />
                <circle cx="254" cy="82" r="14" fill="#FDE2C8" />
                <path d="M240 80 Q242 64 256 66 Q268 68 268 82 Q256 76 240 80 Z" fill="#1E293B" />
                {/* Arm reaching book */}
                <path d="M238 114 L204 118 L206 128 L238 126 Z" fill="#3B82F6" />
                <rect x="262" y="138" width="18" height="24" rx="3" fill="#EA580C" />
              </svg>
            </div>
          </div>

          {/* Headline */}
          <div className="space-y-2 px-1">
            <h1 className="text-[24px] sm:text-[26px] font-extrabold leading-[1.3] tracking-tight text-[#111827] text-balance">
              {t.headline1}
              <br />
              {t.headline2}
            </h1>
            <p className="flex items-center gap-1.5 text-[13.5px] font-medium text-slate-500">
              <ShieldCheck className="w-4 h-4 text-[#4A3AFF] shrink-0" />
              <span>{t.subline}</span>
            </p>
          </div>

          {/* Verification Card */}
          <div className="bg-white rounded-3xl p-4 shadow-sm border border-slate-200/70 space-y-4">
            {/* Segmented Tab */}
            <div className="grid grid-cols-2 p-1 rounded-2xl bg-[#F1F3F9]">
              <button
                type="button"
                onClick={() => {
                  setAuthTab('email');
                  setErrorMsg('');
                }}
                className={`py-2.5 px-2 rounded-xl text-[12px] font-bold transition-all whitespace-nowrap truncate ${
                  authTab === 'email'
                    ? 'bg-white text-[#4A3AFF] shadow-xs'
                    : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                {t.tabEmail}
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthTab('ocr');
                  setErrorMsg('');
                }}
                className={`py-2.5 px-2 rounded-xl text-[12px] font-bold transition-all whitespace-nowrap truncate ${
                  authTab === 'ocr'
                    ? 'bg-white text-[#4A3AFF] shadow-xs'
                    : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                {t.tabOcr}
              </button>
            </div>

            {authTab === 'email' ? (
              <div className="space-y-3">
                <label className="block text-[13px] font-bold text-slate-800">{t.portalLabel}</label>
                <div className="flex items-center gap-2 h-12 px-3.5 rounded-2xl bg-[#F8FAFC] border border-slate-200 focus-within:border-[#4A3AFF] focus-within:bg-white transition-colors">
                  <input
                    type="text"
                    value={studentId}
                    onChange={(e) => setStudentId(e.target.value)}
                    placeholder="202245018"
                    className="flex-1 min-w-0 bg-transparent text-[15px] font-semibold text-slate-900 tabular-nums focus:outline-none"
                  />
                  {studentId && (
                    <button
                      type="button"
                      onClick={() => setStudentId('')}
                      className="w-6 h-6 rounded-full bg-slate-200/80 hover:bg-slate-300 flex items-center justify-center text-slate-600 shrink-0"
                      aria-label="학번 초기화"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                  <span className="px-2.5 py-1 rounded-xl bg-[#EEF0FF] text-[#4A3AFF] font-mono text-xs font-bold shrink-0">
                    @itc.ac.kr
                  </span>
                </div>
                <p className="text-xs text-slate-500">{t.emailHelper}</p>

                <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-[#F4F6FA] text-xs text-slate-600 font-medium">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{t.privacyNote}</span>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[13px] font-bold text-slate-800">모바일 학생증 스캔</span>
                  <button
                    type="button"
                    onClick={() => runOcrSimulation('sample')}
                    className="text-xs font-semibold text-[#4A3AFF] hover:underline flex items-center gap-1"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    샘플 학생증으로 체험
                  </button>
                </div>

                {!ocrImage ? (
                  <button
                    type="button"
                    onClick={() => setCameraModalOpen(true)}
                    className="w-full py-6 px-4 rounded-2xl border-2 border-dashed border-[#4A3AFF]/30 bg-[#EEF0FF]/40 hover:bg-[#EEF0FF]/70 transition-colors flex flex-col items-center gap-2 text-center"
                  >
                    <div className="w-11 h-11 rounded-2xl bg-[#4A3AFF] text-white flex items-center justify-center shadow-xs">
                      <Upload className="w-5 h-5" />
                    </div>
                    <p className="text-sm font-bold text-slate-800">학생증 캡처 / 카메라 촬영 업로드</p>
                    <p className="text-xs text-slate-500">학번과 학과를 OCR로 자동 추출해 즉시 인증합니다</p>
                  </button>
                ) : (
                  <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3.5 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <ScanLine className={`w-4 h-4 text-[#4A3AFF] ${ocrScanning ? 'animate-pulse' : ''}`} />
                        <span className="text-xs font-bold text-slate-800">
                          {ocrScanning ? '학생증 정보 OCR 판독 중...' : 'OCR 학적 정보 추출 완료'}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setOcrImage(null);
                          setOcrResult(null);
                        }}
                        className="text-xs text-slate-400 hover:text-slate-600"
                      >
                        다시 올리기
                      </button>
                    </div>

                    {ocrResult && (
                      <div className="grid grid-cols-2 gap-2 pt-1 text-xs">
                        <div className="bg-white rounded-xl p-2.5 border border-slate-100">
                          <span className="text-slate-400 block">학번</span>
                          <span className="font-bold text-slate-900 tabular-nums">{ocrResult.studentId}</span>
                        </div>
                        <div className="bg-white rounded-xl p-2.5 border border-slate-100">
                          <span className="text-slate-400 block">학과</span>
                          <span className="font-bold text-slate-900">{ocrResult.department}</span>
                        </div>
                        <div className="bg-white rounded-xl p-2.5 border border-slate-100">
                          <span className="text-slate-400 block">성명</span>
                          <span className="font-bold text-slate-900">{ocrResult.name}</span>
                        </div>
                        <div className="bg-white rounded-xl p-2.5 border border-slate-100">
                          <span className="text-slate-400 block">학적 상태</span>
                          <span className="font-bold text-emerald-600 flex items-center gap-1">
                            <Check className="w-3.5 h-3.5" /> {ocrResult.status}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {errorMsg && <p className="text-xs font-semibold text-[#C83214]">{errorMsg}</p>}
          </div>
        </main>

        {/* Bottom CTA & Links */}
        <footer className="pt-2 pb-2 space-y-3.5">
          {emailSentToast && (
            <div className="px-4 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold text-center animate-slide-up">
              {studentId}@itc.ac.kr 로 인증 확인 완료! 캠퍼스 마켓으로 이동합니다...
            </div>
          )}

          <button
            type="button"
            disabled={isSubmitting}
            onClick={handleStart}
            className="w-full h-14 rounded-2xl bg-[#C83214] hover:bg-[#B42A0F] active:scale-[0.99] text-white text-[16px] font-bold shadow-md shadow-[#C83214]/20 transition-all disabled:opacity-60"
          >
            {isSubmitting ? '학우 인증 처리 중...' : authTab === 'email' ? t.ctaEmail : t.ctaOcr}
          </button>

          <div className="flex items-center justify-center gap-3 text-[13px] text-slate-500">
            <span>{t.alreadyText}</span>
            <button
              type="button"
              onClick={() => setLoginModalOpen(true)}
              className="font-bold text-[#4A3AFF] underline underline-offset-4"
            >
              {t.login}
            </button>
            <span className="text-slate-300">|</span>
            <button
              type="button"
              onClick={() => setSupportModalOpen(true)}
              className="font-medium text-slate-600 hover:text-slate-900"
            >
              {t.support}
            </button>
          </div>
        </footer>
      </div>

      {/* Camera Modal for OCR ID */}
      <CameraCaptureModal
        isOpen={cameraModalOpen}
        onClose={() => setCameraModalOpen(false)}
        onImagesReady={(urls) => {
          if (urls[0]) runOcrSimulation(urls[0]);
        }}
        allowMultiple={false}
        folder="avatars"
        title="모바일 학생증 촬영 / 선택"
      />

      {/* Quick Login Modal */}
      {loginModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-sm bg-white rounded-3xl p-5 shadow-2xl space-y-4 animate-slide-up">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Lock className="w-4 h-4 text-[#4A3AFF]" />
                <h3 className="text-base font-bold text-slate-900">기존 학우 빠른 로그인</h3>
              </div>
              <button
                type="button"
                onClick={() => setLoginModalOpen(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              이전에 @itc.ac.kr 웹메일 또는 학생증 인증을 완료한 학우 계정으로 바로 로그인합니다.
            </p>
            <div className="p-3 rounded-2xl bg-[#EEF0FF]/70 border border-[#4A3AFF]/15 flex items-center justify-between">
              <div>
                <p className="text-sm font-bold text-slate-900">김인하 (항공기계과 23학번)</p>
                <p className="text-xs text-[#4A3AFF] font-mono">202245018@itc.ac.kr</p>
              </div>
              <span className="px-2 py-0.5 rounded-full bg-white text-[11px] font-bold text-emerald-600">인증됨</span>
            </div>
            <button
              type="button"
              onClick={() => {
                setLoginModalOpen(false);
                onAuthenticated({ studentId: '202245018', name: '김인하', department: '항공기계과' });
              }}
              className="w-full h-12 rounded-xl bg-[#4A3AFF] text-white text-sm font-bold hover:bg-[#3B2CE0]"
            >
              이 계정으로 로그인하기
            </button>
          </div>
        </div>
      )}

      {/* Support Modal */}
      {supportModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-sm bg-white rounded-3xl p-5 shadow-2xl space-y-4 animate-slide-up">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-[#4A3AFF]" />
                <h3 className="text-base font-bold text-slate-900">인하공전 마켓 고객센터</h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSupportModalOpen(false);
                  setSupportSubmitted(false);
                }}
                className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {supportSubmitted ? (
              <div className="py-4 text-center space-y-2">
                <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto" />
                <p className="text-sm font-bold text-slate-900">문의가 정상 접수되었습니다.</p>
                <p className="text-xs text-slate-500">영업시간 기준 1시간 이내에 포털 웹메일로 답변드립니다.</p>
              </div>
            ) : (
              <>
                <textarea
                  rows={3}
                  placeholder="웹메일 인증 메일이 도착하지 않거나 학적 변경이 필요한 경우 내용을 남겨주세요."
                  className="w-full p-3 rounded-2xl border border-slate-200 text-sm focus:outline-none focus:border-[#4A3AFF]"
                />
                <button
                  type="button"
                  onClick={() => setSupportSubmitted(true)}
                  className="w-full h-11 rounded-xl bg-slate-900 text-white text-sm font-bold"
                >
                  문의 접수하기
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
