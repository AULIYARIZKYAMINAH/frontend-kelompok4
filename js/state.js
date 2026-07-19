const API_BASE = 'https://web-production-31e3e.up.railway.app';

const state = {
  apiBase: API_BASE,
  token: localStorage.getItem('sems_token') || null,
  user: JSON.parse(localStorage.getItem('sems_user') || 'null'),
  page: 'dashboard',
  ws: null,
  latest: null,
  history: [],
  pollTimer: null,
  historyFilter: { start: '', end: '', metric: 'power', limit: 200 },
  historyChart: null,
};

