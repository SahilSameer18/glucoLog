// Express app setup (exported separately so tests can import it without starting a server).
import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { env } from './config/env.js';
import authRoutes from './routes/auth.js';
import readingsRoutes from './routes/readings.js';
import reportsRoutes from './routes/reports.js';
import { errorHandler } from './middleware/errorHandler.js';

const app = express();

// Allow the React app to send and receive httpOnly cookies.
app.use(cors({ origin: env.CLIENT_URL, credentials: true }));

// Parse JSON request bodies.
app.use(express.json());

// Parse cookies so auth middleware can read the httpOnly JWT cookie.
app.use(cookieParser());

// Simple health check route.
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/auth', authRoutes);
app.use('/api/readings', readingsRoutes);
app.use('/api/reports', reportsRoutes);

// Return JSON 404 for unknown API routes.
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found.' });
});

// Keep error handler last so it catches errors from all routes.
app.use(errorHandler);

export default app;
