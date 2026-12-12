'use client';

import { useEffect, useRef, useState } from 'react';
import { Asterisk, Volume2, VolumeX, Moon, Info, X } from 'lucide-react';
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
      <header className="relative z-20 w-full border-b border-line bg-background/80 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          {/* Logo & Brand */}
          <button
            type="button"
            onClick={onReset}
            aria-label="MUTELU TAROT — กลับไปเริ่มต้นใหม่"
            className="flex items-center gap-3 rounded-md"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-md border border-line bg-surface text-muted">
              <Asterisk className="h-4 w-4" strokeWidth={1.5} />
            </span>
            <span className="text-left">
              <span className="block font-mono text-xs tracking-[0.22em] text-ink">
                MUTELU
              </span>
              <span className="block text-[11px] leading-tight text-faint">
                ไพ่ยิปซี 3 ใบ
              </span>
            </span>
          </button>

          {/* Right Controls */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleSound}
              aria-pressed={soundEnabled}
              aria-label={soundEnabled ? 'ปิดเสียงเอฟเฟกต์' : 'เปิดเสียงเอฟเฟกต์'}
              title={soundEnabled ? 'ปิดเสียงเอฟเฟกต์' : 'เปิดเสียงเอฟเฟกต์'}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-line text-muted transition-colors hover:border-line-strong hover:text-ink"
            >
              {soundEnabled ? (
                <Volume2 className="h-4 w-4" strokeWidth={1.5} />
              ) : (
                <VolumeX className="h-4 w-4" strokeWidth={1.5} />
              )}
            </button>

            <button
              type="button"
              ref={infoTriggerRef}
              onClick={() => setShowInfoModal(true)}
              aria-label="เกี่ยวกับศาสตร์ไพ่ยิปซี"
              aria-haspopup="dialog"
              aria-expanded={showInfoModal}
              title="เกี่ยวกับศาสตร์ไพ่ยิปซี"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-line text-muted transition-colors hover:border-line-strong hover:text-ink"
            >
              <Info className="h-4 w-4" strokeWidth={1.5} />
            </button>

            {hasResult && (
              <button
                type="button"
                onClick={onReset}
                className="flex h-9 items-center gap-1.5 rounded-full bg-ink px-4 text-xs font-medium text-background transition-colors hover:bg-white"
              >
                <Moon className="h-3.5 w-3.5" strokeWidth={1.5} />
                <span>ดูดวงใหม่</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Info Modal */}
      {showInfoModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200"
          onClick={closeInfoModal}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="info-modal-title"
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl border border-line bg-surface p-6 text-ink shadow-2xl"
          >
            <button
              type="button"
              ref={closeButtonRef}
              onClick={closeInfoModal}
              aria-label="ปิดหน้าต่างข้อมูล"
              className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full border border-line text-muted transition-colors hover:border-line-strong hover:text-ink"
            >
              <X className="h-4 w-4" strokeWidth={1.5} />
            </button>

            <div className="mb-5 pr-8">
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-faint">
                Three-card spread
              </p>
              <h2 id="info-modal-title" className="mt-1 text-lg font-medium text-ink">
                ศาสตร์การเปิดไพ่ยิปซี 3 ใบ
              </h2>
            </div>

            <div className="space-y-4 text-sm leading-relaxed text-muted">
              <p>
                การทำนายแบบ 3 ใบสะท้อนเส้นเวลาและสายธารพลังงานของจิตวิญญาณ
                โดยแต่ละใบแทนช่วงเวลาหนึ่ง
              </p>
              <div className="space-y-3 rounded-xl border border-line bg-surface-2 p-4 text-xs">
                <div>
                  <strong className="block text-[11px] font-medium text-ink">
                    ใบที่ 1 — อดีต / รากฐาน
                  </strong>
                  บทเรียน สิ่งที่เคยเกิดขึ้น หรือปมพลังงานที่ส่งผลต่อคำถาม
                </div>
                <div>
                  <strong className="block text-[11px] font-medium text-ink">
                    ใบที่ 2 — ปัจจุบัน / สถานการณ์
                  </strong>
                  สภาวะจริงในปัจจุบัน สิ่งที่คุณกำลังเผชิญ หรือบททดสอบเฉพาะหน้า
                </div>
                <div>
                  <strong className="block text-[11px] font-medium text-ink">
                    ใบที่ 3 — อนาคต / แนวโน้ม
                  </strong>
                  บทสรุปและผลลัพธ์ที่จะก่อตัวขึ้น หากดำเนินไปตามทิศทางปัจจุบัน
                </div>
              </div>
              <p className="text-xs text-faint">
                พลังของไพ่เป็นแนวทางชี้แนะเพื่อเสริมสติปัญญาและการตัดสินใจ
                ดวงชะตาย่อมเปลี่ยนแปลงได้ตามการกระทำและความตั้งใจจริงของคุณ
              </p>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={closeInfoModal}
                className="rounded-lg bg-ink px-5 py-2 text-xs font-medium text-background transition-colors hover:bg-white"
              >
                เข้าใจแล้ว
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
