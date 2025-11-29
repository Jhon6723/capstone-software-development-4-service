const express = require('express');
const router = express.Router();
const MessageController = require('../controllers/message.controller');
const AuthMiddleware = require('../middlewares/auth.middleware');

// Instanciar los controladores y middleware
const messageController = new MessageController();
const authMiddleware = new AuthMiddleware();

// Todas las rutas requieren autenticación
router.use(authMiddleware.authenticate);

// GET /api/messages/:conversationId - Obtener mensajes de una conversación
router.get('/:conversationId', (req, res) => messageController.getMessages(req, res));

// POST /api/messages/:conversationId - Enviar mensaje
router.post('/:conversationId', (req, res) => messageController.sendMessage(req, res));

// PUT /api/messages/:conversationId/read - Marcar mensajes como leídos
router.put('/:conversationId/read', (req, res) => messageController.markAsRead(req, res));

module.exports = router;