require('dotenv').config();
const express = require('express');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
const swaggerDocument = require('../swagger.json'); 
const dbConfig = require('./infraestructure/db.config');
const path = require('path');
const http = require('http');

const app = express();
const server = http.createServer(app);

// Middleware para JSON
app.use(express.json());

// Enable CORS
app.use(cors());

// Serve static files from uploads directory
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

// Import routes
const authRoutes = require('./api/routes/auth.routes');
const productRoutes = require('./api/routes/product.routes');
const userRoutes = require('./api/routes/user.routes');
const adminRoutes = require('./api/routes/admin.routes');
const reviewRoutes = require('./api/routes/review.routes');

// 👇 Importar nuevas rutas de mensajes
const messageRoutes = require('./api/routes/message.routes');
const conversationRoutes = require('./api/routes/conversation.routes');

// Configurar Swagger UI
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

// Use routes
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/users', userRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/conversations', conversationRoutes);

const setupWebSocket = require('./websocket/socket.setup');
const io = setupWebSocket(server);

// Ruta de prueba
app.get('/', (req, res) => {
  res.json({ 
    message: 'WasiQhatu API is running!',
    database: dbConfig.getConnectionStatus(),
    timestamp: new Date().toISOString(),
    websocket: 'Active'
  });
});

// Ruta de testing de estado del sistema
app.get('/status', (req, res) => {
  res.json({
    message: 'System is up and running',
    timestamp: new Date().toISOString()
  });
});

// Health check route
app.get('/health', (req, res) => {
  const dbStatus = dbConfig.isConnected() ? 'healthy' : 'unhealthy';
  res.json({
    status: 'OK',
    database: dbStatus,
    timestamp: new Date().toISOString(),
    websocket: 'active'
  });
});

const PORT = process.env.PORT || 3000;

async function startServer() {
  const connected = await dbConfig.connect();

  if (!connected) {
    console.warn('⚠️ Starting server without MongoDB connection...');
  }

  server.listen(PORT, () => { // 👈 Cambiar app.listen por server.listen
    console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
    console.log(`📚 Swagger UI disponible en http://localhost:${PORT}/api-docs`);
    console.log(`🔌 WebSocket activo en ws://localhost:${PORT}`);
  });
}

// Only start the server when this file is run directly (not when required by tests)
if (require.main === module) {
  startServer();
}

module.exports = { app, server };