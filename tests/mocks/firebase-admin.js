module.exports = {
    apps: [],
    initializeApp: jest.fn(),
    credential: {
      cert: jest.fn(() => ({}))
    },
    auth: () => ({
      verifyIdToken: jest.fn().mockResolvedValue({ uid: 'test-user' })
    })
  };
  