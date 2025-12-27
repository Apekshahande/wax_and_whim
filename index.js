import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';
import productRoutes from './routes/products.js';
import { getSheetsClient, getSpreadsheetId, logGoogleSheetsConfig } from './config/googleSheets.js';
import { swaggerSpec, swaggerUi } from './config/swagger.js';
import logger from './utils/logger.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Security Middleware
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        scriptSrc: ["'self'"],
        imgSrc: ["'self'", 'data:', 'https:'],
      },
    },
    crossOriginEmbedderPolicy: false, // Allow embedding if needed
  })
);

// CORS Configuration
const corsOptions = {
  origin: process.env.ALLOWED_ORIGINS
    ? process.env.ALLOWED_ORIGINS.split(',').map(origin => origin.trim())
    : process.env.NODE_ENV === 'production'
      ? false // Deny all in production if not configured
      : '*', // Allow all origins in development only
  credentials: true,
  methods: ['GET', 'OPTIONS'], // Only allow GET for read-only API
  allowedHeaders: ['Content-Type', 'Authorization'],
  optionsSuccessStatus: 200,
};

app.use(cors(corsOptions));

// Rate Limiting - Realistic limits for read-only product API
const limiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 100, // Limit each IP to 100 requests per minute (reasonable for product browsing)
  message: {
    success: false,
    error: 'Too many requests from this IP, please try again later.',
  },
  standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers
  skipSuccessfulRequests: false, // Count all requests
  skipFailedRequests: false, // Count failed requests too
});

// Swagger Documentation (excluded from rate limiting)
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.get('/api-docs.json', (req, res) => {
  res.setHeader('Content-Type', 'application/json');
  res.send(swaggerSpec);
});

app.use('/api/', limiter);

// Compression middleware (gzip)
app.use(compression());

// Body parsing middleware
app.use(express.json({ limit: '10mb' })); // Limit JSON payload size
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Request logging middleware
app.use((req, res, next) => {
  // Don't log sensitive paths or query parameters
  const logPath = req.path.split('?')[0]; // Remove query string
  logger.info(`${req.method} ${logPath}`, {
    ip: req.ip,
    userAgent: req.get('user-agent'),
  });
  next();
});

// Routes
app.use('/api/products', productRoutes);

// Health check endpoint
/**
 * @openapi
 * /health:
 *   get:
 *     summary: Health check endpoint
 *     description: Returns the API status to verify the server is running
 *     tags:
 *       - Health
 *     responses:
 *       200:
 *         description: API is running
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/HealthResponse'
 *             example:
 *               message: 'Wax and Whim API is running!'
 */
app.get('/health', (req, res) => {
  res.json({ message: 'Wax and Whim API is running!' });
});

// Initialize Google Sheets connection on startup (only for non-serverless)
async function initializeApp() {
  try {
    logGoogleSheetsConfig();

    const spreadsheetId = getSpreadsheetId();
    if (spreadsheetId) {
      await getSheetsClient();
      logger.info('✅ Google Sheets connection initialized successfully');
    }
  } catch (error) {
    logger.warn('⚠️  Could not initialize Google Sheets connection', {
      error: process.env.NODE_ENV !== 'production' ? error.message : 'Connection failed',
    });
  }
}

// Start server (only if not running on Vercel)
if (process.env.VERCEL !== '1') {
  app.listen(PORT, async () => {
    const baseUrl = `http://localhost:${PORT}`;

    // Startup banner
    logger.info('═'.repeat(60));
    logger.info('🚀 Wax and Whim API Server Started');
    logger.info('═'.repeat(60));
    logger.info(`📍 Server running on: ${baseUrl}`);
    logger.info(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
    logger.info('📚 Documentation:');
    logger.info(`\t• Swagger UI:\t${baseUrl}/api-docs`);
    logger.info(`\t• OpenAPI Spec:\t${baseUrl}/api-docs.json`);
    logger.info('🔗 Available Endpoints:');
    logger.info('\tHealth:');
    logger.info(`\t• GET\t/health\t- Health check`);
    logger.info('\tProducts:');
    logger.info(`\t• GET\t/api/products\t- Get all products`);
    logger.info(`\t• GET\t/api/products/:id\t- Get product by ID`);
    logger.info('═'.repeat(60));

    await initializeApp();
  });
} else {
  // Initialize on Vercel (serverless)
  initializeApp();
}

// Export for Vercel serverless
export default app;
