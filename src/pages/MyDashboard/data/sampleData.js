// Deterministic sample data for the employee "My Dashboard" page.
// Everything here is invented. Replace with real API data once endpoints exist.

function mulberry32(seed) {
  let a = seed >>> 0;
  return function rand() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rand = mulberry32(20261212);
const between = (min, max) => Math.round(min + rand() * (max - min));

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const DAY_MS = 24 * 60 * 60 * 1000;

function startOfToday() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

function addDays(base, days) {
  return new Date(base.getTime() + days * DAY_MS);
}

export function buildSampleData(today = startOfToday()) {
  const thisMonth = today.getMonth();
  const thisYear = today.getFullYear();

  // ---- My tickets over time (last 6 months) ----
  const ticketsOverTime = [];
  for (let i = 5; i >= 0; i -= 1) {
    const m = (thisMonth - i + 12) % 12;
    const opened = between(3, 11);
    const resolved = Math.max(1, opened - between(-2, 3));
    ticketsOverTime.push({ label: MONTHS[m], opened, resolved });
  }

  // ---- Travel spend this year (Jan..current month), INR ----
  const travelSpend = MONTHS.slice(0, thisMonth + 1).map((label) => {
    const hasTrip = rand() > 0.25;
    return { label, value: hasTrip ? between(8, 95) * 1000 + between(0, 9) * 100 : 0 };
  });
  const travelTotal = travelSpend.reduce((s, d) => s + d.value, 0);

  // ---- Weekly activity heatmap: 7 days x 12 weeks ----
  const HEAT_WEEKS = 12;
  const heatStart = addDays(today, -(HEAT_WEEKS * 7 - 1) - today.getDay());
  const heatmap = [];
  for (let w = 0; w < HEAT_WEEKS; w += 1) {
    const week = [];
    for (let d = 0; d < 7; d += 1) {
      const date = addDays(heatStart, w * 7 + d);
      const weekend = d === 0 || d === 6;
      const future = date > today;
      const count = future ? null : weekend ? (rand() > 0.8 ? between(1, 2) : 0) : between(0, 9);
      week.push({ date, count });
    }
    heatmap.push(week);
  }

  // ---- KPIs ----
  const spark = (len, min, max) => Array.from({ length: len }, () => between(min, max));
  const openSpark = spark(8, 1, 7);
  openSpark[7] = 4;
  const kpis = [
    {
      key: 'tickets',
      label: 'Open tickets',
      value: 4,
      unit: '',
      trend: { delta: -2, text: '2 fewer than last month', good: true },
      spark: openSpark,
      color: 'indigo',
      to: '/tickets',
    },
    {
      key: 'forms',
      label: 'Pending forms',
      value: 3,
      unit: '',
      trend: { delta: 1, text: '1 new this week', good: false },
      spark: [1, 2, 2, 1, 3, 2, 2, 3],
      color: 'amber',
      to: '/my-forms',
    },
    {
      key: 'travel',
      label: 'Travel requests this quarter',
      value: 5,
      unit: '',
      trend: { delta: 2, text: '2 more than last quarter', good: null },
      spark: [1, 0, 2, 1, 1, 3, 2, 5],
      color: 'sky',
      to: '/travel-requests',
    },
    {
      key: 'leave',
      label: 'Leave balance',
      value: 14.5,
      unit: 'days',
      trend: { delta: -1.5, text: '1.5 used this month', good: null },
      spark: [21, 20, 19.5, 18, 18, 17, 16, 14.5],
      color: 'emerald',
      to: '/profile',
    },
  ];

  // ---- Forms completed (progress ring) and resolution time breakdown (donut) ----
  const formsCompleted = { done: 17, total: 20 };
  const resolutionBuckets = [
    { label: 'Under 1 day', value: 11, color: 'emerald' },
    { label: '1 to 3 days', value: 9, color: 'sky' },
    { label: '3 to 7 days', value: 4, color: 'amber' },
    { label: 'Over 7 days', value: 2, color: 'red' },
  ];
  const avgResolutionDays = 2.1;

  // ---- Upcoming ----
  const upcoming = [
    { id: 'u1', type: 'trip', title: 'Client workshop, Pune', meta: 'Bengaluru to Pune, 2 nights', date: addDays(today, 3), status: 'Approved', to: '/travel-requests' },
    { id: 'u2', type: 'form', title: 'Quarterly self-assessment', meta: 'HR form, 12 questions', date: addDays(today, 5), status: 'Due soon', to: '/my-forms' },
    { id: 'u3', type: 'form', title: 'Asset declaration 2026', meta: 'Admin form', date: addDays(today, 9), status: 'Not started', to: '/my-forms' },
    { id: 'u4', type: 'trip', title: 'Team offsite, Jaipur', meta: 'Bengaluru to Jaipur, 3 nights', date: addDays(today, 18), status: 'Pending approval', to: '/travel-requests' },
    { id: 'u5', type: 'form', title: 'Health insurance renewal', meta: 'Benefits form', date: addDays(today, -1), status: 'Overdue', to: '/my-forms' },
  ].sort((a, b) => a.date - b.date);

  // ---- Recent activity ----
  const hoursAgo = (h) => new Date(Date.now() - h * 60 * 60 * 1000);
  const activity = [
    { id: 'a1', kind: 'reply', title: 'New reply on ticket #T-1042', detail: 'IT Support: "Your VPN profile has been reset, please try again."', at: hoursAgo(1.5), to: '/tickets' },
    { id: 'a2', kind: 'approved', title: 'Travel request approved', detail: 'Client workshop, Pune was approved by your manager, R. Menon.', at: hoursAgo(6), to: '/travel-requests' },
    { id: 'a3', kind: 'resolved', title: 'Ticket #T-1031 resolved', detail: 'Laptop battery replacement completed.', at: hoursAgo(27), to: '/tickets' },
    { id: 'a4', kind: 'form', title: 'Form submitted', detail: 'You submitted "Work from home equipment request".', at: hoursAgo(50), to: '/my-forms' },
    { id: 'a5', kind: 'reply', title: 'New reply on ticket #T-1038', detail: 'Facilities: "Desk move is scheduled for Monday."', at: hoursAgo(76), to: '/tickets' },
  ];

  // ---- Announcements ----
  const announcements = [
    { id: 'n1', title: 'Office closed for year-end break', body: 'All offices will be closed from 25 Dec to 1 Jan. Raise urgent IT issues through the ticket portal.', date: addDays(today, -1), tag: 'Holiday' },
    { id: 'n2', title: 'Updated travel reimbursement policy', body: 'Daily allowance limits for domestic travel have been revised from 1 January. Check the policy before booking.', date: addDays(today, -4), tag: 'Policy' },
    { id: 'n3', title: 'Annual health check-up camp', body: 'Free health check-ups at the Bengaluru and Hyderabad offices next week. Slots open on the HR desk.', date: addDays(today, -6), tag: 'Wellness' },
  ];

  return {
    today,
    year: thisYear,
    kpis,
    ticketsOverTime,
    travelSpend,
    travelTotal,
    heatmap,
    formsCompleted,
    resolutionBuckets,
    avgResolutionDays,
    upcoming,
    activity,
    announcements,
  };
}

// ---- Formatting helpers ----
export function formatINRCompact(value) {
  if (value >= 10000000) return `₹${trim(value / 10000000)}Cr`;
  if (value >= 100000) return `₹${trim(value / 100000)}L`;
  if (value >= 1000) return `₹${trim(value / 1000)}k`;
  return `₹${value}`;
}

function trim(n) {
  return n >= 100 ? Math.round(n).toString() : n.toFixed(1).replace(/\.0$/, '');
}

export function formatINR(value) {
  return `₹${value.toLocaleString('en-IN')}`;
}

export function formatShortDate(date) {
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

export function relativeDays(date, today = startOfToday()) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  const diff = Math.round((d - today) / DAY_MS);
  if (diff === 0) return 'Today';
  if (diff === 1) return 'Tomorrow';
  if (diff === -1) return 'Yesterday';
  if (diff < 0) return `${-diff} days ago`;
  return `In ${diff} days`;
}

export function timeAgo(date) {
  const mins = Math.round((Date.now() - date.getTime()) / 60000);
  if (mins < 60) return `${mins} min ago`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return `${hrs} h ago`;
  const days = Math.round(hrs / 24);
  return days === 1 ? 'Yesterday' : `${days} days ago`;
}
