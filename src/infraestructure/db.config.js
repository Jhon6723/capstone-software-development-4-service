const mongoose = require('mongoose');

class DatabaseConfig {
  constructor() {
    this.mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/wasiqhatu';
  }

  async connect() {
    try {
      console.log('Trying to connect to MongoDB:', this.mongoURI);
      
      await mongoose.connect(this.mongoURI, {
        useNewUrlParser: true,
        useUnifiedTopology: true
      });
      
      console.log('Connected to MongoDB successfully');
      return true;
    } catch (error) {
      console.log('Error connecting to MongoDB:', error.message);
      console.log('Server will continue without database connection for testing');
      return false;
    }
  }

  getConnectionStatus() {
    return mongoose.connection.readyState === 1 ? 'Connected' : 'Offline';
  }

  isConnected() {
    return mongoose.connection.readyState === 1;
  }

  async disconnect() {
    try {
      await mongoose.disconnect();
      console.log('Disconnected from MongoDB');
    } catch (error) {
      console.log('Error disconnecting from MongoDB:', error.message);
    }
  }
}

module.exports = new DatabaseConfig();