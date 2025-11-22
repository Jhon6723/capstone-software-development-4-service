jest.mock('firebase-admin', () => ({
  initializeApp: jest.fn(),
  credential: {
    cert: jest.fn(() => ({})),
  },

  apps: [],

  auth: jest.fn(() => ({
    verifyIdToken: jest.fn(() => Promise.resolve({ uid: 'test-uid' })),
  })),

  firestore: () => ({
    collection: () => ({
      doc: () => ({
        set: jest.fn(),
        get: jest.fn(() => ({ exists: true, data: () => ({}) }))
      })
    })
  })
}));
