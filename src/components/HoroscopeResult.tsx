'use client';

import { useRef, useState, useEffect } from 'react';
import { DrawnCard, HoroscopeResponse } from '@/types/tarot';
import { ZodiacInfo } from '@/lib/astrology';
import { POSITION_INFO } from '@/data/tarotCards';
import { soundManager } from '@/lib/sound';
import PositionIcon from './PositionIcon';
import {
  Download,
  Copy,
  Check,
  RotateCcw,
  Compass,
  Sparkles,
  Palette,
  Hash,
  ShieldCheck,
} from 'lucide-react';
import { toPng } from 'html-to-image';

interface HoroscopeResultProps {
  cards: DrawnCard[];
  result: HoroscopeResponse;
  question: string;
  birthDate: string;
  zodiac: ZodiacInfo;
  onReset: () => void;
}

const HEADING_EMOJIS = /^(🌟|🔮|💡)\s*/u;

export default function HoroscopeResult({
  cards,
  result,
  question,
  birthDate,
  zodiac,
  onReset,
}: HoroscopeResultProps) {
  const shareCardRef = useRef<HTMLDivElement | null>(null);
  const [copied, setCopied] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  useEffect(() => {
    soundManager.playOracleSuccess();
  }, []);

  // Format reading text for display with quiet section headings.
  const formattedReading = result.reading
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

  const stripHeading = (line: string) => line.replace(HEADING_EMOJIS, '').trim();

  // Copy reading to clipboard
  const handleCopyText = async () => {
    const textToCopy = `ผลดูดวงไพ่ยิปซี 3 ใบ (Mutelu Tarot)
คำถาม: ${question}
วันเกิด: ${birthDate} (${zodiac.signTh})

ไพ่ที่เปิดได้:
${cards
  .map(
    (c) =>
      `- ${POSITION_INFO[c.position].titleTh}: ${c.card.nameTh} (${
        c.isReversed ? 'หัวกลับ' : 'ตั้งตรง'
      })`
  )
  .join('\n')}

คำทำนาย:
${result.reading}

เลขมงคล: ${result.luckyNumbers} | สีมงคล: ${result.luckyColor} | ทิศมงคล: ${result.luckyDirection}`;

    try {
      await navigator.clipboard.writeText(textToCopy);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // fallback
    }
  };

  // Save as high-res PNG image
  const handleDownloadImage = async () => {
    if (!shareCardRef.current) return;
    setIsExporting(true);

    try {
      const dataUrl = await toPng(shareCardRef.current, {
        quality: 0.95,
        pixelRatio: 2,
        backgroundColor: '#120a1f',
      });

      const link = document.createElement('a');
      link.download = `mutelu-tarot-${Date.now()}.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error('Export error:', err);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6 animate-in fade-in duration-500 pb-12">
      {/* Main Exportable Container */}
      <div
        ref={shareCardRef}
        className="relative overflow-hidden rounded-2xl border border-line bg-surface p-6 sm:p-10"
      >
        {/* Header */}
        <div className="border-b border-line pb-6">
          <p className="label-serif text-[10px] text-faint">
            Mutelu Tarot · Three-card reading
          </p>
          <h2 className="mt-2 text-2xl font-medium tracking-tight text-ink sm:text-3xl">
            ดวงชะตาและพลังงานแห่งไพ่
          </h2>
          <div className="mt-3 space-y-1 text-xs text-muted">
            <p className="line-clamp-2">คำถาม: “{question}”</p>
            <p className="text-faint">
              เกิด {birthDate} · {zodiac.signTh} ธาตุ{zodiac.element}
            </p>
          </div>
        </div>

        {/* The 3 Cards */}
        <div className="py-8">
          <div className="grid grid-cols-1 justify-items-center gap-5 md:grid-cols-3">
            {cards.map((drawn, idx) => {
              const posInfo = POSITION_INFO[drawn.position];
              const { card, isReversed } = drawn;

              return (
                <div
                  key={idx}
                  className="flex w-full max-w-[240px] flex-col items-center rounded-xl border border-line bg-surface-2 p-4 text-center"
                >
                  <span className="mb-3 inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-faint">
                    <PositionIcon
                      position={drawn.position}
                      className="h-3 w-3 text-faint"
                    />
                    <span>{posInfo.titleTh.split('/')[0]}</span>
                  </span>

                  <div className="relative my-2 flex h-44 w-28 items-center justify-center overflow-hidden rounded-md border border-line bg-black/50 sm:h-48 sm:w-32">
                    {card.image ? (
                      <img
                        src={card.image}
                        alt={card.nameEn}
                        className={`tarot-art h-full w-full object-contain p-1 transition-transform duration-300 ${
                          isReversed ? 'rotate-180' : ''
                        }`}
                        loading="eager"
                      />
                    ) : (
                      <span className="text-3xl text-muted">{card.symbol}</span>
                    )}
                  </div>

                  <div className="mt-2">
                    <h4 className="truncate text-sm font-medium text-ink">
                      {card.nameEn}
                    </h4>
                    <p className="truncate text-xs text-faint">
                      {card.nameTh.split('(')[0]}
                    </p>
                    <span
                      className={`mt-2 inline-block font-mono text-[9px] uppercase tracking-wider ${
                        isReversed ? 'text-danger' : 'text-success'
                      }`}
                    >
                      {isReversed ? 'Reversed' : 'Upright'}
                    </span>
                  </div>

                  <div className="mt-3 line-clamp-3 text-[11px] leading-snug text-faint">
                    {isReversed ? card.reversedMeaning : card.uprightMeaning}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Reading Content */}
        <div className="rounded-xl border border-line bg-surface-2 p-6 sm:p-8">
          <div className="mb-4 flex items-center gap-2 border-b border-line pb-3">
            <Sparkles className="h-3 w-3 text-accent" strokeWidth={1.5} />
            <span className="label-serif text-[10px] text-faint">Reading</span>
          </div>

          <div className="space-y-3 text-sm leading-relaxed">
            {formattedReading.map((paragraph, index) => {
              const isHeading =
                paragraph.startsWith('🌟') ||
                paragraph.startsWith('🔮') ||
                paragraph.startsWith('💡');

              if (isHeading) {
                return (
                  <div
                    key={index}
                    className="flex items-start gap-2 border-t border-line pt-4 first:border-t-0 first:pt-0"
                  >
                    <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-accent" />
                    <h3 className="text-xs font-medium text-ink">
                      {stripHeading(paragraph)}
                    </h3>
                  </div>
                );
              }

              if (paragraph.startsWith('•') || paragraph.startsWith('-')) {
                return (
                  <p
                    key={index}
                    className="flex gap-2 pl-1 text-muted"
                  >
                    <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-line-strong" />
                    <span>{paragraph.replace(/^[•-]\s*/, '')}</span>
                  </p>
                );
              }

              return (
                <p key={index} className="text-muted">
                  {paragraph}
                </p>
              );
            })}
          </div>
        </div>

        {/* Auspicious Highlights */}
        <div className="mt-6 grid grid-cols-2 gap-3 border-t border-line pt-6 sm:grid-cols-4">
          <div className="rounded-lg border border-line bg-background p-4 text-center">
            <div className="mb-1 flex items-center justify-center gap-1 font-mono text-[10px] uppercase tracking-wider text-faint">
              <Hash className="h-3 w-3" strokeWidth={1.5} />
              <span>เลขนำโชค</span>
            </div>
            <div className="font-mono text-base font-medium text-ink">
              {result.luckyNumbers || '8, 9'}
            </div>
          </div>

          <div className="rounded-lg border border-line bg-background p-4 text-center">
            <div className="mb-1 flex items-center justify-center gap-1 font-mono text-[10px] uppercase tracking-wider text-faint">
              <Palette className="h-3 w-3" strokeWidth={1.5} />
              <span>สีมงคล</span>
            </div>
            <div className="truncate text-xs font-medium text-ink">
              {result.luckyColor || 'ม่วงอเมทิสต์'}
            </div>
          </div>

          <div className="rounded-lg border border-line bg-background p-4 text-center">
            <div className="mb-1 flex items-center justify-center gap-1 font-mono text-[10px] uppercase tracking-wider text-faint">
              <Compass className="h-3 w-3" strokeWidth={1.5} />
              <span>ทิศมงคล</span>
            </div>
            <div className="truncate text-xs font-medium text-ink">
              {result.luckyDirection ? result.luckyDirection.split('(')[0] : 'ทิศเหนือ'}
            </div>
          </div>

          <div className="rounded-lg border border-line bg-background p-4 text-center">
            <div className="mb-1 flex items-center justify-center gap-1 font-mono text-[10px] uppercase tracking-wider text-faint">
              <ShieldCheck className="h-3 w-3" strokeWidth={1.5} />
              <span>อัญมณี</span>
            </div>
            <div className="truncate text-xs font-medium text-ink">
              {zodiac.auspiciousStone.split(',')[0]}
            </div>
          </div>
        </div>

        <div className="mt-8 flex items-center justify-center gap-3 text-faint">
          <span className="h-px w-10 bg-line" aria-hidden="true" />
          <span className="label-serif text-[10px]">Mutelu Tarot</span>
          <span className="h-px w-10 bg-line" aria-hidden="true" />
        </div>
      </div>

      {/* Bottom Actions */}
      <div className="flex flex-col items-center justify-center gap-3 pt-2 sm:flex-row">
        <button
          type="button"
          onClick={handleDownloadImage}
          disabled={isExporting}
          aria-busy={isExporting}
          className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-line px-5 py-2.5 text-xs font-medium text-muted transition-colors hover:border-line-strong hover:text-ink sm:w-auto"
        >
          <Download className="h-4 w-4" strokeWidth={1.5} />
          <span>{isExporting ? 'กำลังสร้างรูปภาพ' : 'บันทึกเป็นรูปภาพ'}</span>
        </button>

        <button
          type="button"
          onClick={handleCopyText}
          className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-line px-5 py-2.5 text-xs font-medium text-muted transition-colors hover:border-line-strong hover:text-ink sm:w-auto"
        >
          {copied ? (
            <>
              <Check className="h-4 w-4 text-success" strokeWidth={1.5} />
              <span className="text-success">คัดลอกแล้ว</span>
            </>
          ) : (
            <>
              <Copy className="h-4 w-4" strokeWidth={1.5} />
              <span>คัดลอกคำทำนาย</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={onReset}
          className="btn-primary flex w-full items-center justify-center gap-2 rounded-lg px-6 py-2.5 text-xs font-medium sm:w-auto"
        >
          <RotateCcw className="h-4 w-4" strokeWidth={1.5} />
          <span>ดูดวงใหม่</span>
        </button>
      </div>

      <span className="sr-only" role="status" aria-live="polite">
        {copied ? 'คัดลอกคำทำนายไปยังคลิปบอร์ดแล้ว' : ''}
      </span>
    </div>
  );
}
