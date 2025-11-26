const Conversation = require('../../domain/entities/conversation.entity');
const Message = require('../../domain/entities/message.entity');

class ConversationController {
  // Obtener conversaciones del usuario
  async getConversations(req, res) {
    try {
      const userId = req.user.id;

      const conversations = await Conversation.find({
        $or: [
          { buyer: userId },
          { seller: userId }
        ]
      })
      .populate('buyer', 'firstName lastName')
      .populate('seller', 'firstName lastName')
      .populate('product', 'name images')
      .sort({ updatedAt: -1 });

      // Contar mensajes no leídos para cada conversación
      const conversationsWithUnread = await Promise.all(
        conversations.map(async (conv) => {
          const unreadCount = await Message.countDocuments({
            conversation: conv._id,
            sender: { $ne: userId },
            read: false
          });

          return {
            ...conv.toObject(),
            unreadCount
          };
        })
      );

      res.json({
        success: true,
        data: conversationsWithUnread
      });

    } catch (error) {
      console.error('Error obteniendo conversaciones:', error);
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor'
      });
    }
  }

  // Crear o obtener conversación existente
  async getOrCreateConversation(req, res) {
    try {
      const { productId } = req.params;
      const { sellerId } = req.body;
      const buyerId = req.user.id;

      // Buscar conversación existente
      let conversation = await Conversation.findOne({
        product: productId,
        buyer: buyerId,
        seller: sellerId
      })
      .populate('buyer', 'firstName lastName')
      .populate('seller', 'firstName lastName')
      .populate('product', 'name images');

      // Si no existe, crear nueva
      if (!conversation) {
        conversation = new Conversation({
          product: productId,
          buyer: buyerId,
          seller: sellerId
        });
        await conversation.save();
        
        // Popular los datos
        await conversation.populate('buyer', 'firstName lastName');
        await conversation.populate('seller', 'firstName lastName');
        await conversation.populate('product', 'name images');
      }

      res.json({
        success: true,
        data: conversation
      });

    } catch (error) {
      console.error('Error creando/obteniendo conversación:', error);
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor'
      });
    }
  }

  // Obtener conversación específica
  async getConversation(req, res) {
    try {
      const { conversationId } = req.params;
      const userId = req.user.id;

      const conversation = await Conversation.findOne({
        _id: conversationId,
        $or: [
          { buyer: userId },
          { seller: userId }
        ]
      })
      .populate('buyer', 'firstName lastName')
      .populate('seller', 'firstName lastName')
      .populate('product', 'name images');

      if (!conversation) {
        return res.status(404).json({
          success: false,
          message: 'Conversación no encontrada'
        });
      }

      res.json({
        success: true,
        data: conversation
      });

    } catch (error) {
      console.error('Error obteniendo conversación:', error);
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor'
      });
    }
  }
}

module.exports = ConversationController;