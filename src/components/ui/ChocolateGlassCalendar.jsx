import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

function toDateStr(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function parseDateStr(str) {
  if (!str || !/^\d{4}-\d{2}-\d{2}$/.test(str)) return null;
  const [y, m, d] = str.split('-').map(Number);
  return new Date(y, m - 1, d);
}

function formatReadable(str) {
  const d = parseDateStr(str);
  if (!d) return '';
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export default function ChocolateGlassCalendar({
  id,
  value = '',
  minDate = '',
  onChange,
  placeholder = 'Select delivery / occasion date',
}) {
  const todayStr = useMemo(() => new Date().toLocaleDateString('en-CA'), []);
  const effectiveMin = minDate || todayStr;
  const initialDate = parseDateStr(value) || new Date();

  const [open, setOpen] = useState(false);
  const [viewYear, setViewYear] = useState(initialDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(initialDate.getMonth());
  const containerRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const handleOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const handleEsc = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [open]);

  const cells = useMemo(() => {
    const firstDayOfMonth = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const list = [];
    for (let i = 0; i < firstDayOfMonth; i++) {
      list.push(null);
    }
    for (let day = 1; day <= daysInMonth; day++) {
      const dateObj = new Date(viewYear, viewMonth, day);
      list.push({
        day,
        dateStr: toDateStr(dateObj),
      });
    }
    return list;
  }, [viewYear, viewMonth]);

  const goPrevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  return (
    <div ref={containerRef} className="relative w-full min-w-0">
      {/* Circular Pill Liquid Glass Trigger */}
      <div
        id={id}
        role="button"
        tabIndex={0}
        onClick={() => setOpen((p) => !p)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setOpen((p) => !p);
          }
        }}
        style={{
          background: 'linear-gradient(135deg, rgba(255,255,255,0.78), rgba(243,236,225,0.68))',
          backdropFilter: 'blur(22px) saturate(180%)',
          WebkitBackdropFilter: 'blur(22px) saturate(180%)',
          boxShadow:
            '0 10px 28px rgba(35, 25, 20, 0.10), inset 0 1.5px 0 rgba(255, 255, 255, 0.9), inset 0 -1px 0 rgba(200, 150, 62, 0.25)',
        }}
        className="w-full min-w-0 flex items-center justify-between gap-2 px-3.5 sm:px-4 py-2.5 rounded-full border border-[#C8963E]/55 text-xs sm:text-sm text-[#231914] hover:border-[#C8963E] transition cursor-pointer"
      >
        <span className="flex items-center gap-2.5 min-w-0">
          <span className="w-7 h-7 rounded-full bg-[#C8963E]/18 border border-[#C8963E]/45 flex items-center justify-center shrink-0">
            <CalendarIcon className="w-3.5 h-3.5 text-[#4A1C28]" />
          </span>
          <span className={value ? 'font-semibold text-[#231914] truncate' : 'text-[#5C4D44] truncate'}>
            {value ? formatReadable(value) : placeholder}
          </span>
        </span>

        {value && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onChange?.('');
            }}
            aria-label="Clear selected date"
            className="w-7 h-7 rounded-full bg-[#FFFFFF]/80 hover:bg-[#C8963E]/25 border border-[#E5D9C5] flex items-center justify-center text-[#231914] cursor-pointer shrink-0"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Circular Liquid Glass Calendar Popover */}
      {open && (
        <div
          style={{
            background:
              'radial-gradient(circle at 20% 10%, rgba(255,255,255,0.92), rgba(251,248,243,0.82) 55%, rgba(243,236,225,0.86) 100%)',
            backdropFilter: 'blur(30px) saturate(190%)',
            WebkitBackdropFilter: 'blur(30px) saturate(190%)',
            boxShadow:
              '0 28px 65px rgba(35, 25, 20, 0.22), inset 0 1.5px 0 rgba(255, 255, 255, 0.95), inset 0 -1px 0 rgba(200, 150, 62, 0.28)',
          }}
          className="mt-2.5 w-full max-w-sm mx-auto rounded-[40px] border border-[#C8963E]/55 p-5 text-[#231914] z-50"
        >
          {/* Month Navigation Header */}
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#E5D9C5]">
            <button
              type="button"
              onClick={goPrevMonth}
              aria-label="Previous month"
              className="w-9 h-9 rounded-full border border-[#E5D9C5] bg-[#FFFFFF]/80 hover:bg-[#C8963E]/25 hover:border-[#C8963E] flex items-center justify-center text-[#231914] shadow-xs transition cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <span className="font-luxury text-sm sm:text-base font-bold tracking-wide text-[#231914] px-3 py-1 rounded-full bg-[#FFFFFF]/65 border border-[#E5D9C5]">
              {MONTHS[viewMonth]} {viewYear}
            </span>

            <button
              type="button"
              onClick={goNextMonth}
              aria-label="Next month"
              className="w-9 h-9 rounded-full border border-[#E5D9C5] bg-[#FFFFFF]/80 hover:bg-[#C8963E]/25 hover:border-[#C8963E] flex items-center justify-center text-[#231914] shadow-xs transition cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Weekday Labels */}
          <div className="grid grid-cols-7 gap-1.5 pt-3 pb-2 text-center">
            {WEEKDAYS.map((wd) => (
              <span
                key={wd}
                className="text-[10px] font-bold uppercase tracking-wider text-[#5C4D44]"
              >
                {wd}
              </span>
            ))}
          </div>

          {/* Circular Day Cells */}
          <div className="grid grid-cols-7 gap-1.5 place-items-center">
            {cells.map((cell, idx) => {
              if (!cell) {
                return <div key={`empty-${idx}`} className="w-9 h-9" />;
              }
              const isDisabled = cell.dateStr < effectiveMin;
              const isSelected = value === cell.dateStr;
              const isToday = cell.dateStr === todayStr;

              return (
                <button
                  key={cell.dateStr}
                  type="button"
                  disabled={isDisabled}
                  onClick={() => {
                    onChange?.(cell.dateStr);
                    setOpen(false);
                  }}
                  className={`w-9 h-9 rounded-full text-xs font-semibold flex items-center justify-center transition-all ${
                    isDisabled
                      ? 'text-[#5C4D44]/30 cursor-not-allowed'
                      : isSelected
                        ? 'bg-[#C8963E] text-[#1C120D] font-bold shadow-[0_6px_18px_rgba(200,150,62,0.45)] scale-105 cursor-pointer'
                        : isToday
                          ? 'border-2 border-[#C8963E] bg-[#C8963E]/15 text-[#231914] font-bold hover:bg-[#C8963E]/30 cursor-pointer'
                          : 'bg-[#FFFFFF]/55 border border-[#E5D9C5]/60 text-[#231914] hover:bg-[#C8963E]/20 hover:border-[#C8963E] cursor-pointer'
                  }`}
                >
                  {cell.day}
                </button>
              );
            })}
          </div>

          {/* Circular Pill Footer Actions */}
          <div className="flex items-center justify-between gap-2 pt-3 mt-3 border-t border-[#E5D9C5]">
            <button
              type="button"
              onClick={() => {
                onChange?.(todayStr);
                setOpen(false);
              }}
              className="px-4 py-1.5 rounded-full bg-[#C8963E] hover:bg-[#B5832E] text-[11px] font-bold text-[#1C120D] shadow-xs cursor-pointer"
            >
              Today
            </button>
            <button
              type="button"
              onClick={() => {
                onChange?.('');
                setOpen(false);
              }}
              className="px-4 py-1.5 rounded-full bg-[#FFFFFF]/80 hover:bg-[#F3ECE1] border border-[#E5D9C5] text-[11px] font-semibold text-[#5C4D44] hover:text-[#231914] cursor-pointer"
            >
              Clear
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
