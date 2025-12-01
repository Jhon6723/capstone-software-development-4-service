const AuthMiddleware = require('../../src/api/middlewares/auth.middleware');

jest.mock('../../src/app/services/auth.service');
const AuthService = require('../../src/app/services/auth.service');

describe('AuthMiddleware', () => {
  let middleware;
  beforeEach(() => {
    AuthService.mockClear();
    // Ensure the mock has a default method to avoid undefined destructuring
    AuthService.prototype.verifyAnyToken = jest.fn().mockResolvedValue({ user: null, source: null });
    middleware = new AuthMiddleware();
  });

  test('authenticate: missing header returns 401', async () => {
    const req = { headers: {} };
    const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };
    const next = jest.fn();

    await middleware.authenticate(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  test('authenticate: invalid token returns 401', async () => {
    const req = { headers: { authorization: 'Bearer bad' } };
    const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };
    const next = jest.fn();

    // make verifyAnyToken throw
    AuthService.prototype.verifyAnyToken = jest.fn().mockRejectedValue(new Error('Invalid'));
    // recreate middleware so instance uses updated prototype
    middleware = new AuthMiddleware();

    await middleware.authenticate(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  test('authenticate: user not found returns 401', async () => {
    const req = { headers: { authorization: 'Bearer token' } };
    const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };
    const next = jest.fn();

    AuthService.prototype.verifyAnyToken = jest.fn().mockResolvedValue({ user: null, source: 'jwt' });
    middleware = new AuthMiddleware();
    await middleware.authenticate(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ success: false }));
  });

  test('authenticate: inactive user returns 401', async () => {
    const req = { headers: { authorization: 'Bearer token' } };
    const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };
    const next = jest.fn();

    AuthService.prototype.verifyAnyToken = jest.fn().mockResolvedValue({ user: { isActive: false }, source: 'jwt' });
    middleware = new AuthMiddleware();
    await middleware.authenticate(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ success: false }));
  });

  test('authenticate: sets req.user and calls next on success', async () => {
    const req = { headers: { authorization: 'Bearer good' } };
    const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };
    const next = jest.fn();

    AuthService.prototype.verifyAnyToken = jest.fn().mockResolvedValue({ user: { id: 'u1', isActive: true, role: 'user' }, source: 'jwt' });
    middleware = new AuthMiddleware();
    await middleware.authenticate(req, res, next);

    expect(next).toHaveBeenCalled();
    expect(req.user).toBeDefined();
  });

  test('authorize: requires authentication', () => {
    const req = { user: null };
    const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };
    const next = jest.fn();

    const fn = middleware.authorize(['seller']);
    fn(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  test('authorize: rejects insufficient role', () => {
    const req = { user: { role: 'user' } };
    const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };
    const next = jest.fn();

    const fn = middleware.authorize(['seller']);
    fn(req, res, next);

    expect(res.status).toHaveBeenCalledWith(403);
    expect(next).not.toHaveBeenCalled();
  });

  test('authorize: allows permitted role', () => {
    const req = { user: { role: 'seller' } };
    const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };
    const next = jest.fn();

    const fn = middleware.authorize(['seller']);
    fn(req, res, next);

    expect(next).toHaveBeenCalled();
  });

  test('adminOnly: forbids non-admin', () => {
    const req = { user: { role: 'user' } };
    const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };
    const next = jest.fn();

    middleware.adminOnly(req, res, next);

    expect(res.status).toHaveBeenCalledWith(403);
    expect(next).not.toHaveBeenCalled();
  });

  test('adminOnly: allows admin', () => {
    const req = { user: { role: 'admin' } };
    const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };
    const next = jest.fn();

    middleware.adminOnly(req, res, next);

    expect(next).toHaveBeenCalled();
  });
});
