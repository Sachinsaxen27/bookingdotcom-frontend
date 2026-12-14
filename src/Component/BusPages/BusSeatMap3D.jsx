import { useMemo, useRef, useState } from 'react';
import Bus3D from './Bus3D';
import { buildBusLayout } from '../../Utills/buildBusLayout';

const VIEWS = ['3D', 'Top', 'Front', 'Side'];

const Pill = ({ on, children, ...p }) => (
  <button
    type="button"
    className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${on ? 'bg-blue-600 text-white shadow' : 'text-gray-700'}`}
    {...p}
  >
    {children}
  </button>
);

/**
 * Props
 *  bus            – your bus object
 *  selectedSeats  – [{ id, index, seatType }]  (same state you already have)
 *  onSeatClick    – (id, index, seatType) => void   (your toggleSeat)
 */
export default function BusSeatMap3D({ bus, selectedSeats, onSeatClick }) {
  const { seats, shell, aisleX, hasUpper } = useMemo(() => buildBusLayout(bus), [bus]);
  const byId = useMemo(() => Object.fromEntries(seats.map((s) => [s.id, s])), [seats]);
  const [view, setView] = useState('3D');
  const [deck, setDeck] = useState('lower');
  const [hover, setHover] = useState(null);
  const box = useRef(null);

  const handleToggle = (id) => {
    const s = byId[id];
    if (s && !s.booked) onSeatClick(s.id, s.index, s.seatType);
  };

  const hovered = hover && byId[hover.id];
  const legend = [];
  if (seats.some((s) => s.k === 'seat')) legend.push(['#c9784a', 'Seat']);
  if (shell === 'sleeper') legend.push(['#2dd4bf', 'Sleeper (single side)'], ['#f472b6', 'Sleeper (double side)']);
  legend.push(['#22c55e', 'Selected'], ['#475569', 'Booked']);

  return (
    <div ref={box} className="relative h-[52vh] min-h-[340px] w-full cursor-grab touch-none overflow-hidden rounded-2xl bg-linear-to-b from-indigo-50 to-indigo-200 active:cursor-grabbing">
      <Bus3D
        key={`${bus?._id ?? bus?.busname}-${shell}`}
        layout={seats}
        type={shell}
        deck={deck}
        aisleX={aisleX}
        view={view}
        selected={selectedSeats.map((s) => s.id)}
        onToggle={handleToggle}
        onHover={(id, x, y) => {
          const r = box.current.getBoundingClientRect(); // the modal is transformed, so use container-relative coords
          setHover(id ? { id, x: x - r.left, y: y - r.top } : null);
        }}
      />

      <div className="absolute left-2 top-2 flex gap-1 rounded-full border border-gray-200 bg-white/80 p-1 backdrop-blur">
        {VIEWS.map((v) => <Pill key={v} on={view === v} onClick={() => setView(v)}>{v}</Pill>)}
      </div>

      {hasUpper && (
        <div className="absolute left-2 top-12 flex gap-1 rounded-full border border-gray-200 bg-white/80 p-1 backdrop-blur sm:left-auto sm:right-2 sm:top-2">
          {['lower', 'upper'].map((d) => (
            <Pill key={d} on={deck === d} onClick={() => { setDeck(d); setHover(null); }}>
              {d === 'lower' ? 'Lower deck' : 'Upper deck'}
            </Pill>
          ))}
        </div>
      )}

      <div className="absolute bottom-2 left-2 right-2 flex flex-wrap gap-1.5">
        {legend.map(([c, t]) => (
          <span key={t} className="flex items-center gap-1.5 rounded-full border border-gray-200 bg-white/80 px-2.5 py-1 text-[11px] font-medium text-gray-700 backdrop-blur">
            <i className="h-2.5 w-2.5 rounded" style={{ background: c }} />{t}
          </span>
        ))}
      </div>

      {hovered && (
        <div
          className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-[140%] whitespace-nowrap rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs shadow-lg [@media(hover:none)]:hidden"
          style={{ left: hover.x, top: hover.y }}
        >
          <b>{hovered.id}</b> · {hovered.booked ? 'Booked' : `${hovered.tag} · ₹${hovered.price}`}
        </div>
      )}
    </div>
  );
}
