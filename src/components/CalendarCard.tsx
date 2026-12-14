import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { DepartmentEvent } from '../admin/types';

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const SHORT_MONTHS: Record<string, number> = {
  jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5,
  jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11,
};

const LABELS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

function parseDateBadge(badge: string): Date | null {
  const clean = badge.trim();
  const match = clean.match(/^([A-Za-z]{3,})\s+(\d{1,2}),?\s*(\d{4})$/);
  if (match) {
    const mon = SHORT_MONTHS[match[1].slice(0, 3).toLowerCase()];
    const day = parseInt(match[2], 10);
    const yr = parseInt(match[3], 10);
    if (mon !== undefined && !Number.isNaN(day) && !Number.isNaN(yr)) {
      return new Date(yr, mon, day);
    }
  }
  const parsed = new Date(clean);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

interface CalendarCardProps {
  events?: DepartmentEvent[];
}

export const CalendarCard: React.FC<CalendarCardProps> = ({ events = [] }) => {
  // Demo baseline starts at November 2026
  const [currentDate, setCurrentDate] = useState(new Date(2026, 10, 1));
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  const today = new Date(2026, 10, 11);

  const prevMonth = () => {
    setSelectedDay(null);
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const nextMonth = () => {
    setSelectedDay(null);
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const firstDayIndex = new Date(year, month, 1).getDay();
  const totalDays = new Date(year, month + 1, 0).getDate();

  const blanks = Array.from({ length: firstDayIndex });
  const days = Array.from({ length: totalDays }, (_, i) => i + 1);

  const eventsByDay = useMemo(() => {
    const map = new Map<number, DepartmentEvent[]>();
    events.forEach((evt) => {
      const parsed = parseDateBadge(evt.dateBadge);
      if (parsed && parsed.getFullYear() === year && parsed.getMonth() === month) {
        const d = parsed.getDate();
        const existing = map.get(d) || [];
        existing.push(evt);
        map.set(d, existing);
      }
    });
    return map;
  }, [events, year, month]);

  const activeEvents = useMemo(() => {
    if (selectedDay !== null) {
      return eventsByDay.get(selectedDay) || [];
    }
    const list: DepartmentEvent[] = [];
    eventsByDay.forEach((evts) => list.push(...evts));
    return list;
  }, [eventsByDay, selectedDay]);

  const isToday = (day: number) => {
    return (
      day === today.getDate() &&
      month === today.getMonth() &&
      year === today.getFullYear()
    );
  };

  return (
    <div className="calendar-card">
      <div className="calendar-top flex items-center justify-between pb-3">
        <button
          type="button"
          onClick={prevMonth}
          aria-label="Previous month"
          className="cursor-pointer"
        >
          ‹
        </button>
        <span id="calendarTitle" className="font-semibold text-neutral-800">
          {MONTH_NAMES[month]} {year}
        </span>
        <button
          type="button"
          onClick={nextMonth}
          aria-label="Next month"
          className="cursor-pointer"
        >
          ›
        </button>
      </div>

      <div className="calendar-grid" id="calendarGrid" aria-label="Calendar">
        {LABELS.map((lbl) => (
          <span key={lbl} className="text-neutral-400 font-medium">
            {lbl}
          </span>
        ))}
        {blanks.map((_, i) => (
          <span key={`blank-${i}`} />
        ))}
        {days.map((day) => {
          const dayEvents = eventsByDay.get(day);
          const hasEvents = !!dayEvents && dayEvents.length > 0;
          const isSelected = selectedDay === day;

          return (
            <button
              key={`day-${day}`}
              type="button"
              onClick={() => setSelectedDay(isSelected ? null : day)}
              title={hasEvents ? dayEvents.map((e) => e.title).join(' • ') : undefined}
              className={`day border-0 bg-transparent cursor-pointer relative ${
                isToday(day) ? 'today' : ''
              } ${
                isSelected
                  ? 'ring-2 ring-blue-600 font-bold text-blue-700'
                  : hasEvents
                  ? 'bg-blue-50 text-blue-700 font-bold'
                  : ''
              }`}
            >
              {day}
              {hasEvents && (
                <span
                  aria-hidden="true"
                  className="block w-1 h-1 bg-blue-600 mx-auto mt-0.5"
                />
              )}
            </button>
          );
        })}
      </div>

      {activeEvents.length > 0 && (
        <div className="mt-3 pt-2.5 border-t border-neutral-200 text-left space-y-1.5">
          <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-neutral-500">
            <span>
              {selectedDay !== null
                ? `Events on ${MONTH_NAMES[month].slice(0, 3)} ${selectedDay}`
                : `${MONTH_NAMES[month]} Schedule`}
            </span>
            <Link to="/student/events" className="text-blue-600 hover:underline no-underline">
              All &rarr;
            </Link>
          </div>
          {activeEvents.slice(0, 3).map((evt) => (
            <Link
              key={evt.id}
              to={`/student/events?eventId=${encodeURIComponent(evt.id)}`}
              className="block p-1.5 bg-neutral-100 hover:bg-blue-50 text-neutral-900 no-underline transition-colors border-l-2 border-blue-600"
            >
              <div className="text-[11px] font-semibold leading-tight truncate">{evt.title}</div>
              <div className="text-[10px] text-neutral-500 truncate">
                {evt.dateBadge} · {evt.departmentName}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default CalendarCard;
