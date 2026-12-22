# Two small edits to files I did not rewrite

Apply these by hand (search for the "FIND" text, replace with "REPLACE WITH").

## A. `src/Component/BusPages/Bus3D.jsx`  (4 edits)

**A1. props** FIND:
```js
export default function Bus3D({ layout, type, deck, selected, onToggle, onHover, view, aisleX = 0 }) {
```
REPLACE WITH:
```js
export default function Bus3D({ layout, type, deck, selected, onToggle, onHover, view, aisleX = 0, seatInfo = {}, ladiesFilter = false }) {
```

**A2. live ref** FIND:
```js
  const live = useRef({}); live.current = { selected, onToggle, onHover, deck, layout };
```
REPLACE WITH:
```js
  const live = useRef({}); live.current = { selected, onToggle, onHover, deck, layout, seatInfo, ladiesFilter };
```

**A3. the whole `paint` function** FIND (all 9 lines, starting at `const paint = hover => {`):
```js
    const paint = hover => {
      const sel = live.current.selected;
      Object.values(groups).forEach(({ mat, ins, s }) => {
        const on = sel.includes(s.id), hv = s.id === hover && !s.booked;
        mat.color.setHex(s.booked ? COL.booked : on ? COL.sel : hv ? COL.hover : s.col);
        mat.emissive.setHex(on ? 0x14532d : hv ? 0x78350f : 0);
        ins.color.setHex(s.booked ? 0x2b3340 : on ? 0x14532d : hv ? 0x7c2d12 : 0x1e2a4f);
      });
    };
```
REPLACE WITH:
```js
    const paint = hover => {
      const { selected: sel, seatInfo: info, ladiesFilter: ladiesOn } = live.current;
      Object.values(groups).forEach(({ mat, ins, s }) => {
        const i = info && info[s.id];
        // a seat is only bookable when the API says AVAILABLE (unknown seats are blocked too)
        const taken = !i || i.status !== 'AVAILABLE';
        const ladies = !taken && Array.isArray(i.allowedGenders) && i.allowedGenders.length === 1 && i.allowedGenders[0] === 'FEMALE';
        const on = !taken && sel.includes(s.id), hv = s.id === hover && !taken;
        let base = s.col;
        if (taken) base = i && i.gender === 'FEMALE' ? 0x9333ea : i && i.gender === 'MALE' ? 0x2563eb : COL.booked;
        else if (ladies) base = 0xd8b4fe;
        else if (ladiesOn) base = 0xcbd5e1;                       // dim the rest while "women-only" is highlighted
        mat.color.setHex(taken ? base : on ? COL.sel : hv ? COL.hover : base);
        mat.emissive.setHex(on ? 0x14532d : hv ? 0x78350f : 0);
        ins.color.setHex(taken ? 0x2b3340 : on ? 0x14532d : hv ? 0x7c2d12 : 0x1e2a4f);
      });
    };
```

**A4. repaint when seat status changes** FIND:
```js
  useEffect(() => { api.current.paint && api.current.paint(null); }, [selected]);
```
REPLACE WITH:
```js
  useEffect(() => { api.current.paint && api.current.paint(null); }, [selected, seatInfo, ladiesFilter]);
```

## B. `src/Component/DetailsOrPayment/PassengerDetails.jsx`  (3 edits, inside `PassengerCard`)

**B1. props** FIND:
```js
export default function PassengerCard({ index, seatId, profile, value, taken, onChange }) {
```
REPLACE WITH:
```js
export default function PassengerCard({ index, seatId, profile, value, taken, onChange, allowedGenders, genderError }) {
```

**B2. gender options** FIND:
```jsx
          <option>Female</option><option>Male</option><option>Other</option>
```
REPLACE WITH:
```jsx
          {['Female', 'Male', 'Other'].map((g) => (
            <option key={g} disabled={Boolean(allowedGenders) && !allowedGenders.includes(g.toUpperCase())}>{g}</option>
          ))}
```

**B3. message under the inputs** FIND:
```jsx
      {person.source === 'new' && (
        <label className="mt-2 flex items-center gap-2 text-sm text-slate-700">
```
REPLACE WITH (the original `{person.source === 'new' && (` block stays, just add the two lines above it):
```jsx
      {genderError && <p role="alert" className="mt-2 text-sm text-red-700">{genderError}</p>}
      {allowedGenders && allowedGenders.length === 1 && !genderError && (
        <p className="mt-2 text-xs text-slate-600">
          This berth is next to a {allowedGenders[0].toLowerCase()} passenger, so only a {allowedGenders[0].toLowerCase()} passenger can take it.
        </p>
      )}
      {person.source === 'new' && (
        <label className="mt-2 flex items-center gap-2 text-sm text-slate-700">
```
