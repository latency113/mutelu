'use client';

import { useState, useEffect } from 'react';
import { Moon } from 'lucide-react';

const LOADING_MESSAGES = [
  'กำลังเชื่อมต่อกระแสจิตกับไพ่ทั้งสามใบ',
  'จัดวางรหัสกรรมและเส้นเวลาของไพ่',
  'ผสานพลังแห่งธาตุประจำวันเกิดเข้ากับไพ่ยิปซี',
  'ถ่ายทอดคำทำนายและข้อคิดเสริมดวงชะตา',
];

export default function OracleLoading() {
  const [msgIndex, setMsgIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setMsgIndex((prev) => (prev + 1) % LOADING_MESSAGES.length);
    }, 2400);

    return () => clearInterval(timer);
  }, []);

  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className="w-full max-w-md mx-auto py-24 px-4 text-center space-y-6 animate-in fade-in duration-300"
    >
      {/* Orbiting moon sigil */}
      <div className="relative mx-auto h-20 w-20" aria-hidden="true">
        <div className="absolute inset-0 rounded-full border border-line" />
        <div className="absolute inset-1 rounded-full border border-line/60" />
        <div className="animate-orbit absolute inset-0">
          <span className="absolute left-1/2 top-0 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-accent shadow-[0_0_10px_2px_rgba(255,142,199,0.6)]" />
        </div>
        <Moon
          className="absolute inset-0 m-auto h-7 w-7 text-accent"
          strokeWidth={1}
        />
      </div>

      <div className="space-y-2">
        <h3 className="text-lg font-medium text-ink">กำลังเปิดไพ่</h3>
        <p className="min-h-[20px] text-sm text-muted">
          {LOADING_MESSAGES[msgIndex]}
        </p>
      </div>

      <div className="mx-auto h-px w-48 overflow-hidden bg-line" aria-hidden="true">
        <div className="h-full w-1/2 animate-shimmer-bar bg-accent" />
      </div>
    </div>
  );
}
