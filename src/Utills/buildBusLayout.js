// // Converts YOUR bus object (bustype, bustotalseat, busbookedseat, seaterSeats, prices)
// // into the seat list that the 3D scene draws. Index / label rules are the same as
// // your old 2D layout, so selectedSeats keeps the shape { id, index, seatType }.

// const COLORS = { seat: 0xc9784a, single: 0x2dd4bf, double: 0xf472b6 };

// export const seatPrice = (bus, seatType) =>
//   seatType === 'sleeper'
//     ? Number(bus?.bussleeperprice ?? bus?.bussittingprice ?? 0)
//     : Number(bus?.bussittingprice ?? 0);

// export function buildBusLayout(bus) {
//   const total = Number(bus?.bustotalseat) || 0;
//   const booked = Number(bus?.busbookedseat) || 0;
//   const seats = [];
//   const push = (o) => seats.push({ deck: 'lower', y: 0, ...o, booked: o.index < booked });
//   const pitchFor = (rows) => (rows > 10 ? 18 / (rows - 1) : 2);

//   // ---------- SEATER: 5 per row (2 | aisle | 3) ----------
//   if (bus?.bustype === 'Seater') {
//     const rows = Math.ceil(total / 5);
//     const pitch = pitchFor(rows);
//     const X = [-2.05, -1.25, 0.45, 1.25, 2.05];
//     for (let r = 0; r < rows; r++)
//       for (let c = 0; c < 5; c++) {
//         const index = r * 5 + c;
//         if (index >= total) continue;
//         push({
//           id: `${String.fromCharCode(65 + c)}${r + 1}`, index, seatType: 'seater', k: 'seat',
//           x: X[c], z: -8 + r * pitch, sx: 0.8, price: seatPrice(bus, 'seater'), col: COLORS.seat, tag: 'Seater',
//         });
//       }
//     return { seats, shell: 'seater', aisleX: -0.4, hasUpper: false };
//   }

//   // helper: one sleeper berth
//   const berth = (deck, index, z, slot) => {
//     const upper = deck === 'upper';
//     const left = slot === 0;
//     push({
//       id: `${upper ? 'U' : 'L'}${index + 1}`, index, seatType: 'sleeper', deck, k: 'single',
//       x: left ? -1.9 : slot === 1 ? 0.85 : 1.95, w: left ? 1.4 : 1.1, y: upper ? 3.2 : 0.8, z,
//       price: seatPrice(bus, 'sleeper'), col: left ? COLORS.single : COLORS.double,
//       tag: `${upper ? 'Upper' : 'Lower'} sleeper`,
//     });
//   };

//   // ---------- SLEEPER: each row = 1 single + 2 side-by-side berths ----------
//   if (bus?.bustype === 'Sleeper') {
//     const totalRows = Math.ceil(total / 3);
//     const lowerRows = Math.ceil(totalRows / 2);
//     const upperRows = totalRows - lowerRows;
//     let n = 0;
//     [['lower', lowerRows], ['upper', upperRows]].forEach(([deck, rows]) => {
//       const pitch = pitchFor(rows);
//       for (let r = 0; r < rows; r++)
//         for (let slot = 0; slot < 3; slot++, n++)
//           if (n < total) berth(deck, n, -9 + r * pitch, slot);
//     });
//     return { seats, shell: 'sleeper', aisleX: -0.45, hasUpper: upperRows > 0 };
//   }

//   // ---------- HYBRID (seater + sleeper) ----------
//   // Lower deck: single berths on the left, `seaterSeats` seats on the right behind the driver
//   // (2 per row), remaining right rows are sleeper berths. Upper deck: all sleepers.
//   const seaterSeats = Number(bus?.seaterSeats) || 0;
//   const seatRows = Math.ceil(seaterSeats / 2);
//   const LOWER_ROWS = 7;
//   let n = 0;
//   for (let r = 0; r < LOWER_ROWS; r++) {
//     const z = -9 + r * 2;
//     if (n < total) berth('lower', n++, z, 0);
//     for (let c = 0; c < 2; c++) {
//       if (n >= total) break;
//       if (r < seatRows) {
//         if (r * 2 + c >= seaterSeats) continue;
//         push({
//           id: `L${n + 1}`, index: n, seatType: 'seater', k: 'seat', x: c ? 1.95 : 0.85, z,
//           price: seatPrice(bus, 'seater'), col: COLORS.seat, tag: 'Seater',
//         });
//         n++;
//       } else berth('lower', n++, z, c + 1);
//     }
//   }
//   const upperRows = Math.ceil(Math.max(total - n, 0) / 3);
//   const pitch = pitchFor(upperRows);
//   for (let r = 0; r < upperRows; r++)
//     for (let slot = 0; slot < 3; slot++) if (n < total) berth('upper', n++, -9 + r * pitch, slot);
//   return { seats, shell: 'sleeper', aisleX: -0.45, hasUpper: upperRows > 0 };
// }
// Converts the bus object (bustotalseat, sleeperSeats, seaterSeats, busbookedseat, prices)
// into the seat list that the 3D scene draws. selectedSeats keeps the shape { id, index, seatType }.

const COLORS = { seat: 0xc9784a, single: 0x2dd4bf, double: 0xf472b6 };

export const seatPrice = (bus, seatType) =>
  seatType === 'sleeper'
    ? Number(bus?.bussleeperprice ?? bus?.bussittingprice ?? 0)
    : Number(bus?.bussittingprice ?? 0);

export function buildBusLayout(bus) {
  const seaterSeats = Number(bus?.seaterSeats) || 0;
  const sleeperSeats = Number(bus?.sleeperSeats) || 0;
  const total = Number(bus?.bustotalseat) || seaterSeats + sleeperSeats;
  const booked = Number(bus?.busbookedseat) || 0;
  const seats = [];
  const push = (o) => seats.push({ deck: 'lower', y: 0, ...o, booked: o.index < booked });
  const pitchFor = (rows) => (rows > 10 ? 18 / (rows - 1) : 2);

  // seat counts decide the type; bustype is only the fallback
  const type = seaterSeats && sleeperSeats ? 'Hybrid'
    : seaterSeats ? 'Seater'
    : sleeperSeats ? 'Sleeper'
    : bus?.bustype;

  // ---------- SEATER: 5 per row (2 | aisle | 3) ----------
  if (type === 'Seater') {
    const rows = Math.ceil(total / 5);
    const pitch = pitchFor(rows);
    const X = [-2.05, -1.25, 0.45, 1.25, 2.05];
    for (let r = 0; r < rows; r++)
      for (let c = 0; c < 5; c++) {
        const index = r * 5 + c;
        if (index >= total) continue;
        push({
          id: `${String.fromCharCode(65 + c)}${r + 1}`, index, seatType: 'seater', k: 'seat',
          x: X[c], z: -8 + r * pitch, sx: 0.8, price: seatPrice(bus, 'seater'), col: COLORS.seat, tag: 'Seater',
        });
      }
    return { seats, shell: 'seater', aisleX: -0.4, hasUpper: false };
  }

  // helper: one sleeper berth
  const berth = (deck, index, z, slot) => {
    const upper = deck === 'upper';
    const left = slot === 0;
    push({
      id: `${upper ? 'U' : 'L'}${index + 1}`, index, seatType: 'sleeper', deck, k: 'single',
      x: left ? -1.9 : slot === 1 ? 0.85 : 1.95, w: left ? 1.4 : 1.1, y: upper ? 3.2 : 0.8, z,
      price: seatPrice(bus, 'sleeper'), col: left ? COLORS.single : COLORS.double,
      tag: `${upper ? 'Upper' : 'Lower'} sleeper`,
    });
  };

  // ---------- SLEEPER: each row = 1 single + 2 side-by-side berths ----------
  if (type === 'Sleeper') {
    const totalRows = Math.ceil(total / 3);
    const lowerRows = Math.ceil(totalRows / 2);
    const upperRows = totalRows - lowerRows;
    let n = 0;
    [['lower', lowerRows], ['upper', upperRows]].forEach(([deck, rows]) => {
      const pitch = pitchFor(rows);
      for (let r = 0; r < rows; r++)
        for (let slot = 0; slot < 3; slot++, n++)
          if (n < total) berth(deck, n, -9 + r * pitch, slot);
    });
    return { seats, shell: 'sleeper', aisleX: -0.45, hasUpper: upperRows > 0 };
  }

  // ---------- HYBRID (seater + sleeper) ----------
  // Lower deck: single berths on the left, seats on the right behind the driver (2 per row),
  // then sleeper berths. Upper deck: all sleepers.
  // The lower deck gets as many rows as needed so the upper deck is never longer.
  const seatRows = Math.ceil(seaterSeats / 2);
  let lowerRows = Math.max(seatRows, 1);
  while (total - (3 * lowerRows - (seaterSeats % 2)) > 3 * lowerRows) lowerRows++;

  let n = 0;
  for (let r = 0; r < lowerRows; r++) {
    const z = -9 + r * 2;
    if (n < total) berth('lower', n++, z, 0);
    for (let c = 0; c < 2; c++) {
      if (n >= total) break;
      if (r < seatRows) {
        if (r * 2 + c >= seaterSeats) continue;
        push({
          id: `L${n + 1}`, index: n, seatType: 'seater', k: 'seat', x: c ? 1.95 : 0.85, z,
          price: seatPrice(bus, 'seater'), col: COLORS.seat, tag: 'Seater',
        });
        n++;
      } else berth('lower', n++, z, c + 1);
    }
  }

  const upperRows = Math.ceil(Math.max(total - n, 0) / 3);
  // if the upper deck is one row short, spread it to the same length as the lower deck
  const upperPitch = upperRows > 1 && lowerRows - upperRows === 1 ? (2 * (lowerRows - 1)) / (upperRows - 1) : 2;
  for (let r = 0; r < upperRows; r++)
    for (let slot = 0; slot < 3; slot++) if (n < total) berth('upper', n++, -9 + r * upperPitch, slot);

  return { seats, shell: 'sleeper', aisleX: -0.45, hasUpper: upperRows > 0 };
}