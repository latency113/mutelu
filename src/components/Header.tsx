'use client';

import { useEffect, useRef, useState } from 'react';
import { Sparkles, Volume2, VolumeX, Moon, Info, X } from 'lucide-react';
import { soundManager } from '@/lib/sound';

interface HeaderProps {
  onReset?: () => void;
  hasResult?: boolean;
}

export default function Header({ onReset, hasResult }: HeaderProps) {
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [showInfoModal, setShowInfoModal] = useState(false);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const infoTriggerRef = useRef<HTMLButtonElement | null>(null);

  // Close the info dialog on Escape and keep focus inside it while open.
  useEffect(() => {
    if (!showInfoModal) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setShowInfoModal(false);
        infoTriggerRef.current?.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeButtonRef.current?.focus();

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [showInfoModal]);

  const closeInfoModal = () => {
    setShowInfoModal(false);
    infoTriggerRef.current?.focus();
  };

  const toggleSound = () => {
    const nextState = !soundEnabled;
    setSoundEnabled(nextState);
    soundManager.enabled = nextState;
    if (nextState) {
      soundManager.playCardDraw();
    }
  };

  return (
    <>
      <header className="relative z-20 w-full border-b border-purple-900/30 bg-[#0c061e]/70 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 py-3 sm:py-4 flex items-center justify-between">
          {/* Logo & Brand */}
          <button
            type="button"
            onClick={onReset}
            aria-label="MUTELU TAROT — กลับไปเริ่มต้นใหม่"
            className="flex items-center gap-3 cursor-pointer group transition-all rounded-xl focus-visible:outline-amber-400"
          >
            <div className="relative flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-gradient-to-tr from-amber-500/20 via-purple-600/30 to-indigo-500/20 border border-amber-400/40 shadow-[0_0_15px_rgba(245,158,11,0.3)] group-hover:scale-105 transition-transform">
              <Sparkles className="w-5 h-5 text-amber-300 animate-pulse" />
              <div className="absolute inset-0 rounded-full border border-amber-300/30 animate-spin" style={{ animationDuration: '14s' }} />
            </div>

            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg sm:text-xl font-bold tracking-wider text-gold-gradient">
                  MUTELU TAROT
                </h1>
                <span className="hidden sm:inline-block px-2 py-0.5 text-[10px] font-semibold tracking-wider text-amber-300 bg-amber-500/10 border border-amber-500/30 rounded-full">
                  แม่หมอ AI
                </span>
              </div>
              <p className="text-xs text-purple-300/70 font-light">
                ไขรหัสชะตาด้วยไพ่ยิปซี 3 ใบ
              </p>
            </div>
          </button>

          {/* Right Controls */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Audio Toggle */}
            <button
              type="button"
              onClick={toggleSound}
              aria-pressed={soundEnabled}
              aria-label={soundEnabled ? 'ปิดเสียงเอฟเฟกต์' : 'เปิดเสียงเอฟเฟกต์'}
              className="p-2 sm:px-3 sm:py-1.5 rounded-full bg-purple-950/50 hover:bg-purple-900/60 border border-purple-700/40 text-purple-200 transition-all flex items-center gap-1.5 text-xs hover:border-amber-400/40"
              title={soundEnabled ? 'ปิดเสียงเอฟเฟกต์' : 'เปิดเสียงเอฟเฟกต์'}
            >
              {soundEnabled ? (
                <>
                  <Volume2 className="w-4 h-4 text-amber-300" />
                  <span className="hidden md:inline text-purple-300">เสียงเวทมนตร์</span>
                </>
              ) : (
                <>
                  <VolumeX className="w-4 h-4 text-purple-400/60" />
                  <span className="hidden md:inline text-purple-400/60">ปิดเสียง</span>
                </>
              )}
            </button>

            {/* Info Button */}
            <button
              type="button"
              ref={infoTriggerRef}
              onClick={() => setShowInfoModal(true)}
              aria-label="เกี่ยวกับศาสตร์ไพ่ยิปซี"
              aria-haspopup="dialog"
              aria-expanded={showInfoModal}
              className="p-2 rounded-full bg-purple-950/50 hover:bg-purple-900/60 border border-purple-700/40 text-purple-200 transition-all hover:border-amber-400/40"
              title="เกี่ยวกับศาสตร์ไพ่ยิปซี"
            >
              <Info className="w-4 h-4 text-purple-300" />
            </button>

            {/* Reset Button (Visible if has result) */}
            {hasResult && (
              <button
                type="button"
                onClick={onReset}
                className="px-3.5 py-1.5 text-xs font-medium rounded-full bg-gradient-to-r from-amber-500/80 to-amber-600/90 text-amber-950 hover:from-amber-400 hover:to-amber-500 transition-all shadow-[0_0_15px_rgba(245,158,11,0.3)] font-semibold flex items-center gap-1.5"
              >
                <Moon className="w-3.5 h-3.5" />
                <span>ดูดวงใหม่</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Info Modal */}
      {showInfoModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200"
          onClick={closeInfoModal}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="info-modal-title"
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-lg p-6 rounded-2xl glass-panel-gold border border-amber-500/40 shadow-2xl text-purple-100 max-h-[90vh] overflow-y-auto"
          >
            <button
              type="button"
              ref={closeButtonRef}
              onClick={closeInfoModal}
              aria-label="ปิดหน้าต่างข้อมูล"
              className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-purple-900/40 text-purple-300 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 mb-4 pr-8">
              <span className="text-2xl" aria-hidden="true">🔮</span>
              <h2 id="info-modal-title" className="text-xl font-bold text-gold-gradient">
                ศาสตร์การเปิดไพ่ยิปซี 3 ใบ (Three-Card Spread)
              </h2>
            </div>

            <div className="space-y-3 text-sm text-purple-200/90 leading-relaxed">
              <p>
                การทำนายแบบ 3 ใบ เป็นหนึ่งในศาสตร์โบราณที่ทรงพลังที่สุด สะท้อนเส้นเวลาและสายธารพลังงานของจิตวิญญาณ:
              </p>
              <div className="grid grid-cols-1 gap-2 p-3 rounded-xl bg-purple-950/40 border border-purple-800/30 text-xs">
                <div>
                  <strong className="text-amber-300">ใบที่ 1 (อดีต / รากฐาน):</strong>{' '}
                  บทเรียน สิ่งที่เคยเกิดขึ้น หรือปมพลังงานที่ส่งผลต่อคำถาม
                </div>
                <div>
                  <strong className="text-amber-300">ใบที่ 2 (ปัจจุบัน / สถานการณ์):</strong>{' '}
                  สภาวะจริงในปัจจุบัน สิ่งที่คุณกำลังเผชิญ หรือบททดสอบเฉพาะหน้า
                </div>
                <div>
                  <strong className="text-amber-300">ใบที่ 3 (อนาคต / แนวโน้ม):</strong>{' '}
                  บทสรุปและผลลัพธ์ที่จะก่อตัวขึ้น หากดำเนินไปตามทิศทางปัจจุบัน
                </div>
              </div>
              <p className="text-xs text-purple-300/70 italic">
                * พลังของไพ่เป็นแนวทางชี้แนะเพื่อเสริมสติปัญญาและการตัดสินใจ ดวงชะตาย่อมเปลี่ยนแปลงได้ตามการกระทำและความตั้งใจจริงของคุณ
              </p>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={closeInfoModal}
                className="px-5 py-2 text-xs font-semibold rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 text-purple-950 hover:brightness-110 shadow-md"
              >
                เข้าใจแล้ว น้อมรับพร
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
