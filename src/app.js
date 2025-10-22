const express = require('express');
const mongoose = require('mongoose');
const app = express();
const port = 3000;

// Basic middleware
app.use(express.json());

// Connecting to MongoDB
const mongoURI = process.env.MONGODB_URI || 'mongodb://mongodb:27017/miapp';

console.log('🔄 Trying to connect to MongoDB:', mongoURI);

mongoose.connect(mongoURI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(() => {
  console.log('✅ Connected to MongoDB successfully');
})
.catch((error) => {
  console.log('❌ Error connecting to MongoDB:', error.message);
});

// Test route
app.get('/', (req, res) => {
  res.json({ 
    message: 'Backend working!', 
    database: mongoose.connection.readyState === 1 ? 'Connected' : 'Offline',
    timestamp: new Date().toISOString()
  });
});

// Health check route
app.get('/health', (req, res) => {
  const dbStatus = mongoose.connection.readyState === 1 ? 'healthy' : 'unhealthy';
  res.json({
    status: 'OK',
    database: dbStatus,
    timestamp: new Date().toISOString()
  });
});

app.listen(port, '0.0.0.0', () => {
  console.log(`🚀 Server running on port ${port}`);
  console.log(`📊 MongoDB Status: ${mongoose.connection.readyState === 1 ? 'Connected' : 'Offline'}`);
});