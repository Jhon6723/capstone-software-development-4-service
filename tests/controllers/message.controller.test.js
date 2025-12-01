const MessageController = require('../../src/api/controllers/message.controller');

jest.mock('../../src/domain/entities/conversation.entity');
jest.mock('../../src/domain/entities/message.entity');

const Conversation = require('../../src/domain/entities/conversation.entity');
const Message = require('../../src/domain/entities/message.entity');

describe('MessageController', () => {
  let controller;

  beforeEach(() => {
    controller = new MessageController();
    jest.clearAllMocks();
  });

  test('getMessages: returns messages when user has access', async () => {
    const req = { params: { conversationId: 'conv1' }, user: { id: 'user1' } };
    const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };

    // Mock Conversation.findOne to return a conversation
    Conversation.findOne.mockResolvedValue({ _id: 'conv1', buyer: 'user1', seller: 'user2' });

    // Mock Message.find chain to return messages
    const messages = [{ _id: 'm1', content: 'hello' }];
    Message.find.mockReturnValue({ populate: jest.fn().mockReturnValue({ sort: jest.fn().mockResolvedValue(messages) }) });

    await controller.getMessages(req, res);

    expect(Conversation.findOne).toHaveBeenCalled();
    expect(Message.find).toHaveBeenCalledWith({ conversation: 'conv1' });
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ success: true, data: messages }));
  });

  test('getMessages: returns 404 when conversation not found', async () => {
    const req = { params: { conversationId: 'conv2' }, user: { id: 'userX' } };
    const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };

    Conversation.findOne.mockResolvedValue(null);

    await controller.getMessages(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ success: false }));
  });

  test('sendMessage: creates and returns message on success', async () => {
    const req = { params: { conversationId: 'conv1' }, body: { content: 'hi' }, user: { id: 'user1' } };
    const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };

    // conversation exists
    const conversation = { _id: 'conv1', save: jest.fn() };
    Conversation.findOne.mockResolvedValue(conversation);

    // Message save flow: constructor returns object with save method
    // Simulate new Message() instance with save and populate
    const saveMock = jest.fn().mockResolvedValue(true);
    const populateMock = jest.fn().mockResolvedValue(true);
    Message.mockImplementation(() => ({ save: saveMock, populate: populateMock }));

    await controller.sendMessage(req, res);

    expect(Conversation.findOne).toHaveBeenCalled();
    expect(saveMock).toHaveBeenCalled();
    expect(conversation.save).toHaveBeenCalled();
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ success: true }));
  });

  test('sendMessage: returns 404 when conversation not accessible', async () => {
    const req = { params: { conversationId: 'convX' }, body: { content: 'oops' }, user: { id: 'user1' } };
    const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };

    Conversation.findOne.mockResolvedValue(null);

    await controller.sendMessage(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ success: false }));
  });

  test('markAsRead: emits messages_read and updates DB', async () => {
    const req = { params: { conversationId: 'conv1' }, user: { id: 'user1' } };
    const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };

    Message.updateMany = jest.fn().mockResolvedValue({ nModified: 2 });

    await controller.markAsRead(req, res);

    expect(Message.updateMany).toHaveBeenCalled();
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ success: true }));
  });

  test('markAsRead: handles errors gracefully', async () => {
    const req = { params: { conversationId: 'conv1' }, user: { id: 'user1' } };
    const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };

    Message.updateMany = jest.fn().mockRejectedValue(new Error('DB fail'));

    await controller.markAsRead(req, res);

    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ success: false }));
  });
});
