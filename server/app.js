import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import authRoutes from './routes/authRoutes.js';
import applicationRoutes from './routes/applicationRoutes.js';
import { getAllowedOrigins, verifyCsrfOrigin } from './middleware/csrfMiddleware.js';
import { errorHandler, notFound } from './middleware/errorMiddleware.js';
import { ApiError } from './utils/ApiError.js';

const app = express();

const corsOptions = {
  origin(origin, callback) {
    // Allow non-browser clients (Postman, curl, Supertest) with no Origin header.
    if (!origin) {
      return callback(null, true);
    }

    const allowedOrigins = getAllowedOrigins();

    console.log('CORS DEBUG:', {
      receivedOrigin: origin,
      allowedOrigins,
      clientUrl: process.env.CLIENT_URL,
    });

    if (allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    return callback(new ApiError(403, 'CORS policy: Origin is not allowed.'));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
};

app.use(cors(corsOptions));
app.use(express.json({ limit: '10kb' }));
app.use(cookieParser());
app.use(verifyCsrfOrigin);

app.get('/api/health', (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'ApplyTrack API is running.',
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/applications', applicationRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
