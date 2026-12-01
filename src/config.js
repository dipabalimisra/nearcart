// Centralized API base URL for local dev, single-server production, and split hosting.
// - Local CRA dev server (localhost:3000) -> http://localhost:4000/api
// - Single-server production (Express serving build/) -> /api
// - Split hosting (e.g. Vercel + Render) -> set REACT_APP_API_URL=https://your-api.com/api

const isLocalDev =
  typeof window !== 'undefined' &&
  window.location.hostname === 'localhost' &&
  window.location.port === '3000';

export const API_BASE =
  process.env.REACT_APP_API_URL ||
  (isLocalDev ? 'http://localhost:4000/api' : '/api');
