import React, { useContext, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import cityData from '../../assets/Cities.json';
import BookingAPIState from '../../Context/BookingAPIState';
import { apiUrl } from '../../config';
import trainIn from '../../images/train1.png';
import busIn from '../../images/bus1.png';
import plane from '../../images/plane.png';

const CITY_LIST = Object.values(cityData).flat();
const POPULAR = [['Delhi', 'Jaipur'], ['Mumbai', 'Pune'], ['Kanpur', 'Lucknow'], ['Bengaluru', 'Chennai']];

// local date (toISOString would give yesterday's date early in the morning in India)
const isoDate = (offset = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};

async function getCoordinates(city) {
  const res = await fetch(`https://nominatim.openstreetmap.org/search?city=${encodeURIComponent(city)}&country=India&format=json&limit=1`);
  const data = await res.json();
  if (!data.length) throw new Error(`We couldn't find "${city}". Check the spelling.`);
  return { lat: data[0].lat, lon: data[0].lon };
}

// Defined outside Home so typing never loses focus
function CityInput({ label, value, onChange, icon, pad = '' }) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const id = `city-${label}`;
  const options = useMemo(
    () => (value.trim() ? CITY_LIST.filter((c) => c.toLowerCase().includes(value.trim().toLowerCase())).slice(0, 8) : []),
    [value]
  );

  const pick = (city) => { onChange(city); setOpen(false); setActive(-1); };

  const onKeyDown = (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setOpen(true); setActive((i) => Math.min(i + 1, options.length - 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((i) => Math.max(i - 1, 0)); }
    else if (e.key === 'Enter' && open && active >= 0) { e.preventDefault(); pick(options[active]); }
    else if (e.key === 'Escape') setOpen(false);
  };

  return (
    <div className={`relative min-w-0 flex-1 rounded-2xl border-2 border-slate-200 bg-slate-50 px-4 py-3 transition focus-within:border-[#14213D] focus-within:bg-white focus-within:ring-4 focus-within:ring-[#FFB703]/40 ${pad}`}>
      <label htmlFor={id} className="text-[11px] font-bold uppercase tracking-widest text-slate-500">{label}</label>
      <div className="mt-1 flex items-center gap-3">
        <img src={icon} alt="" className="h-7 w-7 shrink-0" />
        <input
          id={id}
          value={value}
          placeholder="City"
          autoComplete="off"
          role="combobox"
          aria-expanded={open && options.length > 0}
          aria-controls={`${id}-list`}
          aria-autocomplete="list"
          onChange={(e) => { onChange(e.target.value); setOpen(true); setActive(-1); }}
          onFocus={() => setOpen(true)}
          onBlur={() => setOpen(false)}
          onKeyDown={onKeyDown}
          className="w-full min-w-0 bg-transparent text-xl font-bold text-[#14213D] placeholder-slate-300 outline-none"
        />
      </div>
      {open && options.length > 0 && (
        <ul id={`${id}-list`} role="listbox" className="absolute left-0 right-0 top-full z-50 mt-2 max-h-60 overflow-y-auto rounded-xl border border-slate-200 bg-white py-1 shadow-xl">
          {options.map((c, i) => (
            <li
              key={c}
              role="option"
              aria-selected={i === active}
              onMouseDown={(e) => { e.preventDefault(); pick(c); }}
              className={`cursor-pointer px-4 py-2.5 text-[#14213D] ${i === active ? 'bg-[#FFB703]/30' : 'hover:bg-slate-100'}`}
            >
              {c}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Home() {
  const router = useNavigate();
  const { OpenTab, token, setDistanceTimeDate } = useContext(BookingAPIState);
  const tab = (OpenTab || 'bus').toLowerCase();
  const icon = tab === 'train' ? trainIn : tab === 'bus' ? busIn : plane;

  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [date, setDate] = useState(isoDate());
  const [loading, setLoading] = useState(false);
  const [swapped, setSwapped] = useState(false);

  const swap = () => { setFrom(to); setTo(from); setSwapped((s) => !s); };

  const search = async (e) => {
    e.preventDefault();
    const fromCity = from.trim();
    const toCity = to.trim();
    if (!fromCity) return toast.error('Choose the city you are travelling from.');
    if (!toCity) return toast.error('Choose the city you want to go to.');
    if (fromCity.toLowerCase() === toCity.toLowerCase()) return toast.error('From and To cities must be different.');
    if (!date || date < isoDate()) return toast.error('Choose today or a later date.');
    if (!token) return toast.error('Please login first');

    setLoading(true);
    try {
      const [a, b] = await Promise.all([getCoordinates(fromCity), getCoordinates(toCity)]);

      const [route, busRes] = await Promise.all([
        fetch(`https://router.project-osrm.org/table/v1/driving/${a.lon},${a.lat};${b.lon},${b.lat}?destinations=1&annotations=distance,duration`)
          .then((r) => r.json()).catch(() => null), // distance is a nice-to-have, buses are not
        fetch(`${apiUrl}bus-route/fetch-bus-route?${new URLSearchParams({ cityfrom: fromCity, cityto: toCity, date })}`).then((r) => r.json()),
      ]);

      if (busRes.success === false) throw new Error(busRes.message || busRes.msg || busRes.error || 'Could not load buses.');
      // the API returns routes, each holding its buses: flatten them into one list

      // console.log(busRes.length, 'bus length', busRes)
      const buses = (busRes.busroute || []).flatMap((route) =>
        (route.buses || []).map((bus) => ({
          ...bus,
          routeId: route._id,
          routeCode: route.routeCode,
          cityfrom: route.from,
          cityto: route.to,
          via: route.via,
          stops: route.stops,
          totalDistanceKm: route.totalDistanceKm ?? route.totaldistancekm,
          durationMinutes: route.durationMinutes,
          // names the billing page already uses
          busname: bus.operator,
          bustype: bus.busType,
          busac: bus.busAc,
          departuretime: bus.departureTime,
          duration: route.durationMinutes * 60, // seconds
          pickupPoints: route.stops?.map((st) => st.name),
          dropPoints: route.stops?.map((st) => st.name),
        }))
      );
      if (!buses.length) return toast.info(`No buses found from ${fromCity} to ${toCity}.`);

      setDistanceTimeDate({
        distance: route?.distances?.[0]?.[0] ?? '',
        time: route?.durations?.[0]?.[0] ?? '',
        date, from: fromCity, to: toCity,
      });
      sessionStorage.setItem('bus-results', JSON.stringify(buses)); // survives a refresh
      router('/view-route-bus', { state: { buses } });
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const chip = (active) => `min-h-11 rounded-full px-4 text-sm font-semibold transition ${active ? 'bg-[#14213D] text-white' : 'bg-slate-100 text-[#14213D] hover:bg-slate-200'}`;

  return (
    <div
      className="min-h-[100dvh] bg-cover bg-center px-3 pb-[max(3rem,env(safe-area-inset-bottom))] pt-24"
      style={{ backgroundImage: "linear-gradient(rgba(20,33,61,.55), rgba(20,33,61,.25)), url('/mountain1.jpg')" }}
    >
      <div className="mx-auto mb-6 mt-2 max-w-3xl text-center text-white sm:mb-8 sm:mt-6 lg:mt-16">
        <h1 className="text-3xl font-black leading-tight drop-shadow sm:text-4xl lg:text-5xl">
          Where to next{OpenTab ? `? Book your ${tab}` : '?'}
        </h1>
        <p className="mt-2 text-base drop-shadow sm:text-lg">Search, compare and book in minutes.</p>
      </div>

      <form onSubmit={search} className="mx-auto max-w-3xl overflow-visible rounded-3xl bg-white p-4 shadow-2xl sm:p-6">
        <div className="relative grid gap-3 md:grid-cols-2">
          <CityInput label="From" value={from} onChange={setFrom} icon={icon} pad="pr-16 md:pr-8" />
          <button
            type="button"
            onClick={swap}
            aria-label="Swap cities"
            className="absolute right-4 top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border-4 border-white bg-[#FFB703] text-lg font-black text-[#14213D] shadow-lg transition hover:scale-110 md:left-1/2 md:right-auto md:-translate-x-1/2 md:-rotate-90"
          >
            <span className={`inline-block transition-transform duration-300 ${swapped ? 'rotate-180' : ''}`}>⇅</span>
          </button>
          <CityInput label="To" value={to} onChange={setTo} icon={icon} pad="pr-16 md:pl-8 md:pr-4" />
        </div>

        <div className="my-5 border-t-2 border-dashed border-slate-200" />

        <div className="flex flex-col gap-4 md:flex-row md:items-center">
          <div className="flex flex-1 flex-wrap items-center gap-2">
            <button type="button" className={`${chip(date === isoDate())} flex-1 sm:flex-none`} onClick={() => setDate(isoDate())}>Today</button>
            <button type="button" className={`${chip(date === isoDate(1))} flex-1 sm:flex-none`} onClick={() => setDate(isoDate(1))}>Tomorrow</button>
            <input
              type="date"
              aria-label="Travel date"
              min={isoDate()}
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="min-h-11 w-full rounded-full border-2 border-slate-200 bg-slate-50 px-4 text-base font-semibold sm:w-auto sm:text-sm text-[#14213D] outline-none focus:border-[#14213D]"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="min-h-14 w-full rounded-2xl bg-[#FFB703] px-8 text-lg font-black text-[#14213D] shadow-lg transition hover:bg-[#ffc933] focus:outline-none focus:ring-4 focus:ring-[#14213D]/30 disabled:opacity-60 md:w-56"
          >
            {loading ? 'Finding buses…' : 'Search buses →'}
          </button>
        </div>

        <div className="-mx-4 mt-5 flex items-center gap-2 overflow-x-auto px-4 pb-1 text-sm sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
          <span className="shrink-0 font-semibold text-slate-500">Popular:</span>
          {POPULAR.map(([a, b]) => (
            <button key={a + b} type="button" onClick={() => { setFrom(a); setTo(b); }} className="min-h-11 shrink-0 whitespace-nowrap rounded-full border border-slate-200 px-3 text-[#14213D] hover:bg-slate-100">
              {a} → {b}
            </button>
          ))}
        </div>
      </form>
    </div>
  );
}

export default Home;