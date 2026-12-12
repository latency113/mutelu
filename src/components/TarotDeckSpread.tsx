'use client';

import { useState, useMemo, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { TarotCard, DrawnCard, CardPosition } from '@/types/tarot';
import { TAROT_DECK } from '@/data/tarotCards';
import TarotCardItem from './TarotCardItem';
import PositionIcon from './PositionIcon';
import { soundManager } from '@/lib/sound';
import {
  Shuffle,
  Eye,
  ArrowLeft,
  Search,
  RotateCcw,
  Info,
  X,
  Layers,
  Flame,
  Droplet,
  Wind,
  Mountain,
  Plus,
  ArrowRight,
} from 'lucide-react';

interface TarotDeckSpreadProps {
  question: string;
  birthDate: string;
  zodiacSign?: string;
  onBackToForm: () => void;
  onProceedToReading: (drawnCards: DrawnCard[]) => void;
  isLoading: boolean;
}

type FilterSuit = 'all' | 'major' | 'cups' | 'pentacles' | 'swords' | 'wands';

const REVERSED_PROBABILITY = 0.28;

// Randomness lives outside the component so the render path stays pure.
function drawOrientation(): boolean {
  return Math.random() < REVERSED_PROBABILITY;
}

function shuffleDeck(cards: TarotCard[]): TarotCard[] {
  return [...cards].sort(() => Math.random() - 0.5);
}

export default function TarotDeckSpread({
  question,
  birthDate,
  zodiacSign,
  onBackToForm,
  onProceedToReading,
  isLoading,
}: TarotDeckSpreadProps) {
  // Slots for 3 cards
  const [selectedCards, setSelectedCards] = useState<(DrawnCard | null)[]>([
    null,
    null,
    null,
  ]);
  const [revealedStates, setRevealedStates] = useState<boolean[]>([
    false,
    false,
    false,
  ]);

  // Keep track of which card IDs from deck are already selected
  const [drawnCardIds, setDrawnCardIds] = useState<number[]>([]);

  // Filter & Search states
  const [selectedSuit, setSelectedSuit] = useState<FilterSuit>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showCardFaces, setShowCardFaces] = useState(false);
  const [previewCard, setPreviewCard] = useState<TarotCard | null>(null);
  const previewCloseRef = useRef<HTMLButtonElement | null>(null);
  const lastFocusedRef = useRef<HTMLElement | null>(null);

  const openPreview = (card: TarotCard) => {
    lastFocusedRef.current = document.activeElement as HTMLElement | null;
    setPreviewCard(card);
  };

  const closePreview = () => {
    setPreviewCard(null);
    lastFocusedRef.current?.focus();
  };

  // Keep the card preview dialog accessible: Escape closes, focus is managed,
  // and background scrolling is locked while it is open.
  useEffect(() => {
    if (!previewCard) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setPreviewCard(null);
        lastFocusedRef.current?.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    previewCloseRef.current?.focus();

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [previewCard]);

  const positions: CardPosition[] = ['past', 'present', 'future'];

  // Filtered cards from the full 78 deck
  const filteredCards = useMemo(() => {
    return TAROT_DECK.filter((card) => {
      // Suit filter
      if (selectedSuit !== 'all') {
        if (selectedSuit === 'major' && card.arcana !== 'major') return false;
        if (selectedSuit !== 'major' && card.suit !== selectedSuit) return false;
      }

      // Search query filter
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchNameEn = card.nameEn.toLowerCase().includes(q);
        const matchNameTh = card.nameTh.toLowerCase().includes(q);
        const matchKeywords = card.keywords.some((k) => k.toLowerCase().includes(q));
        const matchSuit = card.suitTh?.toLowerCase().includes(q);
        return matchNameEn || matchNameTh || matchKeywords || matchSuit;
      }

      return true;
    });
  }, [selectedSuit, searchQuery]);

  // Handle clicking a card in the spread
  const handleSelectCard = (card: TarotCard) => {
    if (drawnCardIds.includes(card.id)) return;

    // Find next empty slot
    const emptyIndex = selectedCards.findIndex((c) => c === null);
    if (emptyIndex === -1) return;

    // 28% chance of reversed
    const isReversed = drawOrientation();

    const newDrawnCard: DrawnCard = {
      card,
      isReversed,
      position: positions[emptyIndex],
      revealed: false,
    };

    const nextSelected = [...selectedCards];
    nextSelected[emptyIndex] = newDrawnCard;
    setSelectedCards(nextSelected);
    setDrawnCardIds((prev) => [...prev, card.id]);

    soundManager.playCardDraw();
  };

  // Instant Intuitive Shuffle & Draw 3 cards from all 78 cards
  const handleAutoDraw = () => {
    soundManager.playCardDraw();

    // Shuffle and pick 3 unique cards from the entire 78-card deck
    const shuffled = shuffleDeck(TAROT_DECK);
    const picked = shuffled.slice(0, 3);

    const newCards: DrawnCard[] = picked.map((card, idx) => ({
      card,
      isReversed: drawOrientation(),
      position: positions[idx],
      revealed: false,
    }));

    setSelectedCards(newCards);
    setDrawnCardIds(picked.map((c) => c.id));
    setRevealedStates([false, false, false]);
  };

  // Clear selections to pick again
  const handleResetPicks = () => {
    setSelectedCards([null, null, null]);
    setDrawnCardIds([]);
    setRevealedStates([false, false, false]);
  };

  // Flip a specific card in slot
  const handleFlipCard = (index: number) => {
    if (!selectedCards[index]) return;

    const nextRevealed = [...revealedStates];
    nextRevealed[index] = !nextRevealed[index];
    setRevealedStates(nextRevealed);
    soundManager.playCardFlip();
  };

  // Flip all cards at once
  const handleFlipAll = () => {
    setRevealedStates([true, true, true]);
    soundManager.playCardFlip();
  };

  const isComplete = selectedCards.every((c) => c !== null);
  const isAllRevealed = isComplete && revealedStates.every((r) => r === true);

  const handleSubmit = () => {
    if (!isComplete) return;
    const finalCards = selectedCards as DrawnCard[];
    onProceedToReading(finalCards);
  };

  const suitsList = [
    { id: 'all', label: 'ทั้งหมด', count: 78, icon: Layers },
    { id: 'major', label: 'Major', count: 22, icon: SparklesIcon },
    { id: 'cups', label: 'ถ้วย', count: 14, icon: Droplet },
    { id: 'pentacles', label: 'เหรียญ', count: 14, icon: Mountain },
    { id: 'swords', label: 'ดาบ', count: 14, icon: Wind },
    { id: 'wands', label: 'ไม้เท้า', count: 14, icon: Flame },
  ];

  return (
    <div className="w-full max-w-6xl mx-auto space-y-6 animate-in fade-in duration-300">
      {/* Top Bar: Question summary & back button */}
      <div className="flex flex-col gap-4 rounded-xl border border-line bg-surface p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onBackToForm}
            className="flex shrink-0 items-center gap-1.5 rounded-lg border border-line px-2.5 py-2 text-xs text-muted transition-colors hover:border-line-strong hover:text-ink"
            title="แก้ไขข้อมูลวันเกิดหรือคำถาม"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
            <span className="hidden sm:inline">ย้อนกลับ</span>
          </button>
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-[11px] text-faint">
              <span>คำถาม</span>
              {zodiacSign && (
                <span className="truncate">
                  · {zodiacSign} · {birthDate}
                </span>
              )}
            </div>
            <p className="truncate text-sm text-ink">“{question}”</p>
          </div>
        </div>

        {/* Action Buttons: Reset & Auto Draw */}
        <div className="flex flex-wrap items-center gap-2 sm:justify-end">
          {drawnCardIds.length > 0 && (
            <button
              type="button"
              onClick={handleResetPicks}
              className="flex items-center gap-1.5 rounded-lg border border-line px-3 py-2 text-xs text-muted transition-colors hover:border-line-strong hover:text-ink"
              title="เริ่มเลือกไพ่ใหม่"
            >
              <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span>เลือกใหม่</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleAutoDraw}
            className="flex items-center gap-2 rounded-lg border border-line bg-surface-2 px-3 py-2 text-xs font-medium text-ink transition-colors hover:border-line-strong"
          >
            <Shuffle className="h-4 w-4 text-faint" strokeWidth={1.5} aria-hidden="true" />
            <span>สุ่มไพ่ 3 ใบ</span>
          </button>
        </div>
      </div>

      {/* 3 Selected Card Slots Section */}
      <div className="space-y-4">
        <div className="space-y-1.5 text-center">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-faint">
            Draw
          </p>
          <h3 aria-live="polite" className="text-lg font-medium text-ink sm:text-xl">
            {isComplete
              ? 'เปิดไพ่เพื่ออ่านความหมาย'
              : `เลือกไพ่ที่ดึงดูดใจคุณ (${drawnCardIds.length}/3)`}
          </h3>
          <p className="text-xs text-faint">
            {isComplete
              ? 'คลิกที่ใบการ์ดเพื่อพลิกดู หรือเปิดทั้งสามใบพร้อมกัน'
              : 'เพ่งสมาธิ แล้วเลือกไพ่ที่จิตสัมผัสเรียกหาจากสำรับด้านล่าง'}
          </p>
        </div>

        {/* The 3 Cards Container */}
        <div className="grid grid-cols-1 justify-items-center gap-6 py-2 md:grid-cols-3">
          {positions.map((pos, idx) => {
            const cardData = selectedCards[idx];
            const isFlipped = revealedStates[idx];

            return (
              <div key={pos} className="flex flex-col items-center">
                {cardData ? (
                  <TarotCardItem
                    drawnCard={cardData}
                    isFlipped={isFlipped}
                    interactive={true}
                    onFlip={() => handleFlipCard(idx)}
                    size="md"
                  />
                ) : (
                  <div className="flex flex-col items-center">
                    <div className="mb-2.5 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-faint">
                      <PositionIcon position={pos} className="h-3 w-3 text-faint" />
                      <span>
                        {idx === 0 ? 'อดีต' : idx === 1 ? 'ปัจจุบัน' : 'อนาคต'}
                      </span>
                    </div>
                    <div className="flex h-[320px] w-52 flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-line bg-surface text-center text-faint sm:h-[370px] sm:w-60">
                      <Plus className="h-5 w-5" strokeWidth={1.5} />
                      <div>
                        <p className="text-xs text-muted">ตำแหน่ง {idx + 1}</p>
                        <p className="mt-1 text-[11px] text-faint">
                          เลือกไพ่จากสำรับด้านล่าง
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Action Controls for Revealing / Submitting */}
        <div className="flex flex-col items-center justify-center gap-3 pt-2 sm:flex-row">
          {isComplete && !isAllRevealed && (
            <button
              type="button"
              onClick={handleFlipAll}
              className="flex items-center gap-2 rounded-lg border border-line px-5 py-2.5 text-sm text-muted transition-colors hover:border-line-strong hover:text-ink"
            >
              <Eye className="h-4 w-4" strokeWidth={1.5} />
              <span>เปิดไพ่ทั้ง 3 ใบ</span>
            </button>
          )}

          {isComplete && (
            <motion.button
              type="button"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              onClick={handleSubmit}
              disabled={isLoading}
              className="flex items-center gap-2 rounded-lg bg-ink px-6 py-2.5 text-sm font-medium text-background transition-colors hover:bg-white disabled:opacity-50"
            >
              <span>{isLoading ? 'กำลังอ่านไพ่...' : 'รับคำทำนาย'}</span>
              <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
            </motion.button>
          )}
        </div>
      </div>

      {/* Interactive Deck Spread & Card Browser */}
      <div className="space-y-5 rounded-2xl border border-line bg-surface p-5 sm:p-6">
        {/* Section Header */}
        <div className="flex flex-col justify-between gap-4 border-b border-line pb-4 md:flex-row md:items-center">
          <div>
            <div className="flex items-center gap-2">
              <h4 className="text-sm font-medium text-ink sm:text-base">
                สำรับไพ่ 78 ใบ
              </h4>
              <span className="font-mono text-[11px] text-faint">
                {filteredCards.length}
              </span>
            </div>
            <p className="mt-0.5 text-xs text-faint">
              Major Arcana 22 ใบ และ Minor Arcana 56 ใบ
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowCardFaces(!showCardFaces)}
            aria-pressed={showCardFaces}
            className={`flex items-center gap-1.5 self-start rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors md:self-auto ${
              showCardFaces
                ? 'border-line-strong bg-surface-2 text-ink'
                : 'border-line text-faint hover:text-muted'
            }`}
          >
            <Eye className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span>{showCardFaces ? 'แสดงหลังไพ่' : 'ดูรูปไพ่'}</span>
          </button>
        </div>

        {/* Suit Filter Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs scrollbar-none">
          {suitsList.map((item) => {
            const Icon = item.icon;
            const isActive = selectedSuit === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedSuit(item.id as FilterSuit)}
                aria-pressed={isActive}
                className={`flex items-center gap-1.5 whitespace-nowrap rounded-lg border px-3 py-1.5 font-medium transition-colors ${
                  isActive
                    ? 'border-line-strong bg-surface-2 text-ink'
                    : 'border-transparent text-faint hover:text-muted'
                }`}
              >
                <Icon
                  className={`h-3.5 w-3.5 ${isActive ? 'text-accent' : 'text-faint'}`}
                  strokeWidth={1.5}
                />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Search */}
        <div className="relative max-w-md">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-faint"
            strokeWidth={1.5}
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label="ค้นหาชื่อไพ่"
            placeholder="ค้นหาชื่อไพ่"
            className="w-full rounded-lg border border-line bg-background py-2 pl-9 pr-8 text-xs text-ink placeholder:text-faint transition-colors focus:border-line-strong focus:outline-none focus:ring-1 focus:ring-accent/30"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="ล้างคำค้นหา"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 text-faint hover:text-ink"
            >
              <X className="h-3.5 w-3.5" strokeWidth={1.5} />
            </button>
          )}
        </div>

        {/* Cards Grid */}
        <div className="mx-auto flex max-h-[500px] max-w-5xl flex-wrap items-center justify-center gap-2 overflow-y-auto pb-2 pr-1 sm:gap-2.5">
          <AnimatePresence>
            {filteredCards.map((card) => {
              const isSelected = drawnCardIds.includes(card.id);

              return (
                <motion.div
                  key={card.id}
                  layout
                  role="button"
                  tabIndex={isSelected ? -1 : 0}
                  aria-pressed={isSelected}
                  aria-label={`${card.nameTh} (${card.nameEn})${
                    isSelected ? ' — เลือกแล้ว' : ' — เลือกไพ่ใบนี้'
                  }`}
                  whileHover={!isSelected ? { y: -3 } : {}}
                  whileTap={!isSelected ? { scale: 0.97 } : {}}
                  onClick={() => !isSelected && handleSelectCard(card)}
                  onKeyDown={(e) => {
                    if (isSelected) return;
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleSelectCard(card);
                    }
                  }}
                  className={`relative cursor-pointer transition-opacity ${
                    isSelected ? 'pointer-events-none opacity-25' : 'opacity-100'
                  }`}
                  title={`${card.nameTh} (${card.nameEn})`}
                >
                  {showCardFaces ? (
                    <div className="group relative flex h-24 w-14 flex-col items-center justify-between overflow-hidden rounded-md border border-line bg-background p-0.5 shadow-sm transition-colors hover:border-line-strong sm:h-28 sm:w-16">
                      <div className="relative h-full w-full overflow-hidden rounded bg-black/40">
                        <img
                          src={card.image}
                          alt={card.nameEn}
                          className="tarot-art h-full w-full rounded object-cover"
                          loading="lazy"
                        />
                        <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-black/90 via-black/40 to-transparent p-1 text-center opacity-0 transition-opacity group-hover:opacity-100">
                          <span className="truncate text-[9px] font-medium text-ink">
                            {card.nameEn}
                          </span>
                          <span className="truncate text-[8px] text-muted">
                            {card.nameTh.split('(')[0]}
                          </span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          openPreview(card);
                        }}
                        className="absolute right-1 top-1 rounded-full border border-line bg-background/90 p-0.5 text-faint opacity-0 transition-opacity hover:text-ink focus-visible:opacity-100 group-hover:opacity-100"
                        title="ดูรายละเอียดไพ่"
                        aria-label={`ดูรายละเอียดไพ่ ${card.nameEn}`}
                      >
                        <Info className="h-3 w-3" strokeWidth={1.5} />
                      </button>
                    </div>
                  ) : (
                    <div className="group flex h-24 w-14 flex-col items-center justify-between rounded-md border border-line bg-surface-2 p-1.5 transition-colors hover:border-line-strong sm:h-28 sm:w-16">
                      <span className="font-mono text-[8px] text-faint">
                        {card.roman}
                      </span>
                      <span className="h-3.5 w-3.5 rotate-45 border border-line-strong transition-colors group-hover:border-muted" />
                      <span className="max-w-[52px] truncate font-mono text-[8px] text-faint">
                        {card.suit === 'major' ? 'major' : card.suitTh}
                      </span>
                    </div>
                  )}
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>

        {filteredCards.length === 0 && (
          <div className="py-8 text-center text-xs text-faint">
            ไม่พบไพ่ที่ตรงกับ “{searchQuery}”
          </div>
        )}
      </div>

      {/* Card Detail Preview Modal */}
      <AnimatePresence>
        {previewCard && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closePreview}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.98, y: 8 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.98, y: 8 }}
              role="dialog"
              aria-modal="true"
              aria-labelledby="card-preview-title"
              onClick={(e) => e.stopPropagation()}
              className="relative max-h-[90vh] w-full max-w-md space-y-4 overflow-y-auto rounded-2xl border border-line bg-surface p-6 shadow-2xl"
            >
              <button
                type="button"
                ref={previewCloseRef}
                onClick={closePreview}
                aria-label="ปิดรายละเอียดไพ่"
                className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full border border-line text-muted transition-colors hover:border-line-strong hover:text-ink"
              >
                <X className="h-4 w-4" strokeWidth={1.5} />
              </button>

              <div className="space-y-1 pr-8">
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-faint">
                  {previewCard.suitTh || 'Major Arcana'} · {previewCard.element}
                </p>
                <h3 id="card-preview-title" className="text-xl font-medium text-ink">
                  {previewCard.nameEn}
                </h3>
                <p className="text-xs text-faint">{previewCard.nameTh}</p>
              </div>

              <div className="mx-auto h-72 w-44 overflow-hidden rounded-md border border-line bg-black">
                <img
                  src={previewCard.image}
                  alt={previewCard.nameEn}
                  className="tarot-art h-full w-full object-contain p-1"
                />
              </div>

              <div className="flex flex-wrap justify-center gap-1.5">
                {previewCard.keywords.map((kw, i) => (
                  <span
                    key={i}
                    className="rounded border border-line px-2 py-0.5 text-[10px] text-faint"
                  >
                    {kw}
                  </span>
                ))}
              </div>

              <div className="space-y-3 border-t border-line pt-4 text-xs">
                <div>
                  <span className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-success">
                    Upright
                  </span>
                  <span className="text-muted">{previewCard.uprightMeaning}</span>
                </div>
                <div>
                  <span className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-danger">
                    Reversed
                  </span>
                  <span className="text-muted">{previewCard.reversedMeaning}</span>
                </div>
              </div>

              {!drawnCardIds.includes(previewCard.id) && !isComplete && (
                <button
                  type="button"
                  onClick={() => {
                    handleSelectCard(previewCard);
                    setPreviewCard(null);
                  }}
                  className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-ink py-2.5 text-xs font-medium text-background transition-colors hover:bg-white"
                >
                  <Plus className="h-3.5 w-3.5" strokeWidth={1.5} />
                  <span>เลือกไพ่ใบนี้ ({drawnCardIds.length + 1}/3)</span>
                </button>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// Small symbol used for the Major Arcana tab, kept local to avoid an extra icon import.
function SparklesIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6L5.6 18.4" />
    </svg>
  );
}
