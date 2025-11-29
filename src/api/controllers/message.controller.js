const Message = require('../../domain/entities/message.entity');
const Conversation = require('../../domain/entities/conversation.entity');

class MessageController {
  // Obtener mensajes de una conversación
  async getMessages(req, res) {
    try {
      const { conversationId } = req.params;
      const userId = req.user.id;

      // Verificar que el usuario tiene acceso a la conversación
      const conversation = await Conversation.findOne({
        _id: conversationId,
        $or: [
          { buyer: userId },
          { seller: userId }
        ]
      });

      if (!conversation) {
        return res.status(404).json({
          success: false,
          message: 'Conversación no encontrada'
        });
      }

      const messages = await Message.find({ conversation: conversationId })
        .populate('sender', 'firstName lastName')
        .sort({ createdAt: 1 });

      res.json({
        success: true,
        data: messages
      });

    } catch (error) {
      console.error('Error obteniendo mensajes:', error);
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor'
      });
    }
  }

  // Enviar mensaje (alternativa HTTP para cuando WebSocket no esté disponible)
  async sendMessage(req, res) {
    try {
      const { conversationId } = req.params;
      const { content } = req.body;
      const userId = req.user.id;

      // Verificar que la conversación existe y el usuario tiene acceso
      const conversation = await Conversation.findOne({
        _id: conversationId,
        $or: [
          { buyer: userId },
          { seller: userId }
        ]
      });

      if (!conversation) {
        return res.status(404).json({
          success: false,
          message: 'Conversación no encontrada'
        });
      }

      // Crear mensaje
      const message = new Message({
        conversation: conversationId,
        sender: userId,
        content: content
      });

      await message.save();
      await message.populate('sender', 'firstName lastName');

      // Actualizar conversación
      conversation.lastMessage = content;
      conversation.updatedAt = new Date();
      await conversation.save();

      res.json({
        success: true,
        data: message
      });

    } catch (error) {
      console.error('Error enviando mensaje:', error);
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor'
      });
    }
  }

  // Marcar mensajes como leídos
  async markAsRead(req, res) {
    try {
      const { conversationId } = req.params;
      const userId = req.user.id;

      await Message.updateMany(
        { 
          conversation: conversationId,
          sender: { $ne: userId },
          read: false 
        },
        { 
          $set: { 
            read: true, 
            readAt: new Date() 
          } 
        }
      );

      res.json({
        success: true,
        message: 'Mensajes marcados como leídos'
      });

    } catch (error) {
      console.error('Error marcando mensajes como leídos:', error);
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor'
      });
    }
  }
}

module.exports = MessageController;