import { useState, useRef, useEffect } from 'react';
import { format, getDaysInMonth, isValid, parse } from 'date-fns';

/**
 * Custom DatePicker with year / month / day panel selection + manual text input.
 * Props:
 *   value: string "YYYY-MM-DD"
 *   onChange: (isoString) => void
 *   placeholder, error, disabled, minDate, maxDate
 */

const MONTHS = ['January','February','March','April','May','June',
                 'July','August','September','October','November','December'];

const pad = (n) => String(n).padStart(2, '0');

const DatePicker = ({ value, onChange, placeholder = 'Select date', error, disabled, minDate, maxDate }) => {
  const [open, setOpen] = useState(false);
  const [view, setView] = useState('day'); // 'day' | 'month' | 'year'
  const [textInput, setTextInput] = useState('');
  const [textFocused, setTextFocused] = useState(false);
  const ref = useRef(null);

  // Parse current value
  const parsed = value ? parse(value, 'yyyy-MM-dd', new Date()) : null;
  const validDate = parsed && isValid(parsed) ? parsed : null;

  // Calendar cursor (what month/year is shown)
  const [cursor, setCursor] = useState(() => {
    if (validDate) return { year: validDate.getFullYear(), month: validDate.getMonth() };
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
  });

  // Sync cursor when value changes externally
  useEffect(() => {
    if (validDate) setCursor({ year: validDate.getFullYear(), month: validDate.getMonth() });
  }, [value]);

  // Close on outside click
  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) { setOpen(false); setView('day'); } };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const displayValue = validDate ? format(validDate, 'dd / MM / yyyy') : '';

  // ── Year range ──
  const currentYear = new Date().getFullYear();
  const minYear = minDate ? minDate.getFullYear() : 1950;
  const maxYear = maxDate ? maxDate.getFullYear() : currentYear + 5;
  const years = Array.from({ length: maxYear - minYear + 1 }, (_, i) => maxYear - i);

  // ── Days in current cursor month ──
  const daysInMonth = getDaysInMonth(new Date(cursor.year, cursor.month));
  const firstDayOfWeek = new Date(cursor.year, cursor.month, 1).getDay(); // 0=Sun
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  const selectDate = (day) => {
    const iso = `${cursor.year}-${pad(cursor.month + 1)}-${pad(day)}`;
    onChange(iso);
    setOpen(false);
    setView('day');
  };

  const selectMonth = (monthIdx) => {
    setCursor(c => ({ ...c, month: monthIdx }));
    setView('day');
  };

  const selectYear = (year) => {
    setCursor(c => ({ ...c, year }));
    setView('month');
  };

  const prevMonth = () => setCursor(c => c.month === 0 ? { year: c.year - 1, month: 11 } : { ...c, month: c.month - 1 });
  const nextMonth = () => setCursor(c => c.month === 11 ? { year: c.year + 1, month: 0 } : { ...c, month: c.month + 1 });

  // Manual text input handler
  const handleTextChange = (e) => {
    const raw = e.target.value;
    setTextInput(raw);
    // Try parse dd/mm/yyyy or yyyy-mm-dd
    const tryFormats = ['dd/MM/yyyy', 'dd-MM-yyyy', 'yyyy-MM-dd', 'MM/dd/yyyy'];
    for (const fmt of tryFormats) {
      const d = parse(raw, fmt, new Date());
      if (isValid(d)) {
        onChange(format(d, 'yyyy-MM-dd'));
        setCursor({ year: d.getFullYear(), month: d.getMonth() });
        break;
      }
    }
  };

  const isSelected = (day) => validDate &&
    validDate.getFullYear() === cursor.year &&
    validDate.getMonth() === cursor.month &&
    validDate.getDate() === day;

  const isToday = (day) => {
    const t = new Date();
    return t.getFullYear() === cursor.year && t.getMonth() === cursor.month && t.getDate() === day;
  };

  const isDisabledDay = (day) => {
    const d = new Date(cursor.year, cursor.month, day);
    if (minDate && d < minDate) return true;
    if (maxDate && d > maxDate) return true;
    return false;
  };

  return (
    <div className="relative" ref={ref}>
      {/* Trigger button */}
      <button
        type="button"
        disabled={disabled}
        onClick={() => { setOpen(!open); setView('day'); }}
        className={`flex h-11 w-full items-center justify-between rounded-lg border bg-white px-4 py-2.5 text-sm
          transition-colors duration-150
          focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2
          disabled:cursor-not-allowed disabled:opacity-50
          ${error ? 'border-red-400' : 'border-gray-300 hover:border-gray-400'}`}
      >
        <span className={displayValue ? 'text-gray-900' : 'text-gray-400'}>
          {displayValue || placeholder}
        </span>
        <svg className={`h-4 w-4 text-gray-400 transition-transform flex-shrink-0 ${open ? 'rotate-180' : ''}`}
          fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      </button>

      {open && (
        <div className="absolute z-50 mt-2 w-80 rounded-2xl border border-gray-200 bg-white shadow-2xl overflow-hidden">

          {/* ── Manual text input ── */}
          <div className="px-4 pt-4 pb-3 border-b border-gray-100">
            <input
              type="text"
              value={textFocused ? textInput : displayValue}
              onChange={handleTextChange}
              onFocus={() => { setTextFocused(true); setTextInput(displayValue); }}
              onBlur={() => setTextFocused(false)}
              placeholder="dd/mm/yyyy"
              className="w-full text-sm px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-50"
            />
          </div>

          {/* ── Day view ── */}
          {view === 'day' && (
            <div className="p-4">
              {/* Month/Year navigation */}
              <div className="flex items-center justify-between mb-4">
                <button type="button" onClick={prevMonth}
                  className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors">
                  <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                </button>

                <div className="flex items-center gap-2">
                  <button type="button" onClick={() => setView('month')}
                    className="text-sm font-semibold text-gray-800 hover:text-blue-600 hover:bg-blue-50 px-2 py-1 rounded-lg transition-colors">
                    {MONTHS[cursor.month]}
                  </button>
                  <button type="button" onClick={() => setView('year')}
                    className="text-sm font-semibold text-gray-800 hover:text-blue-600 hover:bg-blue-50 px-2 py-1 rounded-lg transition-colors">
                    {cursor.year}
                  </button>
                </div>

                <button type="button" onClick={nextMonth}
                  className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors">
                  <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              </div>

              {/* Day-of-week headers */}
              <div className="grid grid-cols-7 mb-2">
                {['Su','Mo','Tu','We','Th','Fr','Sa'].map(d => (
                  <div key={d} className="text-center text-xs font-medium text-gray-400 py-1">{d}</div>
                ))}
              </div>

              {/* Day cells */}
              <div className="grid grid-cols-7 gap-y-1">
                {Array.from({ length: firstDayOfWeek }).map((_, i) => <div key={`e${i}`} />)}
                {days.map(day => (
                  <button
                    key={day}
                    type="button"
                    disabled={isDisabledDay(day)}
                    onClick={() => selectDate(day)}
                    className={`h-8 w-8 mx-auto flex items-center justify-center text-sm rounded-full transition-colors
                      ${isSelected(day) ? 'bg-blue-600 text-white font-semibold' :
                        isToday(day) ? 'bg-blue-50 text-blue-700 font-semibold' :
                        isDisabledDay(day) ? 'text-gray-300 cursor-not-allowed' :
                        'text-gray-700 hover:bg-gray-100'}`}
                  >
                    {day}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* ── Month view ── */}
          {view === 'month' && (
            <div className="p-4">
              <div className="flex items-center justify-between mb-4">
                <button type="button" onClick={() => setView('day')}
                  className="text-sm text-gray-500 hover:text-gray-800 flex items-center gap-1 transition-colors">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                  Back
                </button>
                <button type="button" onClick={() => setView('year')}
                  className="text-sm font-semibold text-gray-800 hover:text-blue-600 px-2 py-1 rounded-lg hover:bg-blue-50 transition-colors">
                  {cursor.year}
                </button>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {MONTHS.map((m, i) => (
                  <button key={m} type="button" onClick={() => selectMonth(i)}
                    className={`py-2.5 text-sm rounded-xl font-medium transition-colors
                      ${cursor.month === i ? 'bg-blue-600 text-white' : 'text-gray-700 hover:bg-blue-50 hover:text-blue-700'}`}>
                    {m.slice(0, 3)}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* ── Year view ── */}
          {view === 'year' && (
            <div className="p-4">
              <div className="flex items-center justify-between mb-4">
                <button type="button" onClick={() => setView('month')}
                  className="text-sm text-gray-500 hover:text-gray-800 flex items-center gap-1 transition-colors">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                  Back
                </button>
                <span className="text-sm font-semibold text-gray-600">Select Year</span>
              </div>
              <div className="grid grid-cols-4 gap-2 max-h-52 overflow-y-auto pr-1">
                {years.map(y => (
                  <button key={y} type="button" onClick={() => selectYear(y)}
                    className={`py-2 text-sm rounded-xl font-medium transition-colors
                      ${cursor.year === y ? 'bg-blue-600 text-white' : 'text-gray-700 hover:bg-blue-50 hover:text-blue-700'}`}>
                    {y}
                  </button>
                ))}
              </div>
            </div>
          )}

        </div>
      )}
    </div>
  );
};

export default DatePicker;
