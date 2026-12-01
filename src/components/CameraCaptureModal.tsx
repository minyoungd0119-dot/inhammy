import React, { useEffect, useRef, useState } from 'react';
import { Camera, Image as ImageIcon, RefreshCw, Video, X, Check, AlertCircle } from 'lucide-react';
import { uploadImageToStorage } from '../lib/supabase';

interface CameraCaptureModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImagesReady: (urls: string[]) => void;
  allowMultiple?: boolean;
  maxCount?: number;
  currentCount?: number;
  folder?: 'listings' | 'avatars' | 'chat';
  title?: string;
}

export const CameraCaptureModal: React.FC<CameraCaptureModalProps> = ({
  isOpen,
  onClose,
  onImagesReady,
  allowMultiple = true,
  maxCount = 10,
  currentCount = 0,
  folder = 'listings',
  title = '사진 등록 방법 선택',
}) => {
  const nativeCameraInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [mode, setMode] = useState<'sheet' | 'webcam'>('sheet');
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [webcamError, setWebcamError] = useState<string | null>(null);
  const [capturedDataUrl, setCapturedDataUrl] = useState<string | null>(null);
  const [capturedFile, setCapturedFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const stopWebcam = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  };

  useEffect(() => {
    if (!isOpen) {
      stopWebcam();
      setMode('sheet');
      setWebcamError(null);
      setCapturedDataUrl(null);
      setCapturedFile(null);
      setIsUploading(false);
    }
    return () => stopWebcam();
  }, [isOpen]);

  const startWebcam = async (targetFacing: 'environment' | 'user') => {
    setWebcamError(null);
    setCapturedDataUrl(null);
    setCapturedFile(null);
    stopWebcam();

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setWebcamError('이 브라우저는 실시간 웹캠 API를 지원하지 않습니다. 아래 파일 선택을 이용해 주세요.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: targetFacing }, width: { ideal: 1280 }, height: { ideal: 960 } },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
    } catch {
      setWebcamError('카메라 접근 권한이 없거나 연결된 카메라를 찾을 수 없습니다. 기기 파일 선택으로 업로드할 수 있습니다.');
    }
  };

  const handleOpenWebcam = () => {
    setMode('webcam');
    setTimeout(() => startWebcam(facingMode), 60);
  };

  const handleToggleFacing = () => {
    const next = facingMode === 'environment' ? 'user' : 'environment';
    setFacingMode(next);
    startWebcam(next);
  };

  const handleTakeSnapshot = () => {
    const video = videoRef.current;
    if (!video || !video.videoWidth) return;

    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    const dataUrl = canvas.toDataURL('image/jpeg', 0.88);
    setCapturedDataUrl(dataUrl);
    canvas.toBlob(
      (blob) => {
        if (blob) {
          const file = new File([blob], `camera_${Date.now()}.jpg`, { type: 'image/jpeg' });
          setCapturedFile(file);
        }
      },
      'image/jpeg',
      0.88
    );
  };

  const handleConfirmSnapshot = async () => {
    if (!capturedFile) return;
    setIsUploading(true);
    try {
      const res = await uploadImageToStorage(capturedFile, folder);
      onImagesReady([res.url]);
      onClose();
    } finally {
      setIsUploading(false);
    }
  };

  const handleFilesSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    if (!fileList || fileList.length === 0) return;

    const remaining = Math.max(1, maxCount - currentCount);
    const files = Array.from(fileList).slice(0, allowMultiple ? remaining : 1);

    setIsUploading(true);
    try {
      const uploadedUrls: string[] = [];
      for (const file of files) {
        const res = await uploadImageToStorage(file, folder);
        uploadedUrls.push(res.url);
      }
      if (uploadedUrls.length > 0) {
        onImagesReady(uploadedUrls);
      }
      onClose();
    } finally {
      setIsUploading(false);
      e.target.value = '';
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-xs">
      {/* Hidden native inputs for direct mobile camera & multi-image album */}
      <input
        ref={nativeCameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={handleFilesSelected}
      />
      <input
        ref={galleryInputRef}
        type="file"
        accept="image/*"
        multiple={allowMultiple}
        className="hidden"
        onChange={handleFilesSelected}
      />

      {mode === 'sheet' ? (
        <div className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-5 pb-7 shadow-2xl animate-slide-up">
          <div className="w-10 h-1 bg-slate-200 rounded-full mx-auto mb-4 sm:hidden" />
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-[17px] font-bold text-[#111827]">{title}</h3>
            <button
              type="button"
              onClick={onClose}
              className="w-9 h-9 rounded-full flex items-center justify-center text-slate-500 hover:bg-slate-100"
              aria-label="닫기"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {isUploading ? (
            <div className="py-10 flex flex-col items-center justify-center gap-3">
              <div className="w-9 h-9 border-3 border-[#4A3AFF]/20 border-t-[#4A3AFF] rounded-full animate-spin" />
              <p className="text-sm font-medium text-slate-600">사진을 최적화하여 업로드하는 중입니다...</p>
            </div>
          ) : (
            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() => nativeCameraInputRef.current?.click()}
                className="w-full flex items-center gap-3.5 p-4 rounded-2xl border border-slate-200 hover:border-[#4A3AFF]/40 hover:bg-[#4A3AFF]/[0.03] transition-colors text-left"
              >
                <div className="w-11 h-11 rounded-xl bg-[#4A3AFF]/10 text-[#4A3AFF] flex items-center justify-center shrink-0">
                  <Camera className="w-5 h-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[15px] font-semibold text-slate-900">카메라로 바로 촬영</p>
                  <p className="text-xs text-slate-500 mt-0.5">스마트폰 기본 카메라를 실행해 즉시 촬영합니다</p>
                </div>
              </button>

              <button
                type="button"
                onClick={handleOpenWebcam}
                className="w-full flex items-center gap-3.5 p-4 rounded-2xl border border-slate-200 hover:border-[#4A3AFF]/40 hover:bg-[#4A3AFF]/[0.03] transition-colors text-left"
              >
                <div className="w-11 h-11 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                  <Video className="w-5 h-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[15px] font-semibold text-slate-900">실시간 웹캠 촬영 (PC/브라우저)</p>
                  <p className="text-xs text-slate-500 mt-0.5">브라우저 카메라 화면을 보며 바로 촬영합니다</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => galleryInputRef.current?.click()}
                className="w-full flex items-center gap-3.5 p-4 rounded-2xl border border-slate-200 hover:border-[#4A3AFF]/40 hover:bg-[#4A3AFF]/[0.03] transition-colors text-left"
              >
                <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                  <ImageIcon className="w-5 h-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[15px] font-semibold text-slate-900">
                    {allowMultiple ? '앨범에서 사진 여러 장 선택' : '앨범에서 사진 선택'}
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {allowMultiple
                      ? `최대 ${maxCount}장까지 등록 가능 (현재 ${currentCount}장)`
                      : '기기에 저장된 사진 파일을 불러옵니다'}
                  </p>
                </div>
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="w-full max-w-md bg-slate-950 text-white rounded-t-3xl sm:rounded-3xl overflow-hidden shadow-2xl animate-slide-up">
          <div className="flex items-center justify-between px-4 py-3.5 border-b border-white/10">
            <button
              type="button"
              onClick={() => {
                stopWebcam();
                setMode('sheet');
              }}
              className="text-sm font-medium text-slate-300 hover:text-white px-2 py-1"
            >
              뒤로
            </button>
            <span className="text-sm font-semibold">실시간 카메라 촬영</span>
            <button
              type="button"
              onClick={handleToggleFacing}
              className="w-9 h-9 rounded-full flex items-center justify-center text-slate-300 hover:bg-white/10"
              title="전/후면 카메라 전환"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>

          <div className="relative aspect-[4/3] bg-black flex items-center justify-center overflow-hidden">
            {webcamError ? (
              <div className="p-6 text-center space-y-3">
                <AlertCircle className="w-10 h-10 text-amber-400 mx-auto" />
                <p className="text-sm text-slate-200 leading-relaxed">{webcamError}</p>
                <button
                  type="button"
                  onClick={() => galleryInputRef.current?.click()}
                  className="px-4 py-2.5 rounded-xl bg-[#4A3AFF] text-white text-sm font-semibold"
                >
                  파일/앨범에서 선택하기
                </button>
              </div>
            ) : capturedDataUrl ? (
              <img src={capturedDataUrl} alt="촬영된 사진 미리보기" className="w-full h-full object-contain" />
            ) : (
              <video ref={videoRef} playsInline muted className="w-full h-full object-cover" />
            )}
          </div>

          <div className="p-5 flex items-center justify-center gap-4 bg-slate-950">
            {capturedDataUrl ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setCapturedDataUrl(null);
                    setCapturedFile(null);
                  }}
                  className="flex-1 h-12 rounded-xl border border-white/20 text-sm font-semibold text-white hover:bg-white/10"
                >
                  다시 찍기
                </button>
                <button
                  type="button"
                  disabled={isUploading}
                  onClick={handleConfirmSnapshot}
                  className="flex-1 h-12 rounded-xl bg-[#4A3AFF] text-sm font-semibold text-white flex items-center justify-center gap-2 hover:bg-[#3D2EE5] disabled:opacity-60"
                >
                  <Check className="w-4 h-4" />
                  {isUploading ? '업로드 중...' : '이 사진 사용하기'}
                </button>
              </>
            ) : (
              <button
                type="button"
                disabled={Boolean(webcamError)}
                onClick={handleTakeSnapshot}
                className="w-16 h-16 rounded-full border-4 border-white flex items-center justify-center disabled:opacity-40 active:scale-95 transition-transform"
                aria-label="사진 촬영"
              >
                <div className="w-12 h-12 rounded-full bg-white" />
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
