// src/Utills/seatRules.js  -  sleeper gender rule helpers (the server enforces the same rule)
const ALL = ['MALE', 'FEMALE'];

// GET /seats response array -> { L2: { seatNumber, status, gender, adjacentSeats, allowedGenders, price, ... } }
export const seatInfoMap = (seats = []) => Object.fromEntries(seats.map((s) => [s.seatNumber, s]));

// free sleeper seat next to a woman: only a woman can book it on her own
export const isLadiesOnly = (info) =>
  Boolean(info) && info.status === 'AVAILABLE' && Array.isArray(info.allowedGenders) &&
  info.allowedGenders.length === 1 && info.allowedGenders[0] === 'FEMALE';

// Allowed passenger genders per selected seat. If the neighbouring berth is ALSO in this selection,
// both genders are fine (same booking). Accepts the seats array or the seatInfoMap object.
export function allowedGendersForSelection(seats, selectedSeatNumbers) {
  const list = Array.isArray(seats) ? seats : Object.values(seats || {});
  const byNo = new Map(list.map((s) => [s.seatNumber, s]));
  const selected = new Set(selectedSeatNumbers);
  const result = {};
  for (const no of selectedSeatNumbers) {
    const seat = byNo.get(no);
    if (!seat) continue;
    if (seat.seatType !== 'SLEEPER') { result[no] = ['MALE', 'FEMALE', 'OTHER']; continue; }
    let allowed = [...ALL];
    for (const adjNo of seat.adjacentSeats || []) {
      if (selected.has(adjNo)) continue;
      const adj = byNo.get(adjNo);
      if (adj && adj.status !== 'AVAILABLE' && adj.gender) allowed = allowed.filter((g) => g === adj.gender);
    }
    result[no] = allowed;
  }
  return result;
}

// passengers: [{ seatNumber, gender: 'MALE' | 'FEMALE' | 'OTHER' | '' }]  ->  { L2: 'message' }
export function validatePassengerGenders(seats, passengers) {
  const allowed = allowedGendersForSelection(seats, passengers.map((p) => p.seatNumber));
  const errors = {};
  for (const p of passengers) {
    const ok = allowed[p.seatNumber];
    if (!ok || !p.gender || ok.includes(p.gender)) continue;
    errors[p.seatNumber] = ok.length === 1
      ? `Seat ${p.seatNumber} is next to a ${ok[0].toLowerCase()} passenger, so only a ${ok[0].toLowerCase()} passenger can take it.`
      : `Seat ${p.seatNumber}: sleeper berths need a male or female passenger.`;
  }
  return errors;
}