
import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import session from 'express-session';
import MongoStore from 'connect-mongo';
import { engine } from 'express-handlebars';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { connectDB } from './config/db.js';
import { ensureAdminAccount } from './services/admin.service.js';

import healthRoutes from './routes/health.routes.js';
import authRoutes from './routes/auth.routes.js';
import applicationRoutes from './routes/application.routes.js';
import dashboardRoutes from './routes/dashboard.routes.js';
import interviewRoutes from './routes/interview.routes.js';
import insightRoutes from './routes/insight.routes.js';
import userRoutes from './routes/user.routes.js';
import adminRoutes from './routes/admin.routes.js';

import {
  notFound,
  errorHandler
} from './middleware/errorHandler.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const app = express();

const PORT = process.env.PORT || 5000;
const isProduction = process.env.NODE_ENV === 'production';

// React production build directory:
// Repository root/client/dist
const clientDistPath = path.resolve(
  __dirname,
  '../../client/dist'
);

if (isProduction) {
  app.set('trust proxy', 1);
}

// Security headers
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        imgSrc: ["'self'", 'data:', 'https:']
      }
    }
  })
);

// CORS
const allowedOrigins = process.env.CLIENT_URL
  ? process.env.CLIENT_URL.split(',').map(origin => origin.trim())
  : ['http://localhost:5173'];

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true
  })
);

// Request parsing
app.use(express.json({ limit: '30kb' }));

app.use(
  express.urlencoded({
    extended: false,
    limit: '20kb'
  })
);

// Rate limiting
app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 300,
    standardHeaders: true,
    legacyHeaders: false
  })
);

// Handlebars configuration
app.engine(
  'hbs',
  engine({
    extname: '.hbs',
    defaultLayout: 'main',
    layoutsDir: path.join(__dirname, 'views', 'layouts'),
    partialsDir: path.join(__dirname, 'views', 'partials')
  })
);

app.set('view engine', 'hbs');
app.set('views', path.join(__dirname, 'views'));

// Admin static assets
app.use(
  '/admin-assets',
  express.static(path.join(__dirname, 'public'))
);

// Admin session configuration
app.use(
  '/admin',
  session({
    name: 'hiretrack_admin.sid',
    secret:
      process.env.ADMIN_SESSION_SECRET ||
      'development-only-change-this-session-secret',
    resave: false,
    saveUninitialized: false,

    store: isProduction
      ? MongoStore.create({
          mongoUrl: process.env.MONGODB_URI,
          collectionName: 'admin_sessions',
          ttl: 60 * 60 * 8
        })
      : undefined,

    cookie: {
      httpOnly: true,
      sameSite: 'strict',
      secure: isProduction,
      maxAge: 8 * 60 * 60 * 1000
    }
  })
);

// API routes
app.get('/api', (_req, res) => {
  res.json({
    success: true,
    message: 'HireTrack API is running'
  });
});

app.use('/api/health', healthRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/applications', applicationRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/interviews', interviewRoutes);
app.use('/api/insights', insightRoutes);
app.use('/api/users', userRoutes);

// Admin routes
app.use('/admin', adminRoutes);

// Serve React production build
app.use(
  express.static(clientDistPath)
);

// React Router fallback.
// API and admin requests are deliberately excluded.
app.use((req, res, next) => {
  if (req.method !== 'GET') {
    return next();
  }

  if (
    req.path === '/api' ||
    req.path.startsWith('/api/') ||
    req.path === '/admin' ||
    req.path.startsWith('/admin/') ||
    req.path.startsWith('/admin-assets/')
  ) {
    return next();
  }

  res.sendFile(
    path.join(clientDistPath, 'index.html'),
    err => {
      if (err) {
        next(err);
      }
    }
  );
});

// 404 and error handling
app.use(notFound);
app.use(errorHandler);

export { app };

// Start server
async function startServer() {
  try {
    if (
      !process.env.JWT_SECRET ||
      process.env.JWT_SECRET.length < 32
    ) {
      throw new Error(
        'JWT_SECRET must be configured with at least 32 characters.'
      );
    }

    if (
      !process.env.ADMIN_SESSION_SECRET ||
      process.env.ADMIN_SESSION_SECRET.length < 32
    ) {
      throw new Error(
        'ADMIN_SESSION_SECRET must be configured with at least 32 characters.'
      );
    }

    if (!process.env.MONGODB_URI) {
      throw new Error('MONGODB_URI is required.');
    }

    // Verify React build exists before starting.
    const fs = await import('node:fs/promises');

    await fs.access(
      path.join(clientDistPath, 'index.html')
    );

    await connectDB();

    await ensureAdminAccount();

    app.listen(PORT, '0.0.0.0', () => {
      console.log(
        `HireTrack running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`
      );
      console.log('React frontend and Express API are running together.');
    });
  } catch (error) {
    console.error('Server startup failed:', error.message);
    process.exit(1);
  }
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  startServer();
}
