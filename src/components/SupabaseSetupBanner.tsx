import React, { useState } from 'react';
import { Check, Copy, Database, ExternalLink, X } from 'lucide-react';
import {
  clearRuntimeSupabaseConfig,
  getEffectiveSupabaseConfig,
  saveRuntimeSupabaseConfig,
  SUPABASE_SCHEMA_SQL,
} from '../lib/supabase';

interface SupabaseSetupBannerProps {
  onConfigChanged: () => void;
  externalModalOpen?: boolean;
  onCloseExternalModal?: () => void;
}

export const SupabaseSetupBanner: React.FC<SupabaseSetupBannerProps> = ({
  onConfigChanged,
  externalModalOpen = false,
  onCloseExternalModal,
}) => {
  const config = getEffectiveSupabaseConfig();
  const [dismissed, setDismissed] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [urlInput, setUrlInput] = useState(config.isConfigured ? config.url : '');
  const [keyInput, setKeyInput] = useState(config.isConfigured ? config.anonKey : '');
  const [copied, setCopied] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const isModalVisible = modalOpen || externalModalOpen;

  const closeModal = () => {
    setModalOpen(false);
    onCloseExternalModal?.();
  };

  const handleCopySql = async () => {
    try {
      await navigator.clipboard.writeText(SUPABASE_SCHEMA_SQL);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!urlInput.trim().startsWith('http') || keyInput.trim().length < 20) {
      setErrorMsg('유효한 Supabase Project URL(https://...)과 Anon Key를 입력해 주세요.');
      return;
    }
    setErrorMsg('');
    saveRuntimeSupabaseConfig(urlInput, keyInput);
    onConfigChanged();
    closeModal();
  };

  const handleReset = () => {
    clearRuntimeSupabaseConfig();
    setUrlInput('');
    setKeyInput('');
    onConfigChanged();
  };

  return (
    <>
      {!config.isConfigured && !dismissed && (
        <div className="bg-[#EEF0FF] border-b border-[#4A3AFF]/15 px-3.5 py-2 text-xs text-[#2E268A] flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <Database className="w-3.5 h-3.5 text-[#4A3AFF] shrink-0" />
            <p className="truncate">
              <span className="font-semibold">로컬 데모 모드</span> ·{' '}
              <code className="font-mono text-[11px] bg-white/80 px-1 py-0.5 rounded">src/lib/supabase.ts</code>에 키를 입력하면 실시간 DB/스토리지가 연동됩니다.
            </p>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="px-2.5 py-1 rounded-lg bg-[#4A3AFF] text-white font-semibold text-[11px] hover:bg-[#3B2CE0] whitespace-nowrap"
            >
              연동 설정
            </button>
            <button
              type="button"
              onClick={() => setDismissed(true)}
              className="p-1 text-[#4A3AFF]/70 hover:text-[#4A3AFF]"
              aria-label="안내 닫기"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {isModalVisible && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <div className="w-full max-w-lg bg-white rounded-3xl shadow-2xl overflow-hidden animate-slide-up max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Database className="w-5 h-5 text-[#4A3AFF]" />
                <h3 className="text-base font-bold text-slate-900">Supabase 실시간 연동 및 스키마 설정</h3>
              </div>
              <button
                type="button"
                onClick={closeModal}
                className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-5 text-sm">
              <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-3.5 text-xs text-slate-600 leading-relaxed">
                <p className="font-semibold text-slate-800 mb-1">1. 코드에서 직접 설정하거나 아래에 입력해 즉시 테스트할 수 있습니다.</p>
                <p>
                  파일 위치: <code className="font-mono bg-white px-1.5 py-0.5 rounded border border-slate-200">src/lib/supabase.ts</code>
                  <br />
                  상수: <code className="font-mono text-[#4A3AFF]">SUPABASE_URL</code>, <code className="font-mono text-[#4A3AFF]">SUPABASE_ANON_KEY</code>
                </p>
              </div>

              <form onSubmit={handleSave} className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Project URL</label>
                  <input
                    type="url"
                    value={urlInput}
                    onChange={(e) => setUrlInput(e.target.value)}
                    placeholder="https://your-project-id.supabase.co"
                    className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#4A3AFF]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Anon Public Key</label>
                  <input
                    type="text"
                    value={keyInput}
                    onChange={(e) => setKeyInput(e.target.value)}
                    placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                    className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#4A3AFF]"
                  />
                </div>
                {errorMsg && <p className="text-xs text-[#C83214] font-medium">{errorMsg}</p>}
                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="submit"
                    className="flex-1 h-11 rounded-xl bg-[#4A3AFF] text-white font-semibold text-sm hover:bg-[#3B2CE0]"
                  >
                    저장 및 실시간 연동
                  </button>
                  {config.isConfigured && (
                    <button
                      type="button"
                      onClick={handleReset}
                      className="px-3.5 h-11 rounded-xl border border-slate-200 text-slate-600 text-xs font-semibold hover:bg-slate-50"
                    >
                      초기화
                    </button>
                  )}
                </div>
              </form>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-slate-700">2. Supabase SQL Editor용 스키마 & 버킷 SQL</span>
                  <button
                    type="button"
                    onClick={handleCopySql}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    {copied ? '복사됨' : 'SQL 복사'}
                  </button>
                </div>
                <pre className="p-3 rounded-xl bg-slate-900 text-slate-100 text-[11px] font-mono overflow-x-auto max-h-44 leading-relaxed">
                  {SUPABASE_SCHEMA_SQL}
                </pre>
                <p className="text-[11px] text-slate-500 mt-1.5 flex items-center gap-1">
                  <ExternalLink className="w-3 h-3" />
                  <span>테이블: listings, chat_messages, user_profiles · 버킷: listing-images</span>
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
