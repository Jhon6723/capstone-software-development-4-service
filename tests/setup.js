jest.mock('firebase-admin', () => ({
  initializeApp: jest.fn(),
  credential: {
    cert: jest.fn(() => ({})),
  },
  auth: () => ({
    verifyIdToken: jest.fn(() => ({ uid: 'test-user' })),
    getUser: jest.fn(() => ({ uid: 'test-user', email: 'test@example.com' })),
  }),
  firestore: () => ({
    collection: () => ({
      doc: () => ({
        set: jest.fn(),
        get: jest.fn(() => ({ exists: true, data: () => ({}) })),
      }),
    }),
  }),
}));
