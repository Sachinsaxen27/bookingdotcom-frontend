import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
const QR_IMAGE = '/qr.jpeg';        // put your GPay QR screenshot in /public
const UPI_ID = 'saxenasachin186@oksbi';
const GPAY_NUMBER = '+91 7355547632';
const PAYEE = 'MyBooking';



const card = 'rounded-2xl border border-white/70 bg-white/90 backdrop-blur-md shadow-xl shadow-slate-900/10 p-4 sm:p-6';
const primary = 'min-h-12 w-full rounded-xl bg-sky-700 px-4 font-semibold text-white hover:bg-sky-800 disabled:bg-slate-300';

const loadRazorpay = () =>
  new Promise((resolve, reject) => {
    if (window.Razorpay) return resolve();
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = resolve;
    script.onerror = () => { script.remove(); reject(new Error('Could not load the payment window.')); };
    document.body.appendChild(script);
  });

const post = async (url, body) => {
  const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  if (!res.ok) throw new Error('Payment server error. Please try again.');
  return res.json();
};

const CopyRow = ({ label, value }) => {
  const [copied, setCopied] = useState(false);
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl bg-sky-50 px-3 py-2">
      <div className="min-w-0">
        <p className="text-xs text-slate-600">{label}</p>
        <p className="break-all font-semibold text-[#292447]">{value}</p>
      </div>
      <button type="button" className="min-h-11 shrink-0 text-sm font-semibold text-sky-700"
        onClick={() => navigator.clipboard?.writeText(value).then(() => setCopied(true))}>
        {copied ? 'Copied' : 'Copy'}
      </button>
    </div>
  );
};

export default function PaymentPage() {
  const navigate = useNavigate();
  const booking = JSON.parse(sessionStorage.getItem('BookingDetails'));
  const [method, setMethod] = useState('upi');
  const [utr, setUtr] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  if (!booking) {
    return (
      <div className={`${card} mx-auto mt-10 max-w-md text-center`}>
        <p className="mb-3">There is no booking to pay for.</p>
        <button className={primary} onClick={() => navigate('/')}>Search buses</button>
      </div>
    );
  }

  const total = booking.fare.total;
  const upiLink = `upi://pay?pa=${encodeURIComponent(UPI_ID)}&pn=${encodeURIComponent(PAYEE)}&am=${total.toFixed(2)}&cu=INR`;

  const finish = (payment) => {
    sessionStorage.setItem('PaymentDetails', JSON.stringify(payment));
    navigate('/confirm-ticket', { replace: true });
  };

  const submitUpi = async (e) => {
    e.preventDefault();
    setBusy(true); setError('');
    try {
      await post('/api/payments/upi', { utr, booking });
      finish({ method: 'upi', utr, status: 'pending' });
    } catch (err) { setError(err.message); setBusy(false); }
  };

  // card details are typed inside Razorpay's window, never in this app
  const payByCard = async () => {
    setBusy(true); setError('');
    try {
      const key = import.meta.env.VITE_RAZORPAY_KEY_ID;
      if (!key) throw new Error('Card payment is not set up: add VITE_RAZORPAY_KEY_ID to .env and restart Vite.');
      await loadRazorpay();
      let order;
      try {
        order = await post('/api/payments/order', { booking });
      } catch (err) {
        // local testing only: show the form with a test key even if the server isn't ready
        if (!(import.meta.env.DEV && key.startsWith('rzp_test_'))) throw err;
        order = { amount: Math.round(total * 100) };
      }
      const checkout = new window.Razorpay({
        key,
        ...(order.id && { order_id: order.id }),
        amount: order.amount,
        currency: 'INR',
        name: PAYEE,
        prefill: { email: booking.email, contact: booking.phone },
        theme: { color: '#292447' },
        handler: async (response) => {
          if (!order.id) return finish({ method: 'card', id: response.razorpay_payment_id, status: 'test' });
          try {
            await post('/api/payments/verify', response);
            finish({ method: 'card', id: response.razorpay_payment_id, status: 'paid' });
          } catch {
            setError(`Payment received but not verified. Do not pay again. Reference: ${response.razorpay_payment_id}`);
          }
        },
        modal: { ondismiss: () => setBusy(false) },
      });
      checkout.on('payment.failed', (r) => setError(r.error.description));
      checkout.open();
    } catch (err) { setError(err.message); setBusy(false); }
  };

  return (
    <main className="mx-auto w-full max-w-xl px-3 py-4 sm:py-8">
      <div className="mb-4 rounded-2xl bg-[#292447] p-5 text-center text-white shadow-xl">
        <p className="text-sm text-sky-200">Amount to pay</p>
        <p className="text-4xl font-bold">₹{total.toLocaleString('en-IN')}</p>
      </div>

      <div className={card}>
        <div className="grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1">
          {[['upi', 'GPay / UPI'], ['card', 'Debit / credit card']].map(([key, label]) => (
            <button key={key} type="button" aria-pressed={method === key} disabled={busy}
              onClick={() => { setMethod(key); setError(''); if (key === 'card') payByCard(); }}
              className={`min-h-11 rounded-lg px-2 text-sm font-semibold ${method === key ? 'bg-white text-[#292447] shadow' : 'text-slate-600'}`}>
              {label}
            </button>
          ))}
        </div>

        {method === 'upi' ? (
          <form onSubmit={submitUpi} className="mt-4 space-y-3">
            <img src={QR_IMAGE} alt="GPay QR code" className="mx-auto aspect-square w-full max-w-60 rounded-xl border border-slate-200 bg-white object-contain p-2" />
            <p className="text-center text-sm text-slate-600">Scan to pay exactly ₹{total}</p>
            <a href={upiLink} className={`${primary} flex items-center justify-center md:hidden`}>Open UPI app</a>
            <CopyRow label="UPI ID" value={UPI_ID} />
            <CopyRow label="GPay number" value={GPAY_NUMBER} />
            <label className="block text-sm font-medium text-slate-700">
              After paying, enter the 12-digit UPI reference (UTR)
              <input required inputMode="numeric" pattern="[0-9]{12}" maxLength={12} value={utr}
                onChange={(e) => setUtr(e.target.value.replace(/\D/g, ''))}
                className="mt-1 h-12 w-full rounded-lg border border-slate-300 bg-white px-3 text-base outline-none focus:ring-2 focus:ring-sky-300" />
            </label>
            <button type="submit" disabled={busy} className={primary}>{busy ? 'Submitting…' : 'Submit for verification'}</button>
          </form>
        ) : (
          <div className="mt-4 space-y-3">
            <p className="text-sm text-slate-600">You’ll enter your card details in Razorpay’s secure window.</p>
            <button type="button" disabled={busy} onClick={payByCard} className={primary}>{busy ? 'Please wait…' : `Pay ₹${total} by card`}</button>
          </div>
        )}
        {error && <p role="alert" className="mt-3 break-words text-sm text-red-700">{error}</p>}
      </div>

      <button type="button" onClick={() => navigate(-1)} className="mt-3 min-h-11 w-full rounded-xl bg-white/85 text-sm text-[#292447]">Back to details</button>
    </main>
  );
}