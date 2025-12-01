const ConversationController = require('../../src/api/controllers/conversation.controller');

jest.mock('../../src/domain/entities/conversation.entity');
jest.mock('../../src/domain/entities/message.entity');

const Conversation = require('../../src/domain/entities/conversation.entity');
const Message = require('../../src/domain/entities/message.entity');

describe('ConversationController', () => {
  let controller;

  beforeEach(() => {
    controller = new ConversationController();
    jest.clearAllMocks();
  });

  test('getConversations: returns conversations with unread counts', async () => {
    const req = { user: { id: 'user1' } };
    const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };

    const convs = [ { _id: 'c1', toObject: () => ({ _id: 'c1'}) }, { _id: 'c2', toObject: () => ({ _id: 'c2'}) } ];
    // Conversation.find().populate().populate().populate().sort() chain
    const query = {};
    query.populate = jest.fn().mockReturnValue(query);
    query.sort = jest.fn().mockResolvedValue(convs);
    Conversation.find.mockReturnValue(query);

    // Mock Message.countDocuments to return different unread counts
    Message.countDocuments = jest.fn()
      .mockResolvedValueOnce(2)
      .mockResolvedValueOnce(0);

    await controller.getConversations(req, res);

    expect(Conversation.find).toHaveBeenCalled();
    expect(Message.countDocuments).toHaveBeenCalled();
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ success: true, data: expect.any(Array) }));
  });

  test('getOrCreateConversation: returns existing conversation', async () => {
    const req = { params: { productId: 'p1' }, body: { sellerId: 's1' }, user: { id: 'buyer1' } };
    const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };

    // Simulate existing conversation (chainable populate that resolves to existing)
    const existing = { _id: 'conv1' };
    const queryExisting = {};
    queryExisting.populate = jest.fn().mockReturnValue(queryExisting);
    queryExisting.then = (resolve) => Promise.resolve(existing).then(resolve);
    Conversation.findOne.mockReturnValue(queryExisting);

    await controller.getOrCreateConversation(req, res);

    expect(Conversation.findOne).toHaveBeenCalled();
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ success: true, data: expect.anything() }));
  });

  test('getOrCreateConversation: creates new conversation when none exists', async () => {
    const req = { params: { productId: 'pX' }, body: { sellerId: 'sX' }, user: { id: 'buyerX' } };
    const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };

    const queryNull = {};
    queryNull.populate = jest.fn().mockReturnValue(queryNull);
    queryNull.then = (resolve) => Promise.resolve(null).then(resolve);
    Conversation.findOne.mockReturnValue(queryNull);

    const saveMock = jest.fn().mockResolvedValue();
    const convInstance = { save: saveMock, populate: jest.fn().mockResolvedValue(true) };
    Conversation.mockImplementation(() => convInstance);

    await controller.getOrCreateConversation(req, res);

    expect(saveMock).toHaveBeenCalled();
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ success: true, data: expect.anything() }));
  });

  test('getConversation: returns 404 when none found', async () => {
    const req = { params: { conversationId: 'x' }, user: { id: 'user1' } };
    const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };

    // chainable populate query that eventually resolves to null
    const q = {};
    q.populate = jest.fn().mockReturnValue(q);
    q.then = (resolve) => Promise.resolve(null).then(resolve);
    Conversation.findOne.mockReturnValue(q);

    await controller.getConversation(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ success: false }));
  });
});
