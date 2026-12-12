'use client';

import { useState, useEffect } from 'react';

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
      <div className="mx-auto flex w-full max-w-[120px] items-center justify-center gap-1.5" aria-hidden="true">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="h-1.5 w-1.5 rounded-full bg-accent animate-pulse"
            style={{ animationDelay: `${i * 160}ms` }}
          />
        ))}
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
