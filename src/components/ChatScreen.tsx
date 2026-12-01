import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  CalendarClock,
  Camera,
  Check,
  Clock,
  CreditCard,
  MapPin,
  MoreVertical,
  Phone,
  Plus,
  Send,
  ShieldCheck,
  X,
} from 'lucide-react';
import { CAMPUS_ZONES } from '../data/seedData';
import { ChatMessage, ChatRoom } from '../types/market';
import { CameraCaptureModal } from './CameraCaptureModal';
import { formatKrw } from './HomeMarketScreen';

interface ChatScreenProps {
  rooms: ChatRoom[];
  activeRoomId: string;
  messages: ChatMessage[];
  preselectedZone?: string | null;
  onSelectRoom: (roomId: string) => void;
  onBackToHome: () => void;
  onSendMessage: (
    roomId: string,
    payload: {
      message_type: 'text' | 'appointment' | 'image' | 'transfer';
      content: string;
      meta?: ChatMessage['meta'];
    }
  ) => void;
}

export const ChatScreen: React.FC<ChatScreenProps> = ({
  rooms,
  activeRoomId,
  messages,
  preselectedZone,
  onSelectRoom,
  onBackToHome,
  onSendMessage,
}) => {
  const activeRoom = rooms.find((r) => r.room_id === activeRoomId) || rooms[0];
  const roomMessages = messages.filter((m) => m.room_id === activeRoom?.room_id);

  const [inputText, setInputText] = useState('');
  const [showRoomListMobile, setShowRoomListMobile] = useState(false);
  const [attachMenuOpen, setAttachMenuOpen] = useState(false);
  const [cameraModalOpen, setCameraModalOpen] = useState(false);
  const [scheduleModalOpen, setScheduleModalOpen] = useState(false);
  const [transferModalOpen, setTransferModalOpen] = useState(false);
  const [callModalOpen, setCallModalOpen] = useState(false);

  // Schedule builder state
  const [meetingTime, setMeetingTime] = useState('오늘 13:30');
  const [meetingZone, setMeetingZone] = useState(
    preselectedZone || '7호관 종합관 1층 로비'
  );
  const [depositAmount, setDepositAmount] = useState(10000);

  const scrollEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (preselectedZone) {
      setMeetingZone(preselectedZone);
    }
  }, [preselectedZone]);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [roomMessages.length, activeRoom?.room_id]);

  const handleSendText = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || !activeRoom) return;
    onSendMessage(activeRoom.room_id, {
      message_type: 'text',
      content: inputText.trim(),
    });
    setInputText('');
  };

  const handleConfirmSchedule = () => {
    if (!activeRoom) return;
    onSendMessage(activeRoom.room_id, {
      message_type: 'appointment',
      content: `${meetingTime} · ${meetingZone} · 에스크로 보증금 ₩${depositAmount.toLocaleString('ko-KR')} 설정 완료 (노쇼 방지)`,
      meta: {
        time_slot: meetingTime,
        campus_zone: meetingZone,
        deposit_krw: depositAmount,
      },
    });
    setScheduleModalOpen(false);
    setAttachMenuOpen(false);
  };

  const handleSendTransferRequest = () => {
    if (!activeRoom) return;
    onSendMessage(activeRoom.room_id, {
      message_type: 'transfer',
      content: `학우 안심 송금 요청: ${formatKrw(activeRoom.listing_price)} (거래 완료 확인 후 정산)`,
      meta: {
        transfer_amount: activeRoom.listing_price,
      },
    });
    setTransferModalOpen(false);
    setAttachMenuOpen(false);
  };

  const formatMsgTime = (iso: string) => {
    const d = new Date(iso);
    const h = d.getHours();
    const m = String(d.getMinutes()).padStart(2, '0');
    const period = h < 12 ? '오전' : '오후';
    const hour12 = h % 12 === 0 ? 12 : h % 12;
    return `${period} ${hour12}:${m}`;
  };

  if (!activeRoom) {
    return (
      <div className="min-h-screen bg-[#F6F7FB] flex flex-col items-center justify-center p-6 text-center space-y-3 pb-24">
        <p className="text-base font-bold text-slate-800">진행 중인 채팅이 없습니다</p>
        <button
          type="button"
          onClick={onBackToHome}
          className="px-4 py-2 rounded-xl bg-[#4A3AFF] text-white text-sm font-bold"
        >
          마켓 둘러보기
        </button>
      </div>
    );
  }

  return (
    <div className="h-[calc(100vh-64px)] md:h-screen bg-[#F4F6FB] flex flex-col md:flex-row max-w-6xl mx-auto md:py-4 md:px-4 md:gap-4">
      {/* Desktop Chat Room Sidebar */}
      <aside className="hidden md:flex md:w-80 flex-col bg-white rounded-3xl border border-slate-200/70 overflow-hidden shrink-0 shadow-xs">
        <div className="px-4 py-4 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-base font-extrabold text-slate-900">캠퍼스 채팅</h2>
          <span className="text-xs font-bold text-[#4A3AFF] tabular-nums">{rooms.length}개 대화</span>
        </div>
        <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
          {rooms.map((room) => {
            const active = room.room_id === activeRoom.room_id;
            return (
              <button
                key={room.room_id}
                type="button"
                onClick={() => onSelectRoom(room.room_id)}
                className={`w-full text-left p-3.5 flex items-start gap-3 transition-colors ${
                  active ? 'bg-[#EEF0FF]/70' : 'hover:bg-slate-50'
                }`}
              >
                <div className="w-11 h-11 rounded-full bg-[#EEF0FF] text-[#4A3AFF] font-bold flex items-center justify-center shrink-0">
                  {room.partner_name.slice(0, 1)}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[13.5px] font-bold text-slate-900 truncate">
                      {room.partner_name}
                    </span>
                    <span className="text-[11px] text-slate-400 shrink-0">{room.last_time}</span>
                  </div>
                  <p className="text-[11.5px] text-[#4A3AFF] font-medium truncate mt-0.5">
                    {room.listing_title}
                  </p>
                  <p className="text-xs text-slate-500 truncate mt-0.5">{room.last_message}</p>
                </div>
              </button>
            );
          })}
        </div>
      </aside>

      {/* Main Active Chat Window */}
      <div className="flex-1 flex flex-col bg-[#F4F6FB] md:bg-white md:rounded-3xl md:border md:border-slate-200/70 md:shadow-xs overflow-hidden min-h-0">
        {/* Top Chat Partner Header */}
        <header className="bg-white border-b border-slate-100 px-3.5 py-2.5 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={onBackToHome}
              className="w-9 h-9 rounded-full flex items-center justify-center text-slate-700 hover:bg-slate-100 shrink-0"
              aria-label="뒤로가기"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={() => setShowRoomListMobile((prev) => !prev)}
              className="flex items-center gap-2.5 min-w-0 text-left"
            >
              <div className="w-10 h-10 rounded-full bg-[#F1F3F9] border border-slate-200/80 flex items-center justify-center text-slate-700 font-bold shrink-0">
                {activeRoom.partner_name.slice(0, 1)}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-[15px] font-extrabold text-slate-900 truncate">
                    {activeRoom.partner_name}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-[#EEF0FF] text-[#4A3AFF] text-[11px] font-bold shrink-0 tabular-nums">
                    {activeRoom.partner_grade}
                  </span>
                </div>
                <p className="text-[11.5px] text-slate-500 truncate">{activeRoom.partner_dept}</p>
              </div>
            </button>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => setCallModalOpen(true)}
              className="w-9 h-9 rounded-full flex items-center justify-center text-slate-700 hover:bg-slate-100"
              aria-label="안심 전화"
            >
              <Phone className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setShowRoomListMobile((prev) => !prev)}
              className="w-9 h-9 rounded-full flex items-center justify-center text-slate-700 hover:bg-slate-100"
              aria-label="대화방 목록"
            >
              <MoreVertical className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Mobile Room Switcher Dropdown */}
        {showRoomListMobile && (
          <div className="md:hidden bg-white border-b border-slate-200 px-3 py-2 space-y-1 animate-slide-up">
            <p className="text-[11px] font-bold text-slate-400 px-2">다른 채팅방 전환</p>
            {rooms.map((r) => (
              <button
                key={r.room_id}
                type="button"
                onClick={() => {
                  onSelectRoom(r.room_id);
                  setShowRoomListMobile(false);
                }}
                className={`w-full text-left px-3 py-2 rounded-xl text-xs flex items-center justify-between ${
                  r.room_id === activeRoom.room_id
                    ? 'bg-[#EEF0FF] text-[#4A3AFF] font-bold'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                <span className="truncate">{r.partner_name} · {r.listing_title}</span>
                {r.room_id === activeRoom.room_id && <Check className="w-3.5 h-3.5 shrink-0" />}
              </button>
            ))}
          </div>
        )}

        {/* Product Context Strip */}
        <div className="bg-white border-b border-slate-100 px-4 py-2.5 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-xl bg-slate-100 overflow-hidden shrink-0 border border-slate-200/60">
              {activeRoom.listing_image ? (
                <img
                  src={activeRoom.listing_image}
                  alt={activeRoom.listing_title}
                  className="w-full h-full object-cover"
                />
              ) : null}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="px-1.5 py-0.5 rounded-md bg-[#EEF0FF] text-[#4A3AFF] text-[10.5px] font-bold shrink-0">
                  {activeRoom.listing_status}
                </span>
                <p className="text-[13px] font-semibold text-slate-800 truncate">
                  {activeRoom.listing_title}
                </p>
              </div>
              <p className="text-[15px] font-extrabold text-slate-900 tabular-nums mt-0.5">
                {formatKrw(activeRoom.listing_price)}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setTransferModalOpen(true)}
            className="h-9 px-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 whitespace-nowrap shrink-0"
          >
            송금요청
          </button>
        </div>

        {/* Timetable Matching Banner */}
        <div className="bg-[#FFF4F1] border-b border-[#FFE0D6] px-4 py-3 flex flex-col gap-2 shrink-0">
          <div className="flex items-start gap-2 text-[#B42A0F]">
            <Clock className="w-4 h-4 text-[#D9381E] shrink-0 mt-0.5" />
            <p className="text-[12.5px] font-bold leading-snug">
              [공강 시간표 매칭] {activeRoom.matched_slot} 양측 공강 시간 일치! 약속을 잡을까?
            </p>
          </div>
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setScheduleModalOpen(true)}
              className="px-3.5 py-1.5 rounded-full bg-white border border-[#FFBFA8] text-[#C83214] text-xs font-bold hover:bg-[#FFF9F7] shadow-2xs transition-colors"
            >
              공강 시간표로 약속 잡기
            </button>
          </div>
        </div>

        {/* Messages Feed */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
          <div className="flex justify-center">
            <span className="px-3 py-1 rounded-full bg-slate-200/70 text-[11px] font-semibold text-slate-600">
              2026년 11월 24일 (화)
            </span>
          </div>

          {roomMessages.map((msg) => {
            if (msg.message_type === 'appointment') {
              return (
                <div key={msg.id} className="flex justify-center py-1">
                  <div className="w-full max-w-md rounded-2xl bg-[#EEF0FF] border border-[#4A3AFF]/20 px-4 py-3.5 flex items-start gap-2.5 shadow-2xs">
                    <MapPin className="w-4 h-4 text-[#4A3AFF] shrink-0 mt-0.5" />
                    <div className="space-y-1 text-xs">
                      <p className="font-extrabold text-[#4A3AFF]">
                        [캠퍼스 안심 직거래 약속 확정]
                      </p>
                      <p className="font-semibold text-[#2E268A] leading-relaxed">
                        {msg.content}
                      </p>
                    </div>
                  </div>
                </div>
              );
            }

            if (msg.message_type === 'transfer') {
              return (
                <div key={msg.id} className="flex justify-center py-1">
                  <div className="w-full max-w-md rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-3 flex items-center gap-2.5">
                    <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                    <p className="text-xs font-bold text-emerald-800">{msg.content}</p>
                  </div>
                </div>
              );
            }

            if (msg.is_me) {
              return (
                <div key={msg.id} className="flex flex-col items-end gap-1">
                  {msg.message_type === 'image' && msg.meta?.image_url ? (
                    <div className="max-w-[75%] rounded-2xl overflow-hidden border border-[#4A3AFF]/20 shadow-xs bg-white">
                      <img
                        src={msg.meta.image_url}
                        alt="전송된 사진"
                        className="max-h-60 object-cover"
                      />
                    </div>
                  ) : (
                    <div className="max-w-[80%] rounded-2xl rounded-tr-xs bg-[#4A3AFF] text-white px-4 py-3 text-[13.5px] leading-relaxed shadow-xs">
                      {msg.content}
                    </div>
                  )}
                  <span className="text-[11px] text-slate-400 tabular-nums">
                    {formatMsgTime(msg.created_at)} · {msg.is_read ? '읽음' : '전송됨'}
                  </span>
                </div>
              );
            }

            return (
              <div key={msg.id} className="flex items-end gap-2">
                <div className="w-8 h-8 rounded-full bg-white border border-slate-200 flex items-center justify-center text-xs font-bold text-slate-600 shrink-0 mb-4">
                  {msg.sender_name.slice(0, 1)}
                </div>
                <div className="flex flex-col items-start gap-1 max-w-[78%]">
                  {msg.message_type === 'image' && msg.meta?.image_url ? (
                    <div className="rounded-2xl overflow-hidden border border-slate-200 bg-white shadow-2xs">
                      <img
                        src={msg.meta.image_url}
                        alt="상대방 사진"
                        className="max-h-60 object-cover"
                      />
                    </div>
                  ) : (
                    <div className="rounded-2xl rounded-tl-xs bg-white border border-slate-200/80 text-slate-800 px-4 py-3 text-[13.5px] leading-relaxed shadow-2xs">
                      {msg.content}
                    </div>
                  )}
                  <span className="text-[11px] text-slate-400 tabular-nums">
                    {formatMsgTime(msg.created_at)}
                  </span>
                </div>
              </div>
            );
          })}
          <div ref={scrollEndRef} />
        </div>

        {/* Attachment Quick Menu */}
        {attachMenuOpen && (
          <div className="bg-white border-t border-slate-100 px-4 py-3 grid grid-cols-3 gap-2 animate-slide-up">
            <button
              type="button"
              onClick={() => {
                setAttachMenuOpen(false);
                setCameraModalOpen(true);
              }}
              className="flex flex-col items-center gap-1.5 py-2.5 rounded-2xl bg-slate-50 hover:bg-[#EEF0FF] text-slate-700 hover:text-[#4A3AFF] transition-colors"
            >
              <Camera className="w-5 h-5" />
              <span className="text-xs font-bold">사진 촬영/전송</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setAttachMenuOpen(false);
                setScheduleModalOpen(true);
              }}
              className="flex flex-col items-center gap-1.5 py-2.5 rounded-2xl bg-slate-50 hover:bg-[#EEF0FF] text-slate-700 hover:text-[#4A3AFF] transition-colors"
            >
              <CalendarClock className="w-5 h-5" />
              <span className="text-xs font-bold">공강 약속 잡기</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setAttachMenuOpen(false);
                setTransferModalOpen(true);
              }}
              className="flex flex-col items-center gap-1.5 py-2.5 rounded-2xl bg-slate-50 hover:bg-[#EEF0FF] text-slate-700 hover:text-[#4A3AFF] transition-colors"
            >
              <CreditCard className="w-5 h-5" />
              <span className="text-xs font-bold">안심 송금요청</span>
            </button>
          </div>
        )}

        {/* Bottom Message Input Bar */}
        <form
          onSubmit={handleSendText}
          className="bg-white border-t border-slate-100 px-3 py-2.5 flex items-center gap-2 shrink-0"
        >
          <button
            type="button"
            onClick={() => setAttachMenuOpen((prev) => !prev)}
            className="w-10 h-10 rounded-full bg-[#F1F3F9] hover:bg-slate-200 flex items-center justify-center text-slate-600 shrink-0 transition-colors"
            aria-label="첨부 메뉴"
          >
            <Plus className={`w-5 h-5 transition-transform ${attachMenuOpen ? 'rotate-45' : ''}`} />
          </button>

          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="메시지 보내기..."
            className="flex-1 h-10 px-4 rounded-full bg-[#F4F6FB] border border-slate-200/70 text-[13.5px] text-slate-900 focus:outline-none focus:border-[#4A3AFF] focus:bg-white"
          />

          <button
            type="submit"
            disabled={!inputText.trim()}
            className="w-10 h-10 rounded-full bg-[#4A3AFF] hover:bg-[#3B2CE0] disabled:bg-slate-300 text-white flex items-center justify-center shrink-0 transition-colors"
            aria-label="전송"
          >
            <Send className="w-4 h-4 -ml-0.5" />
          </button>
        </form>
      </div>

      {/* Camera / Gallery Upload in Chat */}
      <CameraCaptureModal
        isOpen={cameraModalOpen}
        onClose={() => setCameraModalOpen(false)}
        onImagesReady={(urls) => {
          urls.forEach((url) => {
            onSendMessage(activeRoom.room_id, {
              message_type: 'image',
              content: '사진을 보냈습니다.',
              meta: { image_url: url },
            });
          });
        }}
        allowMultiple={true}
        folder="chat"
        title="채팅 사진 촬영 / 보내기"
      />

      {/* Schedule & Escrow Modal */}
      {scheduleModalOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 p-0 sm:p-4">
          <div className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-5 space-y-4 shadow-2xl animate-slide-up">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-slate-900">공강 시간표 직거래 약속 확정</h3>
              <button
                type="button"
                onClick={() => setScheduleModalOpen(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">일치하는 공강 시간</label>
                <div className="grid grid-cols-2 gap-2">
                  {['오늘 13:30', '오늘 14:15', '내일 11:30', '내일 16:00'].map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => setMeetingTime(slot)}
                      className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition-colors ${
                        meetingTime === slot
                          ? 'bg-[#4A3AFF] text-white border-[#4A3AFF]'
                          : 'bg-slate-50 text-slate-700 border-slate-200'
                      }`}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">캠퍼스 안심 거래 장소</label>
                <select
                  value={meetingZone}
                  onChange={(e) => setMeetingZone(e.target.value)}
                  className="w-full h-11 px-3 rounded-xl border border-slate-200 text-sm font-medium bg-white focus:outline-none focus:border-[#4A3AFF]"
                >
                  <option value="7호관 종합관 1층 로비">7호관 종합관 1층 로비</option>
                  <option value="학생회관 1층 로비 (CCTV 구역)">학생회관 1층 로비 (CCTV 구역)</option>
                  {CAMPUS_ZONES.map((z) => (
                    <option key={z} value={z}>
                      {z}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">노쇼 방지 에스크로 보증금</label>
                <div className="grid grid-cols-3 gap-2">
                  {[0, 5000, 10000].map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => setDepositAmount(amt)}
                      className={`py-2 rounded-xl text-xs font-bold border tabular-nums ${
                        depositAmount === amt
                          ? 'bg-[#EEF0FF] text-[#4A3AFF] border-[#4A3AFF]'
                          : 'bg-white text-slate-600 border-slate-200'
                      }`}
                    >
                      {amt === 0 ? '설정 안 함' : `₩${amt.toLocaleString('ko-KR')}`}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleConfirmSchedule}
              className="w-full h-12 rounded-2xl bg-[#4A3AFF] hover:bg-[#3B2CE0] text-white text-sm font-bold"
            >
              직거래 약속 확정 카드 보내기
            </button>
          </div>
        </div>
      )}

      {/* Transfer Request Modal */}
      {transferModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-sm bg-white rounded-3xl p-5 space-y-4 shadow-2xl animate-slide-up">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">캠퍼스 안심 송금요청</h3>
              <button
                type="button"
                onClick={() => setTransferModalOpen(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 rounded-2xl bg-[#F8F9FD] border border-slate-200 space-y-1">
              <p className="text-xs text-slate-500">요청 금액</p>
              <p className="text-xl font-extrabold text-slate-900 tabular-nums">
                {formatKrw(activeRoom.listing_price)}
              </p>
              <p className="text-[11px] text-[#4A3AFF] font-semibold">
                직거래 현장 확인 후 구매 확정 시 즉시 정산됩니다.
              </p>
            </div>
            <button
              type="button"
              onClick={handleSendTransferRequest}
              className="w-full h-11 rounded-xl bg-[#4A3AFF] text-white text-sm font-bold"
            >
              채팅방에 송금요청 보내기
            </button>
          </div>
        </div>
      )}

      {/* Safe Call Modal */}
      {callModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-sm bg-white rounded-3xl p-5 space-y-4 shadow-2xl text-center animate-slide-up">
            <div className="w-12 h-12 rounded-full bg-[#EEF0FF] text-[#4A3AFF] flex items-center justify-center mx-auto">
              <Phone className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <h3 className="text-base font-bold text-slate-900">안심번호 음성 통화</h3>
              <p className="text-xs text-slate-500">
                실제 전화번호는 노출되지 않으며 050 안심번호로 {activeRoom.partner_name}님에게 연결됩니다.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setCallModalOpen(false)}
              className="w-full h-11 rounded-xl bg-slate-900 text-white text-sm font-bold"
            >
              닫기
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
