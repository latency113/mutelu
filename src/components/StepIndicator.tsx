'use client';

import { Check, Sparkles, Layers, ScrollText } from 'lucide-react';

export type FlowStep = 'form' | 'spread' | 'reading';

interface StepIndicatorProps {
  current: FlowStep;
}

const STEPS: { key: FlowStep; label: string; hint: string; icon: typeof Sparkles }[] = [
  { key: 'form', label: 'ตั้งจิต', hint: 'วันเกิด & คำถาม', icon: Sparkles },
  { key: 'spread', label: 'เปิดไพ่', hint: 'เลือก 3 ใบ', icon: Layers },
  { key: 'reading', label: 'คำทำนาย', hint: 'ผลจากแม่หมอ AI', icon: ScrollText },
];

export default function StepIndicator({ current }: StepIndicatorProps) {
  const currentIndex = STEPS.findIndex((step) => step.key === current);

  return (
    <nav aria-label="ขั้นตอนการดูดวง" className="w-full max-w-2xl mx-auto mb-8">
      <ol className="flex items-center justify-between gap-1 sm:gap-2">
        {STEPS.map((step, index) => {
          const isDone = index < currentIndex;
          const isActive = index === currentIndex;
          const Icon = step.icon;

          return (
            <li
              key={step.key}
              aria-current={isActive ? 'step' : undefined}
              className="flex flex-1 items-center gap-1.5 sm:gap-2"
            >
              <div className="flex items-center gap-2 sm:gap-2.5">
                <span
                  className={`flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-full border transition-colors ${
                    isDone
                      ? 'border-emerald-400/60 bg-emerald-500/15 text-emerald-300'
                      : isActive
                      ? 'border-amber-400/70 bg-amber-500/20 text-amber-300 shadow-[0_0_15px_rgba(245,158,11,0.35)]'
                      : 'border-purple-700/50 bg-purple-950/50 text-purple-400/70'
                  }`}
                >
                  {isDone ? (
                    <Check className="h-4 w-4" />
                  ) : (
                    <Icon className="h-4 w-4" />
                  )}
                </span>
                <span className="hidden min-w-0 sm:block">
                  <span
                    className={`block truncate text-xs font-semibold ${
                      isActive
                        ? 'text-amber-300'
                        : isDone
                        ? 'text-emerald-300/90'
                        : 'text-purple-400/70'
                    }`}
                  >
                    {step.label}
                  </span>
                  <span className="block truncate text-[10px] text-purple-400/60">
                    {step.hint}
                  </span>
                </span>
              </div>

              {/* Connector line */}
              {index < STEPS.length - 1 && (
                <span
                  aria-hidden="true"
                  className={`h-px flex-1 rounded-full transition-colors ${
                    isDone ? 'bg-emerald-400/50' : 'bg-purple-800/50'
                  }`}
                />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
