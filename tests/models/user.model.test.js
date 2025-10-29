const mongoose = require('mongoose');
const User = require('../../src/domain/entities/user.entity.js');

describe('User model validation', () => {
  test('should fail when required fields are missing', async () => {
    const user = new User();
    const err = user.validateSync();
    expect(err).toBeDefined();
    expect(err.errors.email).toBeDefined();
    expect(err.errors.password).toBeDefined();
    expect(err.errors.firstName).toBeDefined();
    expect(err.errors.lastName).toBeDefined();
  });

  test('should fail when email is invalid', async () => {
    const user = new User({
      email: 'invalid-email',
      password: 'password123',
      firstName: 'John',
      lastName: 'Doe'
    });

    const err = user.validateSync();
    expect(err).toBeDefined();
    expect(err.errors.email).toBeDefined();
  });

  test('should fail when password too short', async () => {
    const user = new User({
      email: 'test@example.com',
      password: '123',
      firstName: 'John',
      lastName: 'Doe'
    });

    const err = user.validateSync();
    expect(err).toBeDefined();
    expect(err.errors.password).toBeDefined();
  });

  test('should pass with valid data', async () => {
    const user = new User({
      email: 'valid@example.com',
      password: 'strongpassword',
      firstName: 'Jane',
      lastName: 'Doe'
    });

    const err = user.validateSync();
    expect(err).toBeUndefined();
  });
});
