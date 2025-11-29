const socketIO = require('socket.io');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const Conversation = require('../domain/entities/conversation.entity');
const Message = require('../domain/entities/message.entity');

module.exports = (server) => {
  const io = socketIO(server, {
    cors: {
      origin: process.env.FRONTEND_URL || "http://localhost:5173",
      methods: ["GET", "POST"],
      credentials: true
    }
  });

  // Middleware de autenticación para Socket.io
  io.use((socket, next) => {
    const token = socket.handshake.auth.token;
    
    if (!token) {
      return next(new Error('Authentication error: No token provided'));
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
      socket.userId = decoded.id;
      socket.user = decoded;
      next();
    } catch (error) {
      next(new Error('Authentication error: Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    console.log('🔌 Usuario conectado:', socket.userId, socket.id);

    // Unirse a las conversaciones del usuario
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
        
        console.log(`✅ Usuario ${socket.userId} unido a ${conversations.length} conversaciones`);
      } catch (error) {
        console.error('Error uniendo a conversaciones:', error);
      }
    });

    // Unirse a una conversación específica
    socket.on('join_conversation', (conversationId) => {
      socket.join(conversationId);
      console.log(`🔗 Usuario ${socket.userId} unido a conversación: ${conversationId}`);
    });

    // Salir de una conversación
    socket.on('leave_conversation', (conversationId) => {
      socket.leave(conversationId);
      console.log(`🔗 Usuario ${socket.userId} salió de conversación: ${conversationId}`);
    });

    // Enviar mensaje
    socket.on('send_message', async (messageData) => {
      try {
        console.log('📤 Mensaje recibido:', messageData);

        // Validar que conversationId sea un ObjectId válido
        if (!mongoose.Types.ObjectId.isValid(messageData.conversationId)) {
          socket.emit('error', { message: 'ID de conversación inválido' });
          return;
        }
        
        // Verificar que la conversación existe y el usuario tiene acceso
        const conversation = await Conversation.findOne({
          _id: messageData.conversationId,
          $or: [
            { buyer: socket.userId },
            { seller: socket.userId }
          ]
        });

        if (!conversation) {
          socket.emit('error', { message: 'Conversación no encontrada o sin acceso' });
          return;
        }

        // Crear y guardar el mensaje
        const newMessage = new Message({
          conversation: messageData.conversationId,
          sender: socket.userId,
          content: messageData.content
        });

        const savedMessage = await newMessage.save();
        await savedMessage.populate('sender', 'firstName lastName');

        // Actualizar la conversación
        conversation.lastMessage = savedMessage.content;
        conversation.updatedAt = new Date();
        await conversation.save();

        // Emitir el mensaje a todos en la conversación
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
        
        // Emitir actualización de conversación
        io.to(messageData.conversationId).emit('conversation_updated', {
          _id: conversation._id,
          lastMessage: {
            content: conversation.lastMessage,
            createdAt: conversation.updatedAt
          },
          updatedAt: conversation.updatedAt
        });

        console.log(`✅ Mensaje enviado a conversación ${messageData.conversationId}`);

      } catch (error) {
        console.error('❌ Error enviando mensaje:', error);
        socket.emit('error', { message: 'Error enviando mensaje' });
      }
    });

    // Marcar mensajes como leídos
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

        // Emitir evento de mensajes leídos
        socket.to(conversationId).emit('messages_read', {
          conversationId,
          readBy: socket.userId,
          timestamp: new Date()
        });

        console.log(`📖 Mensajes marcados como leídos en conversación: ${conversationId}`);

      } catch (error) {
        console.error('Error marcando mensajes como leídos:', error);
      }
    });

    // Manejar desconexión
    socket.on('disconnect', (reason) => {
      console.log('❌ Usuario desconectado:', socket.userId, socket.id, reason);
    });
  });

  return io;
};