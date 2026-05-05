import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { PrismaClient } from '@prisma/client';
import { startScheduler } from './scheduler.js';
import userRoutes from './routes/users.js';
import taskRoutes from './routes/tasks.js';
import syllabusRoutes from './routes/syllabus.js';
import roadmapRoutes from './routes/roadmap.js';
import resourceRoutes from './routes/resources.js';
import verifyRoutes from './routes/verify.js';
import progressRoutes from './routes/progress.js';
import resumeRoutes from './routes/resume.js';
import interviewRoutes from './routes/interview.js';
import marketRoutes from './routes/market.js';
import discoveryRoutes from './routes/discovery.js';
import portfolioRoutes from './routes/portfolio.js';
import hubRoutes from './routes/hub.js';
import authRoutes from './routes/auth.js';

import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { createClient } from 'redis';
import rateLimit from 'express-rate-limit';

dotenv.config();

const app = express();
const prisma = new PrismaClient();
const PORT = process.env.PORT || 5000;

// Redis setup
const redisClient = createClient({ 
  url: process.env.REDIS_URL || 'redis://localhost:6379',
  socket: {
    reconnectStrategy: false // Prevent infinite reconnection loops
  }
});
redisClient.on('error', (err) => {
  if (err.code !== 'ECONNREFUSED') {
    console.log('Redis Client Error', err);
  }
});
redisClient.connect().catch(() => console.log('Redis not running natively, caching will gracefully fail'));

// Middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      connectSrc: ["'self'", "http://localhost:5000", "http://localhost:5173", "http://localhost:5174", "http://localhost:5175", "https://stream.zeno.fm"],
      imgSrc: ["'self'", "data:", "https:"],
    },
  },
}));
app.use(cookieParser());
app.use(cors({ origin: ['http://localhost:5173', 'http://localhost:5174', 'http://localhost:5175', 'http://localhost:5176'], credentials: true }));
app.use(express.json({ limit: '10mb' }));

// Make prisma and redis available to routes
app.use((req, res, next) => {
  req.prisma = prisma;
  req.redis = redisClient;
  next();
});

// Rate Limiter for AI routes
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
});

// Routes
app.use('/api/users', userRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/syllabus', syllabusRoutes);
app.use('/api/roadmap', roadmapRoutes);
app.use('/api/resources', resourceRoutes);
app.use('/api/verify-project', verifyRoutes);
app.use('/api/progress', progressRoutes);
app.use('/api/resume', resumeRoutes);
app.use('/api/interview', apiLimiter, interviewRoutes);
app.use('/api/market', apiLimiter, marketRoutes);
app.use('/api/discovery', discoveryRoutes);
app.use('/api/portfolio', portfolioRoutes);
app.use('/api/hub', hubRoutes);
app.use('/api/auth', authRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Start scheduler
startScheduler(prisma);

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});

// Graceful shutdown
process.on('SIGINT', async () => {
  await prisma.$disconnect();
  process.exit(0);
});

export default app;
