// src/Utills/eTicket.js
import { jsPDF } from 'jspdf';
import QRCode from 'qrcode';

const NAVY = [41, 36, 71];
const AMBER = [255, 183, 3];
const GREY = [100, 116, 139];

export const formatDate = (value) =>
  value
    ? new Date(value).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
    : '-';

export async function downloadTicket(booking, busName = '') {
  const { bookingId, journey = {}, passengers = [], pricing = {} } = booking;
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });

  const write = (text, x, y, { size = 10, bold = false, color = NAVY, ...options } = {}) => {
    doc.setFont('helvetica', bold ? 'bold' : 'normal').setFontSize(size).setTextColor(...color);
    doc.text(Array.isArray(text) ? text : String(text || '-'), x, y, options);
  };

  // header
  doc.setFillColor(...NAVY).rect(0, 0, 210, 36, 'F');
  doc.setFillColor(...AMBER).rect(0, 36, 210, 2, 'F');
  write('MyBooking.com', 15, 17, { size: 20, bold: true, color: [255, 255, 255] });
  write('Bus e-ticket', 15, 26, { color: [186, 230, 253] });
  write(bookingId, 195, 17, { size: 14, bold: true, color: AMBER, align: 'right' });
  write(busName, 195, 26, { color: [255, 255, 255], align: 'right' });

  // route (long city names wrap)
  write(doc.setFontSize(18).splitTextToSize(journey.source || '-', 80), 15, 52, { size: 18, bold: true });
  write(doc.setFontSize(18).splitTextToSize(journey.destination || '-', 80), 195, 52, { size: 18, bold: true, align: 'right' });
  write(journey.departureTime, 15, 68, { size: 24, bold: true });
  write(journey.arrivalTime, 195, 68, { size: 24, bold: true, align: 'right' });
  write(formatDate(journey.departureDate), 15, 75, { color: GREY });
  write(journey.arrivalDate ? formatDate(journey.arrivalDate) : '', 195, 75, { color: GREY, align: 'right' });
  doc.setDrawColor(...AMBER).setLineWidth(0.6).setLineDashPattern([2, 2], 0).line(65, 65, 145, 65);

  write('Pick-up point', 15, 87, { size: 8, color: GREY });
  write(doc.splitTextToSize(journey.pickupPoint || '-', 80), 15, 93);
  write('Drop point', 115, 87, { size: 8, color: GREY });
  write(doc.splitTextToSize(journey.dropPoint || '-', 80), 115, 93);

  // passengers
  let y = 112;
  doc.setFillColor(240, 249, 255).rect(15, y - 6, 180, 9, 'F');
  ['Passenger', 'Age', 'Gender', 'Seat'].forEach((h, i) => write(h, [18, 115, 138, 172][i], y, { bold: true }));
  passengers.forEach((p) => {
    y += 9;
    if (y > 270) { doc.addPage(); y = 20; }
    write(doc.splitTextToSize(p.name || '-', 90)[0], 18, y);
    write(p.age, 115, y);
    write(p.gender, 138, y);
    write(p.seatNumber, 172, y, { bold: true });
  });

  // tear line, QR and fare
  y += 14;
  if (y > 220) { doc.addPage(); y = 20; }
  doc.setDrawColor(...GREY).setLineWidth(0.3).line(15, y, 195, y);
  doc.setLineDashPattern([], 0);
  const qr = await QRCode.toDataURL(bookingId, { margin: 1, width: 300 });
  doc.addImage(qr, 'PNG', 15, y + 8, 40, 40);
  write('Show this code while boarding', 15, y + 54, { size: 8, color: GREY });
  write('Total paid', 195, y + 18, { color: GREY, align: 'right' });
  // the built-in PDF font has no rupee symbol
  write(`Rs. ${Number(pricing.totalAmount || 0).toLocaleString('en-IN')}`, 195, y + 29, { size: 22, bold: true, align: 'right' });
  write('Carry a valid photo ID. Arrive 15 minutes before departure.', 105, 288, { size: 8, color: GREY, align: 'center' });

  doc.save(`e-ticket-${bookingId}.pdf`);
}
