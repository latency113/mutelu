'use client';

export type FlowStep = 'form' | 'spread' | 'reading';

interface StepIndicatorProps {
  current: FlowStep;
}

const STEPS: { key: FlowStep; label: string }[] = [
  { key: 'form', label: 'ตั้งจิต' },
  { key: 'spread', label: 'เปิดไพ่' },
  { key: 'reading', label: 'คำทำนาย' },
];

export default function StepIndicator({ current }: StepIndicatorProps) {
  const currentIndex = STEPS.findIndex((step) => step.key === current);

  return (
    <nav aria-label="ขั้นตอนการดูดวง" className="w-full max-w-xl mx-auto mb-10">
      <ol className="flex items-center gap-3 sm:gap-4">
        {STEPS.map((step, index) => {
          const isDone = index < currentIndex;
          const isActive = index === currentIndex;

          return (
            <li
              key={step.key}
              aria-current={isActive ? 'step' : undefined}
              className="flex flex-1 items-center gap-2 sm:gap-3"
            >
              <span
                className={`font-mono text-[11px] tabular-nums ${
                  isActive ? 'text-accent' : isDone ? 'text-muted' : 'text-faint'
                }`}
              >
                {String(index + 1).padStart(2, '0')}
              </span>
              <span
                className={`text-xs whitespace-nowrap ${
                  isActive ? 'text-ink' : isDone ? 'text-muted' : 'text-faint'
                }`}
              >
                {step.label}
              </span>
              {index < STEPS.length - 1 && (
                <span
                  aria-hidden="true"
                  className={`h-px flex-1 ${
                    isDone ? 'bg-line-strong' : 'bg-line'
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
