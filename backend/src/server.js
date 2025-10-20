import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { notFound, errorHandler } from './shared/middleware/error.middleware.js';
import authRoutes from './modules/monitoring/auth/auth.routes.js';
import deviceRoutes from './modules/monitoring/devices/devices.routes.js';
import snmpRoutes from './modules/monitoring/snmp/snmp.routes.js';
import alertRoutes from './modules/monitoring/alerts/alerts.routes.js';
import employeeRoutes from './modules/employee/employee.routes.js';
import vlanRoutes from './modules/automation/vlan/vlan.routes.js';
import routingRoutes from './modules/automation/routing/routing.routes.js';
import backupRoutes from './modules/automation/backup/backup.routes.js';
import userAccessRoutes from './modules/automation/user-access/user-access.routes.js';
import { startScheduler } from './modules/monitoring/snmp/snmp.scheduler.js';
import { startBackupScheduler } from './modules/automation/backup/backup.scheduler.js';

// Load environment variables
dotenv.config();

// Initialize Express app
const app = express();
const PORT = process.env.PORT || 3000;

// Security middleware
app.use(helmet());

// CORS configuration
app.use(cors({
  origin: ['http://localhost:5174', 'http://127.0.0.1:5174', 'http://localhost:5173', 'http://127.0.0.1:5173', 'http://localhost:5175', 'http://127.0.0.1:5175'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Body parser middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Rate limiting configuration
const isDevelopment = process.env.NODE_ENV === 'development' || !process.env.NODE_ENV;

if (isDevelopment) {
  // DISABLE rate limiting in development
  console.log('⚠️  Rate limiting DISABLED (development mode)');
  console.log('   Frontend can make unlimited requests');
} else {
  // ENABLE rate limiting in production
  const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 1000, // Increased limit for production
    message: {
      success: false,
      message: 'Too many requests from this IP, please try again after 15 minutes'
    },
    standardHeaders: true,
    legacyHeaders: false,
  });
  app.use('/api', apiLimiter);
  console.log('✓ Rate limiting ENABLED (production mode)');
}

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    success: true, 
    message: 'API running',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV
  });
});

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/devices', deviceRoutes);
app.use('/api/snmp', snmpRoutes);
app.use('/api/alerts', alertRoutes);
app.use('/api/employees', employeeRoutes);
app.use('/api/automation/vlan', vlanRoutes);
app.use('/api/automation/routing', routingRoutes);
app.use('/api/automation/backup', backupRoutes);
app.use('/api/automation/user-access', userAccessRoutes);
// Example: app.use('/api/chatbot', chatbotRoutes);

// API Documentation endpoint
app.get('/api', (req, res) => {
  res.json({
    success: true,
    message: 'IPC Network Management API',
    version: '1.0.0',
    endpoints: {
      auth: {
        login: 'POST /api/auth/login',
        me: 'GET /api/auth/me',
        changePassword: 'POST /api/auth/change-password'
      },
      devices: {
        list: 'GET /api/devices',
        stats: 'GET /api/devices/stats',
        detail: 'GET /api/devices/:id',
        create: 'POST /api/devices',
        update: 'PUT /api/devices/:id',
        delete: 'DELETE /api/devices/:id'
      }
    }
  });
});

// Error handling middleware (must be last)
app.use(notFound);
app.use(errorHandler);

// Start server
app.listen(PORT, () => {
  console.log('='.repeat(50));
  console.log(`🚀 Server running in ${process.env.NODE_ENV} mode`);
  console.log(`📡 Port: ${PORT}`);
  console.log(`🏥 Health check: http://localhost:${PORT}/health`);
  console.log('\n📋 Available Endpoints:');
  console.log('  Auth:');
  console.log('    POST /api/auth/login');
  console.log('    GET  /api/auth/me');
  console.log('    POST /api/auth/change-password');
  console.log('  Devices:');
  console.log('    GET  /api/devices');
  console.log('    GET  /api/devices/stats');
  console.log('    GET  /api/devices/:id');
  console.log('    POST /api/devices');
  console.log('    PUT  /api/devices/:id');
  console.log('    DELETE /api/devices/:id');
  console.log('  SNMP:');
  console.log('    POST /api/snmp/poll/:deviceId');
  console.log('    POST /api/snmp/poll-all');
  console.log('    GET  /api/snmp/metrics/:deviceId');
  console.log('    GET  /api/snmp/metrics/:deviceId/latest');
  console.log('    GET  /api/snmp/errors');
  console.log('  Alerts:');
  console.log('    GET  /api/alerts/active');
  console.log('    GET  /api/alerts/history');
  console.log('    POST /api/alerts/:id/acknowledge');
  console.log('    GET  /api/alerts/rules');
  console.log('    POST /api/alerts/rules');
  console.log('    PUT  /api/alerts/rules/:id');
  console.log('    DELETE /api/alerts/rules/:id');
  console.log('  Employees:');
  console.log('    GET  /api/employees');
  console.log('    GET  /api/employees/stats');
  console.log('    GET  /api/employees/:id');
  console.log('    POST /api/employees');
  console.log('    POST /api/employees/:id/assign-asset');
  console.log('    GET  /api/employees/departments/list');
  console.log('  Automation (VLAN):');
  console.log('    POST /api/automation/vlan/configure');
  console.log('    POST /api/automation/vlan/verify');
  console.log('    GET  /api/automation/vlan/templates');
  console.log('  Automation (Routing):');
  console.log('    POST /api/automation/routing/configure');
  console.log('    POST /api/automation/routing/verify');
  console.log('    DELETE /api/automation/routing/delete');
  console.log('  Automation (Backup):');
  console.log('    POST /api/automation/backup/manual/:deviceId');
  console.log('    GET  /api/automation/backup/history/:deviceId');
  console.log('    POST /api/automation/backup/restore/:backupId');
  console.log('    GET  /api/automation/backup/compare');
  console.log('  Automation (User Access):');
  console.log('    POST /api/automation/user-access/create');
  console.log('    POST /api/automation/user-access/bulk-create');
  console.log('    POST /api/automation/user-access/delete');
  console.log('='.repeat(50));

  // Start SNMP polling scheduler
  console.log('🔄 Starting SNMP scheduler...');
  startScheduler();

  // Start backup scheduler
  console.log('💾 Starting backup scheduler...');
  startBackupScheduler();
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  console.error('Unhandled Promise Rejection:', err);
  process.exit(1);
});

export default app;
