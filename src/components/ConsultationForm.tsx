'use client';

import { useState, useId, useMemo, useEffect } from 'react';
import {
  Calendar,
  Compass,
  HelpCircle,
  Heart,
  Briefcase,
  Coins,
  AlertCircle,
  ArrowRight,
  Moon,
} from 'lucide-react';
import { getZodiacFromDate, SUGGESTED_QUESTIONS, ZodiacInfo } from '@/lib/astrology';
import { soundManager } from '@/lib/sound';
import SelectDropdown from './SelectDropdown';

interface ConsultationFormProps {
  birthDate: string;
  setBirthDate: (date: string) => void;
  question: string;
  setQuestion: (q: string) => void;
  onProceed: (zodiac: ZodiacInfo) => void;
}

const THAI_MONTHS = [
  { value: '01', label: 'มกราคม' },
  { value: '02', label: 'กุมภาพันธ์' },
  { value: '03', label: 'มีนาคม' },
  { value: '04', label: 'เมษายน' },
  { value: '05', label: 'พฤษภาคม' },
  { value: '06', label: 'มิถุนายน' },
  { value: '07', label: 'กรกฎาคม' },
  { value: '08', label: 'สิงหาคม' },
  { value: '09', label: 'กันยายน' },
  { value: '10', label: 'ตุลาคม' },
  { value: '11', label: 'พฤศจิกายน' },
  { value: '12', label: 'ธันวาคม' },
];

export default function ConsultationForm({
  birthDate,
  setBirthDate,
  question,
  setQuestion,
  onProceed,
}: ConsultationFormProps) {
  const [error, setError] = useState<string | null>(null);
  const questionInputId = useId();
  const errorId = useId();

  // Parse existing birthDate (YYYY-MM-DD) if available
  const initialParts = birthDate ? birthDate.split('-') : [];
  const [selectedYear, setSelectedYear] = useState<string>(initialParts[0] || '');
  const [selectedMonth, setSelectedMonth] = useState<string>(initialParts[1] || '');
  const [selectedDay, setSelectedDay] = useState<string>(initialParts[2] || '');

  // Generate Year options: current year down to 1940.
  // Read the clock after mount so prerendering stays deterministic.
  const [currentYear, setCurrentYear] = useState(2026);
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      setCurrentYear(new Date().getFullYear());
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  const years = useMemo(
    () => Array.from({ length: currentYear - 1940 + 1 }, (_, i) => currentYear - i),
    [currentYear]
  );

  // Generate Days depending on selected month & year
  const getDaysInMonth = (y: string, m: string) => {
    if (!m) return 31;
    const yearNum = y ? parseInt(y, 10) : 2024;
    const monthNum = parseInt(m, 10);
    return new Date(yearNum, monthNum, 0).getDate();
  };

  const daysCount = getDaysInMonth(selectedYear, selectedMonth);
  const days = Array.from({ length: daysCount }, (_, i) =>
    String(i + 1).padStart(2, '0')
  );

  const dayOptions = useMemo(() => {
    return days.map((d) => ({
      value: d,
      label: `วันที่ ${parseInt(d, 10)}`,
    }));
  }, [days]);

  const monthOptions = useMemo(() => {
    return THAI_MONTHS.map((m) => ({
      value: m.value,
      label: m.label,
    }));
  }, []);

  const yearOptions = useMemo(() => {
    return years.map((y) => ({
      value: String(y),
      label: `พ.ศ. ${y + 543} (${y})`,
    }));
  }, [years]);

  const handleDateChange = (
    newDay: string,
    newMonth: string,
    newYear: string
  ) => {
    const maxDays = getDaysInMonth(newYear, newMonth);
    let validDay = newDay;
    if (validDay && parseInt(validDay, 10) > maxDays) {
      validDay = String(maxDays).padStart(2, '0');
    }

    setSelectedDay(validDay);
    setSelectedMonth(newMonth);
    setSelectedYear(newYear);

    if (validDay && newMonth && newYear) {
      const formatted = `${newYear}-${newMonth}-${validDay}`;
      setBirthDate(formatted);
      if (error) setError(null);
    }
  };

  const currentZodiac = getZodiacFromDate(birthDate);

  const handleSelectSuggestedQuestion = (q: string) => {
    setQuestion(q);
    setError(null);
    soundManager.playCardDraw();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDay || !selectedMonth || !selectedYear || !birthDate) {
      setError('กรุณาระบุวัน เดือน และปีเกิด ให้ครบถ้วนเพื่อคำนวณพื้นดวงชะตา');
      return;
    }
    if (!question.trim()) {
      setError('กรุณาระบุเรื่องที่ต้องการถาม หรือเลือกคำถามแนะนำด้านล่าง');
      return;
    }

    setError(null);
    soundManager.playCardDraw();
    onProceed(currentZodiac);
  };

  const renderQuestionIcon = (iconType: string) => {
    switch (iconType) {
      case 'heart':
        return <Heart className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />;
      case 'briefcase':
        return <Briefcase className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />;
      case 'coins':
        return <Coins className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />;
      case 'sparkles':
      default:
        return <Compass className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />;
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      {/* Intro */}
      <div className="mb-8 space-y-3">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-accent/30 bg-accent-soft px-3 py-1 text-[11px] font-medium text-accent">
          <Moon className="h-3 w-3" strokeWidth={1.5} aria-hidden="true" />
          แม่หมอ AI · เปิดไพ่ยิปซี 3 ใบ
        </span>
        <h2 className="text-3xl sm:text-4xl font-medium tracking-tight text-ink text-balance">
          ตั้งจิต <span className="text-gradient-warm">และถามคำถาม</span>
        </h2>
        <p className="max-w-lg text-sm leading-relaxed text-muted">
          ระบุวันเกิดและตั้งจิตแน่วแน่ต่อคำถามที่ติดค้างในใจ
          เพื่อให้พลังแห่งไพ่สะท้อนความจริงอย่างแม่นยำ
        </p>
      </div>

      {/* Main Form Box */}
      <div className="rounded-2xl border border-line bg-surface p-6 sm:p-8">
        <form onSubmit={handleSubmit} className="space-y-7">
          {/* Birth Date Section */}
          <div>
            <div className="mb-2.5 flex items-center justify-between text-xs font-medium text-muted">
              <span className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-faint" strokeWidth={1.5} />
                วัน / เดือน / ปีเกิด
              </span>
              {birthDate && (
                <span className="text-[11px] font-normal text-faint">
                  คำนวณราศีอัตโนมัติ
                </span>
              )}
            </div>

            {/* 3 Select dropdowns for Day, Month, Year */}
            <div className="grid grid-cols-3 gap-2 sm:gap-3">
              <SelectDropdown
                value={selectedDay}
                onValueChange={(val) =>
                  handleDateChange(val, selectedMonth, selectedYear)
                }
                placeholder="วัน"
                options={dayOptions}
                ariaLabel="เลือกวันที่เกิด"
              />

              <SelectDropdown
                value={selectedMonth}
                onValueChange={(val) =>
                  handleDateChange(selectedDay, val, selectedYear)
                }
                placeholder="เดือน"
                options={monthOptions}
                ariaLabel="เลือกเดือนเกิด"
              />

              <SelectDropdown
                value={selectedYear}
                onValueChange={(val) =>
                  handleDateChange(selectedDay, selectedMonth, val)
                }
                placeholder="ปี พ.ศ."
                options={yearOptions}
                ariaLabel="เลือกปีเกิด"
              />
            </div>

            {/* Zodiac Preview */}
            {birthDate && (
              <div className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-line bg-surface-2 p-4 text-xs animate-in fade-in slide-in-from-top-2 duration-300">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-line bg-background text-lg text-accent">
                    {currentZodiac.symbol}
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5 text-sm font-medium text-ink">
                      {currentZodiac.signTh}
                      <span className="font-mono text-[10px] uppercase tracking-wider text-faint">
                        {currentZodiac.signEn}
                      </span>
                      <span className="rounded border border-line px-1.5 py-0.5 text-[10px] font-normal text-faint">
                        ธาตุ{currentZodiac.element}
                      </span>
                    </div>
                    <div className="mt-0.5 text-[11px] text-faint">
                      หินมงคลคู่บารมี: {currentZodiac.auspiciousStone}
                    </div>
                  </div>
                </div>
                <div className="hidden text-right text-[11px] text-faint sm:block">
                  {currentZodiac.dates}
                </div>
              </div>
            )}
          </div>

          {/* Question Section */}
          <div>
            <label
              htmlFor={questionInputId}
              className="mb-2 flex items-center justify-between text-xs font-medium text-muted"
            >
              <span className="flex items-center gap-2">
                <HelpCircle className="h-4 w-4 text-faint" strokeWidth={1.5} />
                คำถามที่คุณต้องการคำตอบ
              </span>
              <span
                className={`font-mono text-[11px] ${
                  question.length >= 180 ? 'text-danger' : 'text-faint'
                }`}
              >
                {question.length}/200
              </span>
            </label>
            <textarea
              id={questionInputId}
              rows={3}
              value={question}
              maxLength={200}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? errorId : undefined}
              onChange={(e) => {
                setQuestion(e.target.value);
                if (error) setError(null);
              }}
              placeholder="เช่น ความรักช่วงนี้กับคนที่คุยอยู่จะเป็นอย่างไร? การงานจะมีโอกาสก้าวหน้าหรือย้ายงานสำเร็จไหม?"
              className="w-full resize-none rounded-xl border border-line bg-background px-4 py-3 text-sm leading-relaxed text-ink placeholder:text-faint transition-colors focus:border-line-strong focus:outline-none focus:ring-1 focus:ring-accent/30"
            />
          </div>

          {/* Quick Preset Questions */}
          <div>
            <p className="mb-2.5 flex items-center gap-1.5 text-xs font-medium text-muted">
              <Compass className="h-3.5 w-3.5 text-faint" strokeWidth={1.5} />
              หรือเลือกหัวข้อคำถามยอดนิยม
            </p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {SUGGESTED_QUESTIONS.map((item, idx) => {
                const selected = question === item.question;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSelectSuggestedQuestion(item.question)}
                    className={`rounded-lg border p-3 text-left transition-colors ${
                      selected
                        ? 'border-accent bg-accent-soft'
                        : 'border-line bg-background hover:border-line-strong'
                    }`}
                  >
                    <div
                      className={`mb-1 flex items-center gap-1.5 text-[11px] font-medium ${
                        selected ? 'text-accent' : 'text-muted'
                      }`}
                    >
                      {renderQuestionIcon(item.iconType)}
                      <span>{item.category}</span>
                    </div>
                    <div className="line-clamp-2 text-[11px] leading-relaxed text-faint">
                      {item.question}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div
              id={errorId}
              role="alert"
              aria-live="assertive"
              className="flex items-center justify-center gap-2 rounded-lg border border-danger/30 bg-danger/10 p-3 text-center text-xs text-danger"
            >
              <AlertCircle className="h-4 w-4 shrink-0" strokeWidth={1.5} />
              <span>{error}</span>
            </div>
          )}

          {/* Submit / Proceed Button */}
          <button
            type="submit"
            className="btn-primary group flex h-12 w-full items-center justify-center gap-2 rounded-xl px-6 text-sm font-medium"
          >
            <span>เลือกไพ่ 3 ใบ</span>
            <ArrowRight
              className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
              strokeWidth={1.5}
            />
          </button>
        </form>
      </div>
    </div>
  );
}
