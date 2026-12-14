
const DEMO = true
const LIVE = ['/user/fetch-user-info'] // these always call your backend
const BASE = import.meta.env.VITE_BASE_URL || 'http://localhost:5000/api'

const t = (id, mode, from, to, date, dep, arr, duration, operator, type, amount, status, reason) =>
  ({ id, mode, from, to, date, dep, arr, duration, operator, type, amount, status, reason })

const demo = {
  '/profile': { name: 'Aarav Sharma', email: 'aarav.sharma@example.com', phone: '+91 98765 43210', gender: 'Male', dob: '2000-01-01', city: 'Kanpur', memberSince: 'March 2024' },
  '/passengers': [{ id: '1', name: 'Asha Verma', age: 45, gender: 'Female' }],
  '/tickets': [
    t('BK2HN6YP', 'bus', 'Kanpur', 'Lucknow', '2026-12-05', '11:49', '14:19', '2h 30m', 'Shree Travels', 'AC Seater (2+3)', 349, 'confirmed'),
    t('BK7QW2LM', 'bus', 'Delhi', 'Jaipur', '2026-11-18', '06:00', '11:15', '5h 15m', 'Royal Cruiser', 'Volvo AC Sleeper', 899, 'confirmed'),
    t('BK4RT9KD', 'bus', 'Kanpur', 'Delhi', '2026-12-22', '21:30', '05:45', '8h 15m', 'Night Rider', 'AC Sleeper (2+1)', 750, 'confirmed'),
    t('BK8PL3XA', 'bus', 'Lucknow', 'Agra', '2026-12-28', '08:00', '13:00', '5h', 'Shree Travels', 'AC Seater (2+2)', 480, 'failed', 'payment'),
    t('BK5MN1CV', 'bus', 'Agra', 'Kanpur', '2026-12-30', '15:00', '20:00', '5h', 'City Link', 'Non-AC Seater', 320, 'pending', 'payment'),
    t('TR201884', 'train', 'Kanpur', 'Mumbai', '2026-10-11', '17:10', '14:40', '21h 30m', 'Pushpak Express', '3A', 1450, 'confirmed'),
    t('FL30117Q', 'aeroplane', 'Lucknow', 'Bengaluru', '2026-12-30', '09:20', '12:05', '2h 45m', 'Sky Air', 'Economy', 5200, 'cancelled'),
  ],
}

export async function api(path, token, method = 'GET', body) {

  console.log('API FUNCTION CALLED:', {
    path,
    method,
    hasToken: Boolean(token)
  });

  if (DEMO && !LIVE.includes(path)) {
    console.log('DEMO API EXECUTED:', path);

    if (path === '/profile' && method === 'PUT') {
      return (demo[path] = body);
    }

    if (path === '/passengers' && method === 'POST') {
      demo[path] = [
        ...demo[path],
        { ...body, id: String(Date.now()) }
      ];
      return {};
    }

    if (method === 'DELETE') {
      demo['/passengers'] = demo['/passengers'].filter(
        p => !path.endsWith('/' + p.id)
      );
      return {};
    }

    return structuredClone(demo[path]);
  }

  const url = `${BASE.replace(/\/+$/, '')}${path}`;

  console.log('REAL BACKEND FETCH:', url);

  const res = await fetch(url, {
    method,
    headers: {
      'Content-Type': 'application/json',
      'auth-token': token || ''
    },
    ...(body ? { body: JSON.stringify(body) } : {})
  });

  console.log('BACKEND RESPONSE:', res.status);

  if (!res.ok) {
    throw new Error(`Request failed (${res.status})`);
  }

  return res.status === 204 ? {} : res.json();
}