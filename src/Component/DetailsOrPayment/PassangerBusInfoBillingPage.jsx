import React, { useContext, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaArrowLeft } from 'react-icons/fa';
import { toast } from 'react-toastify';
import { State } from 'country-state-city';
import { ArrivalTime, TimeCalculation } from '../../Utills/CommanFunction';
import { seatPrice } from '../../Utills/buildBusLayout';
import BookingAPIState from '../../Context/BookingAPIState';
import PassengerCard, { TicketDelivery, resolvePerson } from './PassengerDetails';

const BOOKING_API = 'http://localhost:5000/api/bookings';

// confirm these against your business / tax rules
const GST_RATE_AC = 0.05;
const CONVENIENCE_FEE = 5;

// SAMPLE coupons: load real ones from your API and re-check them on the server
const COUPONS = [
  { code: 'FIRST10', percent: 10, max: 150, min: 0, text: '10% off, up to ₹150' },
  { code: 'SAVE100', flat: 100, min: 999, text: '₹100 off on fares of ₹999 or more' },
];
const discountFor = (c, fare) =>
  !c || fare < c.min ? 0 : c.flat ? Math.min(c.flat, fare) : Math.min(Math.round(fare * c.percent) / 100, c.max);

const field = 'w-full min-w-0 h-11 rounded-lg border border-slate-300 bg-white px-3 text-base sm:text-sm text-slate-900 outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-200';
const card = 'rounded-2xl border border-white/70 bg-white/85 backdrop-blur-md shadow-xl shadow-slate-900/10 p-4 sm:p-5';
const money = (n) => `₹${n.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
const deckName = (id) => (id?.startsWith('U') ? 'Upper deck' : id?.startsWith('L') ? 'Lower deck' : 'Seat');

const Section = ({ title, note, children }) => (
  <section className={card}>
    <h2 className="text-lg font-semibold text-[#292447]">{title}</h2>
    {note && <p className="text-xs text-slate-600">{note}</p>}
    <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">{children}</div>
  </section>
);

const Field = ({ label, wide, children }) => (
  <label className={`block min-w-0 text-xs font-medium text-slate-700 ${wide ? 'sm:col-span-2' : ''}`}>
    <span className="mb-1 block">{label}</span>
    {children}
  </label>
);

const StopField = ({ label, options, city, value, onChange }) => (
  <Field label={label}>
    {options?.length ? (
      <select required className={field} value={value} onChange={onChange}>
        <option value="" disabled>Choose a point in {city}</option>
        {options.map((p) => <option key={p}>{p}</option>)}
      </select>
    ) : (
      <input required className={field} value={value} onChange={onChange} placeholder={`Stop or landmark in ${city}`} />
    )}
  </Field>
);

function CouponDialog({ fare, onApply, onClose }) {
  const ref = useRef(null);
  const [code, setCode] = useState('');
  const [message, setMessage] = useState('');
  useEffect(() => { if (!ref.current.open) ref.current.showModal(); }, []);

  const apply = (value) => {
    const coupon = COUPONS.find((c) => c.code === value.trim().toUpperCase());
    if (!coupon) return setMessage('That code is not valid.');
    if (fare < coupon.min) return setMessage(`Add ${money(coupon.min - fare)} more in fare to use ${coupon.code}.`);
    onApply(coupon);
    onClose();
  };

  return (
    <dialog ref={ref} onClose={onClose} onClick={(e) => e.target === ref.current && onClose()} aria-labelledby="coupon-title"
      className="mx-auto mb-0 mt-auto max-h-[85dvh] w-full max-w-full overflow-y-auto rounded-t-2xl bg-white p-0 backdrop:bg-slate-900/50 sm:my-auto sm:max-w-md sm:rounded-2xl">
      <div className="p-4 sm:p-5">
        <div className="flex items-center justify-between">
          <h2 id="coupon-title" className="text-lg font-semibold text-[#292447]">Apply coupon</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="h-11 w-11 rounded-full hover:bg-slate-100">✕</button>
        </div>
        <form onSubmit={(e) => { e.preventDefault(); apply(code); }} className="mt-2 flex gap-2">
          <input value={code} onChange={(e) => { setCode(e.target.value); setMessage(''); }} placeholder="Enter coupon code" aria-label="Coupon code" className={`${field} uppercase`} />
          <button type="submit" disabled={!code.trim()} className="rounded-lg bg-sky-700 px-4 text-sm font-semibold text-white disabled:bg-slate-300">Apply</button>
        </form>
        {message && <p role="alert" className="mt-2 text-sm text-red-700">{message}</p>}
        <ul className="mt-4 space-y-2">
          {COUPONS.map((c) => (
            <li key={c.code} className="flex items-center justify-between gap-3 rounded-xl border-2 border-dashed border-sky-200 bg-sky-50 p-3">
              <div className="min-w-0">
                <p className="text-sm font-bold text-[#292447]">{c.code}</p>
                <p className="text-xs text-slate-600">{c.text}</p>
              </div>
              <button type="button" onClick={() => apply(c.code)} className="min-h-11 shrink-0 px-2 text-sm font-semibold text-sky-700">Apply</button>
            </li>
          ))}
        </ul>
      </div>
    </dialog>
  );
}

const loadRazorpay = () =>
  new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => { script.remove(); resolve(false); };
    document.body.appendChild(script);
  });

const postJSON = async (url, body) => {
  const token = sessionStorage.getItem('auth-token');
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  if (!res.ok || !data.success) throw new Error(data.message || 'Request failed.');
  return data;
};

export default function PassangerBusInfoBillingPage() {
  const navigate = useNavigate();
  const { DistanceTimeDate, profile } = useContext(BookingAPIState);
  const [seats = [], bus] = JSON.parse(sessionStorage.getItem('SelectedSeatDetails')) || [];
  const states = State.getStatesOfCountry('IN');
  const [form, setForm] = useState({ phone: '', email: '', pickup: '', drop: '', address: '', city: '', state: '', pincode: '' });
  const [send, setSend] = useState({ sms: true, whatsapp: false, email: true });
  const [people, setPeople] = useState({});
  const [error, setError] = useState('');
  const [shown, setShown] = useState(1);
  const [coupon, setCoupon] = useState(null);
  const [couponOpen, setCouponOpen] = useState(false);
  const [paymentLoading, setPaymentLoading] = useState(false);

  // fill contact details even if the profile loads after the page does
  useEffect(() => {
    setForm((f) => ({
      ...f,
      phone: f.phone || String(profile?.mobile ?? '').replace(/\D/g, ''),
      email: f.email || profile?.email || '',
    }));
  }, [profile]);

  const bind = (key) => ({ value: form[key], onChange: (e) => setForm({ ...form, [key]: e.target.value }) });

  if (!bus || !seats.length) {
    return (
      <div className={`${card} mx-auto mt-10 max-w-md text-center`}>
        <p className="mb-3">No seats are selected yet.</p>
        <button onClick={() => navigate('/')} className="rounded-lg bg-[#292447] px-5 py-2.5 text-white">Search buses</button>
      </div>
    );
  }

  const baseFare = seats.reduce((sum, s) => sum + seatPrice(bus, s.seatType), 0);
  const discount = discountFor(coupon, baseFare);
  const gstRate = bus.busac ? GST_RATE_AC : 0;
  const gst = Math.round((baseFare - discount) * gstRate * 100) / 100;
  const total = Math.round((baseFare - discount + gst + CONVENIENCE_FEE) * 100) / 100;
  const fareGroups = Object.values(seats.reduce((groups, s) => {
    const price = seatPrice(bus, s.seatType);
    const key = `${s.seatType}-${price}`;
    groups[key] ||= { key, type: s.seatType, price, ids: [] };
    groups[key].ids.push(s.id);
    return groups;
  }, {}));
  const date = new Date(DistanceTimeDate?.date);
  const travelDate = isNaN(date) ? '' : date.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (!profile?._id) return setError('Please log in to book.');
    if (!send.sms && !send.whatsapp && !send.email) return setError('Choose where to send your ticket.');
    if ((send.sms || send.whatsapp) && form.phone.length < 11) return setError('Enter a valid mobile number.');
    if (shown < seats.length) { setShown(seats.length); return setError('Add details for every passenger.'); }

    const passengers = seats.map((s) => ({ ...resolvePerson(people[s.id], profile), seatNumber: s.id }));
    if (passengers.some((p) => !p.name || !p.age || !p.gender)) return setError('Please complete all passenger details.');

    setPaymentLoading(true);
    try {
      if (!(await loadRazorpay())) throw new Error('Razorpay failed to load.');

      const order = await postJSON(`${BOOKING_API}/order`, {
        userId: profile._id,
        transportType: 'BUS',
        transportId: bus._id,
        transportModel: 'Bus',
        journey: {
          source: DistanceTimeDate?.from || bus.cityfrom,
          destination: DistanceTimeDate?.to || bus.cityto,
          departureDate: DistanceTimeDate?.date,
          arrivalDate: DistanceTimeDate?.arrivalDate,
          pickupPoint: form.pickup,
          dropPoint: form.drop,
        },
        passengers: passengers.map((p) => ({
          name: p.name.trim(),
          age: Number(p.age),
          gender: p.gender.toUpperCase(),
          seatNumber: p.seatNumber,
          save: p.save,
        })),
        ticketDelivery: { ...send, phone: form.phone ? `+${form.phone}` : '', email: form.email },
        billingAddress: { address: form.address, city: form.city, state: form.state, pincode: form.pincode },
        couponCode: coupon?.code,
        pricing: { baseFare, tax: gst, convenienceFee: CONVENIENCE_FEE, discount, totalAmount: total, currency: 'INR' },
      });

      const razorpay = new window.Razorpay({
        key: order.razorpayKey,
        amount: order.amount, // paise
        currency: order.currency,
        order_id: order.orderId,
        name: 'MyBooking.com',
        description: 'Bus Ticket Booking',
        prefill: { name: passengers[0].name, email: form.email, contact: `+${form.phone}` },
        theme: { color: '#292447' },
        modal: { ondismiss: () => setPaymentLoading(false), confirm_close: true },
        handler: async (payment) => {
          try {
            await postJSON(`${BOOKING_API}/verify`, payment);
            sessionStorage.removeItem('SelectedSeatDetails');
            toast.success('Booking confirmed!');
            navigate('/');
          } catch (err) {
            setError(`Payment received but not yet confirmed. Don't pay again; contact support with ID ${payment.razorpay_payment_id}. (${err.message})`);
          }
          // the button stays disabled after a payment, so nobody pays twice
        },
      });
      razorpay.on('payment.failed', (r) => {
        setError(r.error?.description || 'Payment failed. Please try again.');
      });
      razorpay.open();
    } catch (err) {
      setError(err.message);
      setPaymentLoading(false);
    }
  };

  return (
    <>
      <form onSubmit={submit} className="mx-auto w-full max-w-6xl px-3 py-4 sm:px-4">
        <button type="button" onClick={() => navigate(-1)} className="mb-3 flex items-center gap-2 rounded-full bg-white/85 px-4 py-2 text-sm text-[#292447]">
          <FaArrowLeft /> Change seats
        </button>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3 lg:grid-rows-[auto_1fr] lg:items-start">
          <aside className="overflow-hidden rounded-2xl bg-[#292447] text-white shadow-xl lg:col-start-3 lg:row-start-1">
            <div className="p-5">
              <h2 className="text-lg font-semibold">{bus.busname}</h2>
              <p className="text-xs text-sky-200">{bus.busac ? 'AC' : 'Non-AC'} {bus.bustype}</p>
              {travelDate && <p className="mt-2 text-sm">{travelDate}</p>}
              <div className="mt-4 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-2xl font-semibold">{bus.departuretime}</p>
                  <p className="break-words text-sm">{bus.cityfrom}</p>
                </div>
                <div className="flex-1 border-t-2 border-dashed border-sky-300/60 text-center text-[11px] text-sky-200">
                  {TimeCalculation(String((bus.duration / 3600).toFixed(2)))}
                </div>
                <div className="min-w-0 text-right">
                  <p className="text-2xl font-semibold">{ArrivalTime(bus.departuretime, bus.duration)}</p>
                  <p className="break-words text-sm">{bus.cityto}</p>
                </div>
              </div>
            </div>
            <div className="flex flex-wrap gap-2 border-t border-dashed border-white/30 px-5 py-3">
              {seats.map((s) => (
                <span key={s.id} className="rounded-lg bg-white/15 px-2.5 py-1 text-xs">{s.id} · {deckName(s.id)}</span>
              ))}
            </div>
          </aside>

          <div className="flex min-w-0 flex-col gap-4 lg:col-span-2 lg:col-start-1 lg:row-span-2 lg:row-start-1">
            <Section title="Passengers" note={`${Math.min(shown, seats.length)} of ${seats.length} added. Names as on each traveller’s ID.`}>
              {seats.slice(0, shown).map((s, i) => (
                <PassengerCard key={s.id} index={i} seatId={s.id} profile={profile} value={people[s.id]}
                  taken={seats.filter((x) => x.id !== s.id).map((x) => people[x.id]?.source)}
                  onChange={(v) => { setPeople((p) => ({ ...p, [s.id]: v })); setError(''); }} />
              ))}
              {shown < seats.length && (
                <button type="button" onClick={() => { setShown(shown + 1); setError(''); }}
                  className="min-h-11 w-full rounded-lg border-2 border-dashed border-sky-600 text-sm font-semibold text-sky-800 hover:bg-sky-50 sm:col-span-2">
                  + Add passenger for seat {seats[shown].id}
                </button>
              )}
            </Section>

            <TicketDelivery send={send} setSend={setSend} form={form} setForm={setForm} />

            <Section title="Pick-up and drop">
              <StopField label="Pick-up point" city={bus.cityfrom} options={bus.pickupPoints} {...bind('pickup')} />
              <StopField label="Drop point" city={bus.cityto} options={bus.dropPoints} {...bind('drop')} />
            </Section>

            <Section title="Your address">
              <Field label="House number, street, area" wide><input required className={field} autoComplete="street-address" {...bind('address')} /></Field>
              <Field label="City"><input required className={field} {...bind('city')} /></Field>
              <Field label="PIN code"><input required inputMode="numeric" pattern="[1-9][0-9]{5}" maxLength={6} title="6-digit PIN code" className={field} {...bind('pincode')} /></Field>
              <Field label="State" wide>
                <select required className={field} {...bind('state')}>
                  <option value="" disabled>Choose your state</option>
                  {states.map((s) => <option key={s.isoCode}>{s.name}</option>)}
                </select>
              </Field>
            </Section>
          </div>

          <aside className={`${card} lg:col-start-3 lg:row-start-2`}>
            <h2 className="text-lg font-semibold text-[#292447]">Fare summary</h2>
            <ul className="mt-3 space-y-2">
              {fareGroups.map((g) => (
                <li key={g.key} className="rounded-xl bg-sky-50 p-3">
                  <div className="flex items-baseline justify-between gap-3">
                    <p className="text-sm font-semibold text-[#292447]">{g.type === 'sleeper' ? 'Sleeper' : 'Seater'}</p>
                    <p className="font-semibold">{money(g.price * g.ids.length)}</p>
                  </div>
                  <p className="text-xs text-slate-600">{g.ids.length} × {money(g.price)} · {g.ids.join(', ')}</p>
                </li>
              ))}
            </ul>
            {coupon ? (
              <div className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-2">
                <p className="text-sm text-emerald-800"><b>{coupon.code}</b> applied</p>
                <button type="button" onClick={() => setCoupon(null)} className="min-h-11 text-sm font-semibold text-red-700">Remove</button>
              </div>
            ) : (
              <button type="button" onClick={() => setCouponOpen(true)} className="mt-3 min-h-11 w-full rounded-xl border-2 border-dashed border-sky-600 text-sm font-semibold text-sky-800 hover:bg-sky-50">
                Apply coupon
              </button>
            )}
            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between"><dt>Base fare</dt><dd>{money(baseFare)}</dd></div>
              {discount > 0 && <div className="flex justify-between text-emerald-700"><dt>Coupon discount</dt><dd>−{money(discount)}</dd></div>}
              <div className="flex justify-between"><dt>GST{bus.busac ? ` (${GST_RATE_AC * 100}%)` : ''}</dt><dd>{money(gst)}</dd></div>
              <div className="flex justify-between"><dt>Convenience fee</dt><dd>{money(CONVENIENCE_FEE)}</dd></div>
              <div className="flex justify-between border-t border-dashed border-slate-300 pt-3 text-lg font-bold text-[#292447]"><dt>Total</dt><dd>{money(total)}</dd></div>
            </dl>
            {error && <p role="alert" className="mt-3 hidden text-sm text-red-700 lg:block">{error}</p>}
            <button type="submit" disabled={paymentLoading} className="mt-4 hidden w-full rounded-xl bg-sky-700 py-3 font-semibold text-white disabled:opacity-50 lg:block">
              {paymentLoading ? 'Processing...' : `Proceed to Pay ${money(total)}`}
            </button>
          </aside>
        </div>

        <div className="sticky bottom-0 z-10 mt-4 rounded-t-2xl bg-white/95 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-4px_20px_rgba(15,23,42,0.15)] backdrop-blur lg:hidden">
          {error && <p role="alert" className="mb-2 text-sm text-red-700">{error}</p>}
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs text-slate-600">Total for {seats.length} seat{seats.length > 1 ? 's' : ''}</p>
              <p className="text-lg font-bold text-[#292447]">{money(total)}</p>
            </div>
            <button type="submit" disabled={paymentLoading} className="min-h-11 rounded-xl bg-sky-700 px-5 font-semibold text-white disabled:opacity-50">
              {paymentLoading ? 'Processing...' : 'Pay'}
            </button>
          </div>
        </div>
      </form>
      {couponOpen && <CouponDialog fare={baseFare} onApply={setCoupon} onClose={() => setCouponOpen(false)} />}
    </>
  );
}