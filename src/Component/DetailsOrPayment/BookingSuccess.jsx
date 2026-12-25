import React, { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion';
import confetti from 'canvas-confetti';
import { getBooking } from '../../Utills/seatApi';
import { downloadTicket, formatDate } from '../../Utills/eTicket';

export default function BookingSuccess() {
  const { bookingId } = useParams();
  const { state } = useLocation();
  const navigate = useNavigate();
  const still = useReducedMotion();
  const [booking, setBooking] = useState(null);
  const [error, setError] = useState('');
  const started = useRef(false);

  // Back button on this page goes to the main page, not to the booking steps
  useEffect(() => {
    // add one spare history entry (only once) for the first Back press to use up
    if (!window.history.state?.successGuard) {
      window.history.pushState({ ...window.history.state, successGuard: true }, '');
    }
    const goHome = () => navigate('/', { replace: true });
    window.addEventListener('popstate', goHome);
    return () => window.removeEventListener('popstate', goHome);
  }, [navigate]);

  // 3D tilt that follows the pointer
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const rotateY = useSpring(useTransform(px, [-0.5, 0.5], [-12, 12]));
  const rotateX = useSpring(useTransform(py, [-0.5, 0.5], [10, -10]));
  const tilt = (e) => {
    if (still) return;
    const box = e.currentTarget.getBoundingClientRect();
    px.set((e.clientX - box.left) / box.width - 0.5);
    py.set((e.clientY - box.top) / box.height - 0.5);
  };
  const reset = () => { px.set(0); py.set(0); };

  const download = (data) =>
    downloadTicket(data, state?.busName).catch(() => setError('The PDF could not be created. Try the download button again.'));

  useEffect(() => {
    getBooking(bookingId)
      .then(({ booking: data }) => {
        if (data.bookingStatus !== 'CONFIRMED') return setError('This booking is not confirmed yet.');
        setBooking(data);
        // download once, not again on refresh
        const key = `ticket-downloaded-${data.bookingId}`;
        if (started.current || sessionStorage.getItem(key)) return;
        started.current = true;
        sessionStorage.setItem(key, '1');
        confetti({ particleCount: 140, spread: 90, origin: { y: 0.35 }, colors: ['#FFB703', '#38bdf8', '#ffffff'], disableForReducedMotion: true });
        download(data);
      })
      .catch((err) => setError(err.message));
  }, [bookingId]); // eslint-disable-line react-hooks/exhaustive-deps

  // same path as the Back button: going back one step triggers goHome above
  const home = (
    <button onClick={() => navigate(-1)} className="min-h-11 w-full rounded-xl border border-white/40 font-semibold text-white hover:bg-white/10">
      Back to home
    </button>
  );

  return (
    <main className="flex min-h-screen items-center justify-center bg-linear-to-b from-[#292447] to-[#15122b] px-4 py-8" style={{ perspective: 1000 }}>
      <div className="w-full max-w-sm space-y-4 text-center">
        {!booking ? (
          <>
            <p role="status" className="text-white">{error || 'Fetching your ticket…'}</p>
            {error && home}
          </>
        ) : (
          <>
            <h1 className="text-3xl font-bold text-white">Booking confirmed</h1>

            {/* bus drives in along the road */}
            <div aria-hidden="true" className="overflow-hidden border-b-2 border-dashed border-sky-300/50">
              <motion.div className="text-4xl" initial={still ? false : { x: '-60%' }} animate={{ x: '40%' }} transition={{ duration: 2, ease: 'easeOut' }}>
                <span className="inline-block -scale-x-100">🚌</span>
              </motion.div>
            </div>

            <motion.div
              onPointerMove={tilt}
              onPointerLeave={reset}
              style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
              initial={still ? false : { opacity: 0, scale: 0.7 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ type: 'spring', bounce: 0.4, delay: 0.3 }}
              className="rounded-3xl bg-white text-left shadow-2xl"
            >
              <div className="p-5" style={{ transform: 'translateZ(30px)' }}>
                <p className="text-xs text-slate-500">Booking ID {booking.bookingId}</p>
                <p className="mt-1 text-xl font-bold text-[#292447]">{booking.journey.source} → {booking.journey.destination}</p>
                <p className="text-sm text-slate-600">
                  {formatDate(booking.journey.departureDate)}{booking.journey.departureTime && ` at ${booking.journey.departureTime}`}
                </p>
              </div>
              <div className="flex justify-between border-t-2 border-dashed border-slate-300 p-5 text-[#292447]">
                <p className="text-sm">Seats<br /><b className="text-lg">{booking.passengers.map((p) => p.seatNumber).join(', ')}</b></p>
                <p className="text-right text-sm">Total paid<br /><b className="text-lg">₹{Number(booking.pricing?.totalAmount || 0).toLocaleString('en-IN')}</b></p>
              </div>
            </motion.div>

            {error && <p role="alert" className="text-sm text-red-300">{error}</p>}
            <button onClick={() => download(booking)} className="min-h-11 w-full rounded-xl bg-[#FFB703] font-semibold text-[#292447]">
              Download e-ticket
            </button>
            {home}
          </>
        )}
      </div>
    </main>
  );
}