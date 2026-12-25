// src/Utills/seatApi.js  -  all calls to the seat-booking backend
const BASE = import.meta.env.VITE_BASE_URL || 'http://localhost:5000/api/v1/seat-booking';

// your app keeps the login token in sessionStorage (see the billing page)
const getToken = () => sessionStorage.getItem('auth-token');

// DistanceTimeDate.date -> "YYYY-MM-DD" (returns '' if it is not a valid date string)
export const toJourneyDate = (value) => {
  const d = String(value ?? '').slice(0, 10);
  return /^\d{4}-\d{2}-\d{2}$/.test(d) ? d : '';
};

async function request(path, { method = 'GET', body, auth = false } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (auth) {
    const token = getToken();
    if (token) headers['auth-token'] = token;
  }
  const res = await fetch(`${BASE}${path}`, { method, headers, body: body ? JSON.stringify(body) : undefined });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.message || data.error || 'Request failed');
    err.status = res.status;
    err.code = data.code;
    err.details = data.details;
    throw err;
  }
  return data;
}

// export const getSeats = (busId, journeyDate) => request(`/seats?busId=${busId}&journeyDate=${journeyDate}`);
export const getSeats = (busId, journeyDate, source, destination) =>
  request(`seat-booking/seats?${new URLSearchParams({ busId, journeyDate, source, destination })}`);
export const createBooking = (payload) => request('seat-booking/bookings', { method: 'POST', body: payload, auth: true });
export const verifyPayment = (razorpayResponse) => request('seat-booking/payments/verify', { method: 'POST', body: razorpayResponse, auth: true });
export const reportPaymentFailure = (bookingId, reason) =>
  request('/payments/failure', { method: 'POST', body: { bookingId, reason }, auth: true });
export const getBooking = (bookingId) => request(`seat-booking/bookings/${bookingId}`, { auth: true });
export const getMyBookings = (page = 1) => request(`seat-booking/bookings-list?page=${page}`, { auth: true });
export const cancelBooking = (bookingId, reason) =>
  request(`seat-booking/bookings/${bookingId}/cancel`, { method: 'POST', body: { reason }, auth: true });