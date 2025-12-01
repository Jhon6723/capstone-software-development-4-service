const AuthController = require('../../src/api/controllers/auth.controller');

jest.mock('../../src/app/services/auth.service');
const AuthService = require('../../src/app/services/auth.service');

describe('AuthController', () => {
  let controller;
  let req, res;

  beforeEach(() => {
    controller = new AuthController();
    req = { body: {} };
    res = { status: jest.fn().mockReturnThis(), json: jest.fn() };
    jest.clearAllMocks();
  });

  test('register: validation fails returns 400', async () => {
    controller.authService.validateRegistrationData = jest.fn().mockReturnValue({ isValid: false, errors: ['a'] });

    await controller.register(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ success: false }));
  });

  test('register: success returns 201 with user & token', async () => {
    controller.authService.validateRegistrationData = jest.fn().mockReturnValue({ isValid: true, errors: [] });
    controller.authService.register = jest.fn().mockResolvedValue({ message: 'ok', user: { id: 'u1' }, token: 't1' });

    await controller.register(req, res);

    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ success: true }));
  });

  test('register: conflict handled (already exists)', async () => {
    controller.authService.validateRegistrationData = jest.fn().mockReturnValue({ isValid: true, errors: [] });
    controller.authService.register = jest.fn().mockRejectedValue(new Error('User already exists'));

    await controller.register(req, res);

    expect(res.status).toHaveBeenCalledWith(409);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ success: false }));
  });

  test('login: validation fails returns 400', async () => {
    controller.authService.validateLoginData = jest.fn().mockReturnValue({ isValid: false, errors: ['e'] });

    await controller.login(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ success: false }));
  });

  test('login: invalid credentials returns 401', async () => {
    controller.authService.validateLoginData = jest.fn().mockReturnValue({ isValid: true, errors: [] });
    controller.authService.login = jest.fn().mockResolvedValue({ success: false, message: 'Invalid' });

    await controller.login(req, res);

    expect(res.status).toHaveBeenCalledWith(401);
  });

  test('login: success returns 200 with user & token', async () => {
    controller.authService.validateLoginData = jest.fn().mockReturnValue({ isValid: true, errors: [] });
    controller.authService.login = jest.fn().mockResolvedValue({ success: true, message: 'ok', user: { id: 'u1' }, token: 't1' });

    await controller.login(req, res);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ success: true }));
  });

  test('loginWithFirebase: missing token returns 400', async () => {
    req.body = {};

    await controller.loginWithFirebase(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ success: false }));
  });

  test('loginWithFirebase: failed login returns 401', async () => {
    req.body = { firebaseToken: 'token' };
    controller.authService.loginWithFirebase = jest.fn().mockResolvedValue({ success: false, message: 'no' });

    await controller.loginWithFirebase(req, res);

    expect(res.status).toHaveBeenCalledWith(401);
  });

  test('loginWithFirebase: success returns 200', async () => {
    req.body = { firebaseToken: 'token' };
    controller.authService.loginWithFirebase = jest.fn().mockResolvedValue({ success: true, message: 'ok', user: { id: 'u2' }, token: 't2' });

    await controller.loginWithFirebase(req, res);

    expect(res.status).toHaveBeenCalledWith(200);
  });

  test('getProfile: returns current user', async () => {
    const user = { id: 'u3' };
    req.user = user;

    await controller.getProfile(req, res);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ success: true, data: { user } }));
  });

  test('logout: returns 200', async () => {
    await controller.logout(req, res);
    expect(res.status).toHaveBeenCalledWith(200);
  });
});
