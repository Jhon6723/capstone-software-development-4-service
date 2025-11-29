const socketIO = require('socket.io');
const mongoose = require('mongoose');
const Conversation = require('../domain/entities/conversation.entity');
const Message = require('../domain/entities/message.entity');
const AuthService = require('../app/services/auth.service');

module.exports = (server) => {
  const io = socketIO(server, {
    cors: {
      origin: process.env.FRONTEND_URL || "http://localhost:5173",
      methods: ["GET", "POST"],
      credentials: true
    }
  });

  const authService = new AuthService();

  // Authentication middleware for Socket.io
  io.use(async (socket, next) => {
    const token = socket.handshake.auth.token;
    
    console.log('🔐 Token received in WebSocket:', {
      hasToken: !!token,
      length: token?.length,
      firstChars: token?.substring(0, 20) + '...'
    });

    if (!token) {
      console.log('❌ No token provided');
      return next(new Error('Authentication error: No token provided'));
    }

    try {
      // Use the method that handles both JWT and Firebase tokens
      const result = await authService.verifyAnyToken(token);
      
      if (!result.success) {
        console.log('❌ Token verification failed:', result.message);
        return next(new Error('Authentication error: ' + result.message));
      }

      console.log('✅ Valid token for user:', result.user._id, 'Type:', result.source);
      socket.userId = result.user._id;
      socket.user = result.user;
      next();
      
    } catch (error) {
      // Detailed debugging
      console.log('❌ Detailed token verification error:', {
        errorMessage: error.message,
        tokenLength: token?.length,
        tokenPreview: token?.substring(0, 50) + '...',
        isJWT: token?.split('.').length === 3,
        tokenParts: token?.split('.')?.length
      });
      
      console.log('🔍 Full error object:', error);
      
      next(new Error('Authentication error: ' + error.message));
    }
  });

  io.on('connection', (socket) => {
    console.log('🔌 User connected:', socket.userId, socket.id);

    // Join user's conversations
    socket.on('join_conversations', async () => {
      try {
        const conversations = await Conversation.find({
          $or: [
            { buyer: socket.userId },
            { seller: socket.userId }
          ]
        });
        
        conversations.forEach(conversation => {
          socket.join(conversation._id.toString());
        });
        
        console.log(`✅ User ${socket.userId} joined ${conversations.length} conversations`);
      } catch (error) {
        console.error('Error joining conversations:', error);
      }
    });

    // Join a specific conversation
    socket.on('join_conversation', (conversationId) => {
      socket.join(conversationId);
      console.log(`🔗 User ${socket.userId} joined conversation: ${conversationId}`);
    });

    // Leave a conversation
    socket.on('leave_conversation', (conversationId) => {
      socket.leave(conversationId);
      console.log(`🔗 User ${socket.userId} left conversation: ${conversationId}`);
    });

    // Send message
    socket.on('send_message', async (messageData) => {
      try {
        console.log('📤 Message received:', messageData);

        // Validate that conversationId is a valid ObjectId
        if (!mongoose.Types.ObjectId.isValid(messageData.conversationId)) {
          socket.emit('error', { message: 'Invalid conversation ID' });
          return;
        }
        
        // Verify that the conversation exists and the user has access
        const conversation = await Conversation.findOne({
          _id: messageData.conversationId,
          $or: [
            { buyer: socket.userId },
            { seller: socket.userId }
          ]
        });

        if (!conversation) {
          socket.emit('error', { message: 'Conversation not found or access denied' });
          return;
        }

        // Create and save the message
        const newMessage = new Message({
          conversation: messageData.conversationId,
          sender: socket.userId,
          content: messageData.content
        });

        const savedMessage = await newMessage.save();
        await savedMessage.populate('sender', 'firstName lastName');

        // Update the conversation
        conversation.lastMessage = savedMessage.content;
        conversation.updatedAt = new Date();
        await conversation.save();

        // Emit the message to everyone in the conversation
        const messageToSend = {
          _id: savedMessage._id,
          conversationId: savedMessage.conversation,
          content: savedMessage.content,
          senderId: savedMessage.sender._id,
          sender: {
            _id: savedMessage.sender._id,
            firstName: savedMessage.sender.firstName,
            lastName: savedMessage.sender.lastName
          },
          timestamp: savedMessage.createdAt
        };

        io.to(messageData.conversationId).emit('receive_message', messageToSend);
        
        // Emit conversation update
        io.to(messageData.conversationId).emit('conversation_updated', {
          _id: conversation._id,
          lastMessage: {
            content: conversation.lastMessage,
            createdAt: conversation.updatedAt
          },
          updatedAt: conversation.updatedAt
        });

        console.log(`✅ Message sent to conversation ${messageData.conversationId}`);

      } catch (error) {
        console.error('❌ Error sending message:', error);
        socket.emit('error', { message: 'Error sending message' });
      }
    });

    // Mark messages as read
    socket.on('mark_as_read', async (conversationId) => {
      try {
        await Message.updateMany(
          { 
            conversation: conversationId,
            sender: { $ne: socket.userId },
            read: false 
          },
          { $set: { read: true, readAt: new Date() } }
        );

        // Emit messages read event
        socket.to(conversationId).emit('messages_read', {
          conversationId,
          readBy: socket.userId,
          timestamp: new Date()
        });

        console.log(`📖 Messages marked as read in conversation: ${conversationId}`);

      } catch (error) {
        console.error('Error marking messages as read:', error);
      }
    });

    // Handle disconnection
    socket.on('disconnect', (reason) => {
      console.log('❌ User disconnected:', socket.userId, socket.id, reason);
    });
  });

  return io;
};