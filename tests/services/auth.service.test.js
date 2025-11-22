const AuthService = require('../../src/app/services/auth.service.js');

describe('AuthService validation helpers', () => {
  let service;

  beforeEach(() => {
    service = new AuthService();
  });

  test('validateRegistrationData should detect missing fields', () => {
    const result = service.validateRegistrationData({});
    expect(result.isValid).toBe(false);
    expect(result.errors.length).toBeGreaterThanOrEqual(4);
  });

  test('validateRegistrationData should accept valid data', () => {
    const result = service.validateRegistrationData({
      email: 'ok@example.com',
      password: '123456',
      firstName: 'A',
      lastName: 'B'
    });
    expect(result.isValid).toBe(true);
  });

  test('validateLoginData should detect missing fields', () => {
    const result = service.validateLoginData({});
    expect(result.isValid).toBe(false);
    expect(result.errors.length).toBeGreaterThanOrEqual(2);
  });

  test('validateLoginData should accept valid data', () => {
    const result = service.validateLoginData({
      email: 'ok@example.com',
      password: 'secret'
    });
    expect(result.isValid).toBe(true);
  });
});
