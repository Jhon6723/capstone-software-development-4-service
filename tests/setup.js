jest.mock('firebase-admin', () => ({
    initializeApp: jest.fn(),
    credential: {
      cert: jest.fn(() => ({})),
    },
    firestore: () => ({
      collection: () => ({
        doc: () => ({
          set: jest.fn(),
          get: jest.fn(() => ({ exists: true, data: () => ({}) }))
        })
      })
    })
  }));
  