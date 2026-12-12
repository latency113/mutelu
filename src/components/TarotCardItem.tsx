'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { DrawnCard } from '@/types/tarot';
import { POSITION_INFO } from '@/data/tarotCards';
import { Moon, RotateCw } from 'lucide-react';
import PositionIcon from './PositionIcon';

interface TarotCardItemProps {
  drawnCard: DrawnCard;
  isFlipped: boolean;
  onFlip?: () => void;
  interactive?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export default function TarotCardItem({
  drawnCard,
  isFlipped,
  onFlip,
  interactive = false,
  size = 'md',
}: TarotCardItemProps) {
  const { card, isReversed, position } = drawnCard;
  const posInfo = POSITION_INFO[position];
  const reduceMotion = useReducedMotion();

  // Dimension classes
  const dimensions =
    size === 'lg'
      ? 'w-64 h-[390px] sm:w-72 sm:h-[430px]'
      : size === 'sm'
      ? 'w-36 h-[220px] sm:w-44 sm:h-[270px]'
      : 'w-52 h-[320px] sm:w-60 sm:h-[370px]';

  return (
    <div className="flex flex-col items-center">
      {/* Position Header Label */}
      <div className="mb-2.5 flex items-center gap-1.5 text-center font-mono text-[10px] uppercase tracking-[0.18em] text-faint">
        <PositionIcon position={position} className="h-3 w-3 text-faint" />
        <span>{posInfo.titleTh}</span>
      </div>

      {/* 3D Flip Container */}
      <div
        role={interactive ? 'button' : undefined}
        tabIndex={interactive ? 0 : undefined}
        aria-pressed={interactive ? isFlipped : undefined}
        aria-label={
          interactive
            ? `${posInfo.titleTh}: ${card.nameTh} — ${
                isFlipped ? 'ซ่อนหน้าไพ่' : 'เปิดไพ่'
              }`
            : undefined
        }
        className={`relative ${dimensions} perspective-1000 cursor-pointer select-none rounded-lg`}
        onClick={interactive ? onFlip : undefined}
        onKeyDown={
          interactive
            ? (event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  onFlip?.();
                }
              }
            : undefined
        }
      >
        <motion.div
          className="w-full h-full relative transform-style-preserve-3d"
          initial={false}
          animate={{
            rotateY: isFlipped ? 180 : 0,
            scale: isFlipped ? 1 : 0.99,
          }}
          transition={{
            duration: reduceMotion ? 0 : 0.8,
            ease: [0.23, 1, 0.32, 1],
          }}
        >
          {/* ================= CARD BACK ================= */}
          <div className="absolute inset-0 flex h-full w-full flex-col items-center justify-between rounded-lg border border-line bg-surface-2 p-2 backface-hidden">
            <div className="relative flex h-full w-full flex-col items-center justify-between overflow-hidden rounded-md border border-line bg-surface p-3">
              {/* Ornament corners */}
              <span className="absolute left-2 top-2 h-1 w-1 rotate-45 bg-accent/50" />
              <span className="absolute right-2 top-2 h-1 w-1 rotate-45 bg-accent/50" />
              <span className="absolute bottom-2 left-2 h-1 w-1 rotate-45 bg-accent/50" />
              <span className="absolute bottom-2 right-2 h-1 w-1 rotate-45 bg-accent/50" />

              <span className="label-serif text-[8px] text-faint">Mutelu</span>

              <div className="relative flex items-center justify-center">
                <div className="absolute h-20 w-20 rounded-full border border-accent/15" />
                <div className="h-14 w-14 rotate-45 border border-accent/40" />
                <Moon
                  className="animate-float-soft absolute h-6 w-6 text-accent"
                  strokeWidth={1}
                />
              </div>

              <span className="text-[10px] text-faint">
                {interactive && !isFlipped ? 'แตะเพื่อเปิดไพ่' : 'ไพ่ยิปซี'}
              </span>
            </div>
          </div>

          {/* ================= CARD FRONT ================= */}
          <div className="absolute inset-0 flex h-full w-full flex-col items-center justify-between rounded-lg border border-line bg-[#160c26] p-2 backface-hidden rotate-y-180">
            <div className="flex h-full w-full flex-col justify-between rounded-md border border-line p-2">
              {/* Card Top: Roman Numeral & Element */}
              <div className="z-10 flex items-center justify-between gap-2 border-b border-line pb-1.5">
                <span className="shrink-0 font-mono text-[10px] tracking-widest text-muted">
                  {card.roman}
                </span>
                <div className="flex min-w-0 items-center gap-1.5 font-mono text-[9px] uppercase tracking-wider text-faint">
                  <span className="truncate">
                    {card.suit === 'major' ? 'Major' : card.suitTh}
                  </span>
                  <span className="shrink-0 text-line-strong">/</span>
                  <span className="shrink-0">{card.element}</span>
                </div>
              </div>

              {/* Card Illustration */}
              <div className="relative my-2 flex w-full flex-1 items-center justify-center overflow-hidden rounded-md border border-line bg-black/40">
                {card.image ? (
                  <div
                    className={`relative flex h-full w-full items-center justify-center p-1 transition-transform duration-500 ${
                      isReversed ? 'rotate-180' : ''
                    }`}
                  >
                    <img
                      src={card.image}
                      alt={card.nameEn}
                      className="tarot-art h-full w-full rounded object-contain"
                      loading="lazy"
                    />
                  </div>
                ) : (
                  <span className="text-4xl text-muted">{card.symbol}</span>
                )}
              </div>

              {/* Card Bottom: Titles */}
              <div className="z-10 border-t border-line pt-1.5 text-center">
                <div className="truncate text-[11px] font-medium text-ink sm:text-xs">
                  {card.nameEn}
                </div>
                <div className="truncate text-[10px] text-faint">
                  {card.nameTh.split('(')[0]}
                </div>
                <span
                  className={`mt-1 inline-flex items-center gap-1 font-mono text-[9px] uppercase tracking-wider ${
                    isReversed ? 'text-danger' : 'text-success'
                  }`}
                >
                  {isReversed ? (
                    <RotateCw className="h-2.5 w-2.5 rotate-180" strokeWidth={1.5} />
                  ) : (
                    <span className="h-1 w-1 rounded-full bg-success" />
                  )}
                  {isReversed ? 'Reversed' : 'Upright'}
                </span>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
