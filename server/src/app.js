import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import env from './config/env.js';
import authRoutes from './routes/auth.routes.js';
import projectRoutes from './routes/project.routes.js';
import eventRoutes from './routes/event.routes.js';
import dashboardRoutes from './routes/dashboard.routes.js';
import notFoundMiddleware from './middleware/notFound.middleware.js';
import errorMiddleware from './middleware/error.middleware.js';
import issueRoutes from './routes/issue.routes.js';

const app = express();

app.use(helmet());

// /api/events is the public SDK ingestion endpoint — any website that embeds
// the BugPulse SDK needs to be able to send events here, so it can't be
// restricted to our own dashboard's origins like the rest of the API.
// It's authenticated via the x-api-key header (not cookies), so an open
// origin here doesn't weaken auth. This must be registered before the
// stricter global CORS policy below, since Express runs middleware in order
// and the `cors` package ends OPTIONS preflight requests itself.
app.use('/api/events', cors({ origin: true }));

app.use(
  cors({
    origin: [env.clientUrl,
    "http://localhost:5173",
    "http://localhost:5174"],
    credentials: true,
  })
);

app.use(express.json({ limit: '10kb' }));

const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: {
    success: false,
    message: 'Too many requests, please try again later',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

app.use(generalLimiter);

app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'BugPulse API is running',
    data: {
      status: 'healthy',
      timestamp: new Date().toISOString(),
    },
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/issues', issueRoutes);
app.use('/api/dashboard', dashboardRoutes);

app.use(notFoundMiddleware);
app.use(errorMiddleware);

export default app;
