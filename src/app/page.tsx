'use client';

import { useState } from 'react';
import { AlertCircle } from 'lucide-react';
import Header from '@/components/Header';
import CosmicBackground from '@/components/CosmicBackground';
import ConsultationForm from '@/components/ConsultationForm';
import TarotDeckSpread from '@/components/TarotDeckSpread';
import HoroscopeResult from '@/components/HoroscopeResult';
import OracleLoading from '@/components/OracleLoading';
import StepIndicator from '@/components/StepIndicator';
import { DrawnCard, HoroscopeResponse } from '@/types/tarot';
import { ZodiacInfo, getZodiacFromDate } from '@/lib/astrology';

type Step = 'form' | 'spread' | 'reading';

export default function Home() {
  const [step, setStep] = useState<Step>('form');
  const [birthDate, setBirthDate] = useState<string>('');
  const [question, setQuestion] = useState<string>('');
  const [zodiac, setZodiac] = useState<ZodiacInfo>(getZodiacFromDate(''));
  const [drawnCards, setDrawnCards] = useState<DrawnCard[]>([]);
  const [result, setResult] = useState<HoroscopeResponse | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Transition from form to deck spread
  const handleProceedFromForm = (calculatedZodiac: ZodiacInfo) => {
    setZodiac(calculatedZodiac);
    setStep('spread');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Back to form
  const handleBackToForm = () => {
    setStep('form');
  };

  // Request reading from AI Backend
  const handleProceedToReading = async (cards: DrawnCard[]) => {
    setDrawnCards(cards);
    setIsLoading(true);
    setErrorMsg(null);

    try {
      const payload = {
        birthDate,
        question,
        zodiac: zodiac.signTh,
        cards: cards.map((c) => ({
          id: c.card.id,
          nameEn: c.card.nameEn,
          nameTh: c.card.nameTh,
          isReversed: c.isReversed,
          position: c.position,
          positionLabel:
            c.position === 'past'
              ? 'อดีต/รากฐาน'
              : c.position === 'present'
              ? 'ปัจจุบัน/สถานการณ์'
              : 'อนาคต/แนวโน้ม',
        })),
      };

      const res = await fetch('/api/horoscope', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || 'ไม่สามารถรับคำทำนายได้ กรุณาลองใหม่อีกครั้ง');
      }

      const data: HoroscopeResponse = await res.json();
      setResult(data);
      setStep('reading');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err: unknown) {
      console.error('Reading error:', err);
      const msg = err instanceof Error ? err.message : 'เกิดข้อผิดพลาดในการขอคำทำนาย';
      setErrorMsg(msg);
    } finally {
      setIsLoading(false);
    }
  };

  // Reset to start a new reading
  const handleReset = () => {
    setStep('form');
    setDrawnCards([]);
    setResult(null);
    setErrorMsg(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="relative min-h-screen flex flex-col justify-between font-sans">
      {/* Static minimal background */}
      <CosmicBackground />

      {/* Navigation Header */}
      <Header onReset={handleReset} hasResult={step === 'reading'} />

      {/* Main Content Viewport */}
      <main
        id="main-content"
        className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14 relative z-10 flex flex-col items-center justify-center"
      >
        {/* Progress through the three-step journey */}
        {!isLoading && <StepIndicator current={step} />}

        {/* Error notification if any */}
        {errorMsg && (
          <div
            role="alert"
            aria-live="assertive"
            className="w-full max-w-xl mb-6 flex items-center justify-center gap-2 rounded-xl border border-danger/30 bg-danger/10 px-4 py-3 text-xs text-danger sm:text-sm"
          >
            <AlertCircle className="h-4 w-4 shrink-0" strokeWidth={1.5} />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Loading View */}
        {isLoading ? (
          <OracleLoading />
        ) : (
          <>
            {/* Step 1: Consultation Setup Form */}
            {step === 'form' && (
              <ConsultationForm
                birthDate={birthDate}
                setBirthDate={setBirthDate}
                question={question}
                setQuestion={setQuestion}
                onProceed={handleProceedFromForm}
              />
            )}

            {/* Step 2: Tarot Deck Spread & 3D Interactive Draw */}
            {step === 'spread' && (
              <TarotDeckSpread
                question={question}
                birthDate={birthDate}
                zodiacSign={zodiac.signTh}
                onBackToForm={handleBackToForm}
                onProceedToReading={handleProceedToReading}
                isLoading={isLoading}
              />
            )}

            {/* Step 3: Result & AI Horoscope Reading */}
            {step === 'reading' && result && (
              <HoroscopeResult
                cards={drawnCards}
                result={result}
                question={question}
                birthDate={birthDate}
                zodiac={zodiac}
                onReset={handleReset}
              />
            )}
          </>
        )}
      </main>

      {/* Minimal Footer */}
      <footer className="relative z-10 w-full border-t border-line py-8 text-center bg-background/80">
        <div className="max-w-4xl mx-auto px-4 space-y-2">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
            Mutelu Tarot
          </p>
          <p className="text-[11px] text-faint">
            developed by khan · IG khan.nn03
          </p>
          <p className="text-[11px] text-faint">
            โปรดใช้วิจารณญาณในการรับคำทำนาย
          </p>
        </div>
      </footer>
    </div>
  );
}
