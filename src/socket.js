import { io } from 'socket.io-client';

export const initSocket = () => {
  // Vercel deploys the frontend and the realtime function together.
  // Use the same origin in production, even if an old env var was configured.
  const hosted = window.location.hostname.endsWith('.vercel.app') || process.env.REACT_APP_VERCEL_WEBSOCKET === 'true';
  const backend = hosted ? window.location.origin : (process.env.REACT_APP_BACKEND_URL || (process.env.NODE_ENV === 'development' ? 'http://localhost:5000' : window.location.origin));
  return io(backend, {
    path: hosted ? '/api/socket-io' : '/socket.io',
    addTrailingSlash: !hosted,
    autoConnect: false,
    reconnection: true,
    reconnectionAttempts: Infinity,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 8000,
    timeout: 10000,
    transports: ['websocket'],
  });
};
