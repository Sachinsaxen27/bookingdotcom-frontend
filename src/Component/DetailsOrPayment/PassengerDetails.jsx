// import React from 'react';
// import PhoneInputModule from 'react-phone-input-2';
// import 'react-phone-input-2/lib/style.css';

// const PhoneInput = PhoneInputModule.default || PhoneInputModule;
// const field = 'w-full min-w-0 h-11 rounded-lg border border-slate-300 bg-white px-3 text-base sm:text-sm text-slate-900 outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-200 read-only:bg-slate-100 disabled:bg-slate-100';

// // Adjust these if your API uses other field names
// const savedList = (profile) => profile?.passengers || [];

// const ageFrom = (dob) => {
//   if (!dob) return '';
//   const birth = new Date(dob), now = new Date();
//   let age = now.getFullYear() - birth.getFullYear();
//   if (now < new Date(now.getFullYear(), birth.getMonth(), birth.getDate())) age -= 1;
//   return age;
// };

// const toGender = (g) => (g ? g[0].toUpperCase() + g.slice(1).toLowerCase() : '');

// function sourceData(source, profile) {
//   if (source === 'self') return { name: profile?.name, age: ageFrom(profile?.user_dob), gender: toGender(profile?.gender) };
//   const p = savedList(profile).find((x) => x._id === source);
//   return p ? { name: p.name, age: p.passengerAge, gender: toGender(p.passengerGender) } : {};
// }

// // Final values for one seat: API data first, typed data fills any gaps
// export function resolvePerson(value = {}, profile) {
//   const source = value.source || 'new';
//   const base = sourceData(source, profile);
//   return {
//     source,
//     name: base.name || value.name || '',
//     age: base.age || value.age || '',
//     gender: base.gender || value.gender || '',
//     save: source === 'new' && Boolean(value.save),
//   };
// }

// // export default function PassengerCard({ index, seatId, profile, value, taken, onChange }) {
// export default function PassengerCard({ index, seatId, profile, value, taken, onChange, allowedGenders, genderError }) {
//   const person = resolvePerson(value, profile);
//   const base = sourceData(person.source, profile);
//   const saved = savedList(profile);
//   const set = (patch) => onChange({ ...value, ...patch });
//   // switching source clears anything typed for the previous person
//   const choose = (source) => onChange({ source });

//   const tab = (active) => `min-h-11 rounded-lg px-3 text-sm font-semibold disabled:opacity-40 ${active ? 'bg-[#292447] text-white' : 'border border-slate-300 bg-white text-slate-700'}`;
//   const isSaved = !['self', 'new'].includes(person.source);

//   return (
//     <fieldset className="min-w-0 rounded-xl border border-sky-100 bg-sky-50/70 p-3 sm:col-span-2">
//       <legend className="rounded-full bg-[#292447] px-3 py-1 text-xs font-semibold text-white">
//         Passenger {index + 1} · Seat {seatId}
//       </legend>

//       <div className="mb-3 flex flex-wrap gap-2">
//         <button type="button" aria-pressed={person.source === 'self'} disabled={!profile || taken.includes('self')} onClick={() => choose('self')} className={tab(person.source === 'self')}>Myself</button>
//         <button type="button" aria-pressed={person.source === 'new'} onClick={() => choose('new')} className={tab(person.source === 'new')}>Someone new</button>
//         {saved.length > 0 && (
//           <select aria-label={`Saved passenger for seat ${seatId}`} value={isSaved ? person.source : ''} onChange={(e) => choose(e.target.value)} className={`${field} sm:w-56`}>
//             <option value="" disabled>Saved passengers</option>
//             {saved.map((p) => <option key={p._id} value={p._id} disabled={taken.includes(p._id)}>{p.name}</option>)}
//           </select>
//         )}
//       </div>

//       <div className="grid grid-cols-2 gap-2 md:grid-cols-[minmax(0,1fr)_6rem_8rem]">
//         <input required aria-label={`Name for seat ${seatId}`} placeholder="Full name" className={`${field} col-span-2 md:col-span-1`} value={person.name} readOnly={Boolean(base.name)} onChange={(e) => set({ name: e.target.value })} />
//         <input required type="number" min="1" max="120" aria-label={`Age for seat ${seatId}`} placeholder="Age" className={field} value={person.age} readOnly={Boolean(base.age)} onChange={(e) => set({ age: e.target.value })} />
//         <select required aria-label={`Gender for seat ${seatId}`} className={field} value={person.gender} disabled={Boolean(base.gender)} onChange={(e) => set({ gender: e.target.value })}>
//           <option value="" disabled>Gender</option>
//           {/* <option>Female</option><option>Male</option><option>Other</option> */}
//           {['Female', 'Male', 'Other'].map((g) => (
//             <option key={g} disabled={Boolean(allowedGenders) && !allowedGenders.includes(g.toUpperCase())}>{g}</option>
//           ))}
//         </select>
//       </div>
//       {genderError && <p role="alert" className="mt-2 text-sm text-red-700">{genderError}</p>}
//       {allowedGenders && allowedGenders.length === 1 && !genderError && (
//         <p className="mt-2 text-xs text-slate-600">
//           This berth is next to a {allowedGenders[0].toLowerCase()} passenger, so only a {allowedGenders[0].toLowerCase()} passenger can take it.
//         </p>
//       )}
//       {person.source === 'new' && (
//         <label className="mt-2 flex items-center gap-2 text-sm text-slate-700">
//           <input type="checkbox" checked={person.save} onChange={(e) => set({ save: e.target.checked })} />
//           Save this passenger for next time
//         </label>
//       )}
//     </fieldset>
//   );
// }

// export function TicketDelivery({ send, setSend, form, setForm }) {
//   const toggle = (key) => setSend({ ...send, [key]: !send[key] });

//   return (
//     <section className="rounded-2xl border border-white/70 bg-white/85 p-4 shadow-xl backdrop-blur-md sm:p-5">
//       <h2 className="text-lg font-semibold text-[#292447]">Send my ticket to</h2>
//       <p className="text-xs text-slate-600">Choose one or more.</p>
//       <div className="mt-3 flex flex-wrap gap-4 text-sm">
//         {[['sms', 'SMS'], ['whatsapp', 'WhatsApp'], ['email', 'Email']].map(([key, label]) => (
//           <label key={key} className="flex min-h-11 items-center gap-2">
//             <input type="checkbox" checked={send[key]} onChange={() => toggle(key)} /> {label}
//           </label>
//         ))}
//       </div>
//       <div className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-2">
//         {(send.sms || send.whatsapp) && (
//           <div className="min-w-0 text-xs font-medium text-slate-700">
//             <span className="mb-1 block">Mobile number</span>
//             <PhoneInput country="in" value={form.phone} onChange={(phone) => setForm((f) => ({ ...f, phone }))}
//               inputStyle={{ width: '100%', height: 44, borderColor: '#cbd5e1' }} buttonStyle={{ borderColor: '#cbd5e1' }} />
//             {send.whatsapp && (
//               <label className="mt-2 flex min-h-11 items-center gap-2 text-sm">
//                 <input type="checkbox" checked={form.isWhatsapp} onChange={(e) => setForm((f) => ({ ...f, isWhatsapp: e.target.checked }))} />
//                 This number is also on WhatsApp
//               </label>
//             )}
//           </div>
//         )}
//         {send.whatsapp && !form.isWhatsapp && (
//           <div className="min-w-0 text-xs font-medium text-slate-700">
//             <span className="mb-1 block">WhatsApp number</span>
//             <PhoneInput country="in" value={form.whatsapp} onChange={(whatsapp) => setForm((f) => ({ ...f, whatsapp }))}
//               inputStyle={{ width: '100%', height: 44, borderColor: '#cbd5e1' }} buttonStyle={{ borderColor: '#cbd5e1' }} />
//           </div>
//         )}
//         {send.email && (
//           <label className="block min-w-0 text-xs font-medium text-slate-700">
//             <span className="mb-1 block">Email</span>
//             <input type="email" required className={field} value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} />
//           </label>
//         )}
//       </div>
//     </section>
//   );
// }

import React, { useEffect } from 'react';
import { toast } from 'react-toastify';
import PhoneInputModule from 'react-phone-input-2';
import 'react-phone-input-2/lib/style.css';

const PhoneInput = PhoneInputModule.default || PhoneInputModule;
const field = 'w-full min-w-0 h-11 rounded-lg border border-slate-300 bg-white px-3 text-base sm:text-sm text-slate-900 outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-200 read-only:bg-slate-100 disabled:bg-slate-100';

// Adjust these if your API uses other field names
const savedList = (profile) => profile?.passengers || [];

const ageFrom = (dob) => {
  if (!dob) return '';
  const birth = new Date(dob), now = new Date();
  let age = now.getFullYear() - birth.getFullYear();
  if (now < new Date(now.getFullYear(), birth.getMonth(), birth.getDate())) age -= 1;
  return age;
};

const toGender = (g) => (g ? g[0].toUpperCase() + g.slice(1).toLowerCase() : '');

function sourceData(source, profile) {
  if (source === 'self') return { name: profile?.name, age: ageFrom(profile?.user_dob), gender: toGender(profile?.gender) };
  const p = savedList(profile).find((x) => x._id === source);
  return p ? { name: p.name, age: p.passengerAge, gender: toGender(p.passengerGender) } : {};
}

// Final values for one seat: API data first, typed data fills any gaps
export function resolvePerson(value = {}, profile) {
  const source = value.source || 'new';
  const base = sourceData(source, profile);
  return {
    source,
    name: base.name || value.name || '',
    age: base.age || value.age || '',
    gender: base.gender || value.gender || '',
    save: source === 'new' && Boolean(value.save),
  };
}

export default function PassengerCard({ index, seatId, profile, value, taken, onChange, allowedGenders, genderError }) {
  const person = resolvePerson(value, profile);
  const base = sourceData(person.source, profile);
  const saved = savedList(profile);
  const set = (patch) => onChange({ ...value, ...patch });
  // switching source clears anything typed for the previous person
  const choose = (source) => onChange({ source });

  const tab = (active) => `min-h-11 rounded-lg px-3 text-sm font-semibold disabled:opacity-40 ${active ? 'bg-[#292447] text-white' : 'border border-slate-300 bg-white text-slate-700'}`;
  const isSaved = !['self', 'new'].includes(person.source);

  const isAllowed = (gender) => !allowedGenders || allowedGenders.includes(gender.toUpperCase());

  const genderReason = () => {
    const only = allowedGenders?.length === 1 ? allowedGenders[0].toLowerCase() : null;
    return only
      ? `Seat ${seatId} is next to a ${only} passenger, so only a ${only} passenger can book it.`
      : `This gender is not allowed for seat ${seatId}. Please choose another seat.`;
  };

  const showGenderToast = () => toast.error(genderReason(), { toastId: `gender-${seatId}` }); // toastId stops duplicates

  const changeGender = (gender) => {
    if (!isAllowed(gender)) return showGenderToast(); // the dropdown keeps its previous value
    set({ gender });
  };

  // "Myself" and saved passengers fill the gender automatically, so warn for them too
  useEffect(() => {
    if (base.gender && genderError) showGenderToast();
  }, [base.gender, genderError]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <fieldset className="min-w-0 rounded-xl border border-sky-100 bg-sky-50/70 p-3 sm:col-span-2">
      <legend className="rounded-full bg-[#292447] px-3 py-1 text-xs font-semibold text-white">
        Passenger {index + 1} · Seat {seatId}
      </legend>

      <div className="mb-3 flex flex-wrap gap-2">
        <button type="button" aria-pressed={person.source === 'self'} disabled={!profile || taken.includes('self')} onClick={() => choose('self')} className={tab(person.source === 'self')}>Myself</button>
        <button type="button" aria-pressed={person.source === 'new'} onClick={() => choose('new')} className={tab(person.source === 'new')}>Someone new</button>
        {saved.length > 0 && (
          <select aria-label={`Saved passenger for seat ${seatId}`} value={isSaved ? person.source : ''} onChange={(e) => choose(e.target.value)} className={`${field} sm:w-56`}>
            <option value="" disabled>Saved passengers</option>
            {saved.map((p) => <option key={p._id} value={p._id} disabled={taken.includes(p._id)}>{p.name}</option>)}
          </select>
        )}
      </div>

      <div className="grid grid-cols-2 gap-2 md:grid-cols-[minmax(0,1fr)_6rem_8rem]">
        <input required aria-label={`Name for seat ${seatId}`} placeholder="Full name" className={`${field} col-span-2 md:col-span-1`} value={person.name} readOnly={Boolean(base.name)} onChange={(e) => set({ name: e.target.value })} />
        <input required type="number" min="1" max="120" aria-label={`Age for seat ${seatId}`} placeholder="Age" className={field} value={person.age} readOnly={Boolean(base.age)} onChange={(e) => set({ age: e.target.value })} />
        <select required aria-label={`Gender for seat ${seatId}`} className={field} value={person.gender} disabled={Boolean(base.gender)} onChange={(e) => changeGender(e.target.value)}>
          <option value="" disabled>Gender</option>
          {['Female', 'Male', 'Other'].map((g) => (
            <option key={g}>{g}</option>
          ))}
        </select>
      </div>
      {genderError && <p role="alert" className="mt-2 text-sm text-red-700">{genderError}</p>}
      {allowedGenders && allowedGenders.length === 1 && !genderError && (
        <p className="mt-2 text-xs text-slate-600">
          This berth is next to a {allowedGenders[0].toLowerCase()} passenger, so only a {allowedGenders[0].toLowerCase()} passenger can take it.
        </p>
      )}
      {person.source === 'new' && (
        <label className="mt-2 flex items-center gap-2 text-sm text-slate-700">
          <input type="checkbox" checked={person.save} onChange={(e) => set({ save: e.target.checked })} />
          Save this passenger for next time
        </label>
      )}
    </fieldset>
  );
}

export function TicketDelivery({ send, setSend, form, setForm }) {
  const toggle = (key) => setSend({ ...send, [key]: !send[key] });

  return (
    <section className="rounded-2xl border border-white/70 bg-white/85 p-4 shadow-xl backdrop-blur-md sm:p-5">
      <h2 className="text-lg font-semibold text-[#292447]">Send my ticket to</h2>
      <p className="text-xs text-slate-600">Choose one or more.</p>
      <div className="mt-3 flex flex-wrap gap-4 text-sm">
        {[['sms', 'SMS'], ['whatsapp', 'WhatsApp'], ['email', 'Email']].map(([key, label]) => (
          <label key={key} className="flex min-h-11 items-center gap-2">
            <input type="checkbox" checked={send[key]} onChange={() => toggle(key)} /> {label}
          </label>
        ))}
      </div>
      <div className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-2">
        {(send.sms || send.whatsapp) && (
          <div className="min-w-0 text-xs font-medium text-slate-700">
            <span className="mb-1 block">Mobile number</span>
            <PhoneInput country="in" value={form.phone} onChange={(phone) => setForm((f) => ({ ...f, phone }))}
              inputStyle={{ width: '100%', height: 44, borderColor: '#cbd5e1' }} buttonStyle={{ borderColor: '#cbd5e1' }} />
            {send.whatsapp && (
              <label className="mt-2 flex min-h-11 items-center gap-2 text-sm">
                <input type="checkbox" checked={form.isWhatsapp} onChange={(e) => setForm((f) => ({ ...f, isWhatsapp: e.target.checked }))} />
                This number is also on WhatsApp
              </label>
            )}
          </div>
        )}
        {send.whatsapp && !form.isWhatsapp && (
          <div className="min-w-0 text-xs font-medium text-slate-700">
            <span className="mb-1 block">WhatsApp number</span>
            <PhoneInput country="in" value={form.whatsapp} onChange={(whatsapp) => setForm((f) => ({ ...f, whatsapp }))}
              inputStyle={{ width: '100%', height: 44, borderColor: '#cbd5e1' }} buttonStyle={{ borderColor: '#cbd5e1' }} />
          </div>
        )}
        {send.email && (
          <label className="block min-w-0 text-xs font-medium text-slate-700">
            <span className="mb-1 block">Email</span>
            <input type="email" required className={field} value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} />
          </label>
        )}
      </div>
    </section>
  );
}