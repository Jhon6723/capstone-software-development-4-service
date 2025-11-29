const express = require('express');
const router = express.Router();
const ConversationController = require('../controllers/conversation.controller');
const AuthMiddleware = require('../middlewares/auth.middleware');

// Instanciar los controladores y middleware
const conversationController = new ConversationController();
const authMiddleware = new AuthMiddleware();

// Todas las rutas requieren autenticación
router.use(authMiddleware.authenticate);

// GET /api/conversations - Obtener conversaciones del usuario
router.get('/', (req, res) => conversationController.getConversations(req, res));

// POST /api/conversations/:productId - Crear o obtener conversación
router.post('/:productId', (req, res) => conversationController.getOrCreateConversation(req, res));

// GET /api/conversations/:conversationId - Obtener conversación específica
router.get('/:conversationId', (req, res) => conversationController.getConversation(req, res));

module.exports = router;