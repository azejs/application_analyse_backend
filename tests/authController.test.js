jest.mock('../modules/Auth/user.model', () => jest.fn());

const jwt = require('jsonwebtoken');
const User = require('../modules/Auth/user.model');
const authController = require('../modules/Auth/authController');
const { mockRequest, mockResponse } = require('./helpers/mockExpress');

// signup signs the JWT with a callback, so the cookie/response are set on a
// later tick. Flush pending immediate callbacks before asserting.
const flushAsync = () => new Promise((resolve) => setImmediate(resolve));

describe('authController', () => {
  let consoleErrorSpy;
  let consoleLogSpy;

  beforeAll(() => {
    process.env.JWT_SECRET = 'test-secret';
    process.env.JWT_EXPIRES_IN = '1h';
  });

  beforeEach(() => {
    User.mockReset();
    User.findOne = jest.fn();
    User.findById = jest.fn();
    consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    consoleLogSpy = jest.spyOn(console, 'log').mockImplementation(() => {});
  });

  afterEach(() => {
    consoleErrorSpy.mockRestore();
    consoleLogSpy.mockRestore();
  });

  describe('signup', () => {
    const body = {
      email: 'a@b.com',
      firstName: 'Ada',
      lastName: 'Lovelace',
      password: 'secret',
    };

    it('rejects when the user already exists', async () => {
      User.findOne.mockResolvedValue({ id: 'existing' });
      const req = mockRequest({ body });
      const res = mockResponse();

      await authController.signup(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({ msg: expect.any(String) }),
      );
    });

    it('creates a user, hashes the password, sets a cookie and returns 201', async () => {
      User.findOne.mockResolvedValue(null);
      const save = jest.fn().mockResolvedValue(true);
      User.mockImplementation(function (data) {
        Object.assign(this, data);
        this.id = 'new-id';
        this.save = save;
      });

      const req = mockRequest({ body });
      const res = mockResponse();

      await authController.signup(req, res);
      await flushAsync();

      // password should be hashed (not stored in plain text)
      const created = User.mock.instances[0];
      expect(created.password).not.toBe('secret');
      expect(save).toHaveBeenCalledTimes(1);
      expect(res.cookie).toHaveBeenCalledWith(
        'token',
        expect.any(String),
        expect.objectContaining({ httpOnly: true }),
      );
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({ role: 'user' }),
      );
    });

    it('defaults role to user but honours an explicit role', async () => {
      User.findOne.mockResolvedValue(null);
      User.mockImplementation(function (data) {
        Object.assign(this, data);
        this.id = 'new-id';
        this.save = jest.fn().mockResolvedValue(true);
      });

      const req = mockRequest({ body: { ...body, role: 'admin' } });
      const res = mockResponse();

      await authController.signup(req, res);
      await flushAsync();

      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({ role: 'admin' }),
      );
    });

    it('returns 500 when a database error occurs', async () => {
      User.findOne.mockRejectedValue(new Error('db error'));
      const req = mockRequest({ body });
      const res = mockResponse();

      await authController.signup(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
    });
  });

  describe('login', () => {
    it('returns 400 when email or password is missing', async () => {
      const req = mockRequest({ body: { email: 'a@b.com' } });
      const res = mockResponse();

      await authController.login(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
    });

    it('returns 400 when the user is not found', async () => {
      User.findOne.mockResolvedValue(null);
      const req = mockRequest({ body: { email: 'a@b.com', password: 'x' } });
      const res = mockResponse();

      await authController.login(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
    });

    it('returns 400 when the password does not match', async () => {
      const bcrypt = require('bcryptjs');
      const hash = await bcrypt.hash('correct', 10);
      User.findOne.mockResolvedValue({ id: 'u1', role: 'user', password: hash });
      const req = mockRequest({ body: { email: 'a@b.com', password: 'wrong' } });
      const res = mockResponse();

      await authController.login(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
    });

    it('logs in successfully and returns a token on valid credentials', async () => {
      const bcrypt = require('bcryptjs');
      const hash = await bcrypt.hash('correct', 10);
      User.findOne.mockResolvedValue({ id: 'u1', role: 'admin', password: hash });
      const req = mockRequest({
        body: { email: 'a@b.com', password: 'correct' },
      });
      const res = mockResponse();

      await authController.login(req, res);

      expect(res.status).toHaveBeenCalledWith(200);
      const payload = res.json.mock.calls[0][0];
      expect(payload.role).toBe('admin');
      expect(typeof payload.token).toBe('string');
      const decoded = jwt.verify(payload.token, process.env.JWT_SECRET);
      expect(decoded.user).toEqual({ id: 'u1', role: 'admin' });
      expect(res.cookie).toHaveBeenCalled();
    });

    it('returns 500 on an unexpected error', async () => {
      User.findOne.mockRejectedValue(new Error('boom'));
      const req = mockRequest({ body: { email: 'a@b.com', password: 'x' } });
      const res = mockResponse();

      await authController.login(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
    });
  });

  describe('logout', () => {
    it('clears the token cookie and returns 200', () => {
      const req = mockRequest();
      const res = mockResponse();

      authController.logout(req, res);

      expect(res.clearCookie).toHaveBeenCalledWith('token');
      expect(res.status).toHaveBeenCalledWith(200);
    });
  });

  describe('getCurrentUser', () => {
    it('returns 404 when the user is not found', async () => {
      User.findById.mockReturnValue({ select: jest.fn().mockResolvedValue(null) });
      const req = mockRequest({ user: { id: 'u1' } });
      const res = mockResponse();

      await authController.getCurrentUser(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
    });

    it('returns mapped user information when found', async () => {
      const user = {
        _id: 'u1',
        firstName: 'Ada',
        lastName: 'Lovelace',
        email: 'a@b.com',
        avatar: null,
      };
      User.findById.mockReturnValue({ select: jest.fn().mockResolvedValue(user) });
      const req = mockRequest({ user: { id: 'u1' } });
      const res = mockResponse();

      await authController.getCurrentUser(req, res);

      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          _id: 'u1',
          firstName: 'Ada',
          address: 'a@b.com',
        }),
      );
    });

    it('returns 500 on a database error', async () => {
      User.findById.mockReturnValue({
        select: jest.fn().mockRejectedValue(new Error('db')),
      });
      const req = mockRequest({ user: { id: 'u1' } });
      const res = mockResponse();

      await authController.getCurrentUser(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
    });
  });

  describe('getProfile', () => {
    it('returns 404 when the user is not found', async () => {
      User.findById.mockReturnValue({ select: jest.fn().mockResolvedValue(null) });
      const req = mockRequest({ user: { id: 'u1' } });
      const res = mockResponse();

      await authController.getProfile(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
    });

    it('returns the user document when found', async () => {
      const user = { _id: 'u1', firstName: 'Ada' };
      User.findById.mockReturnValue({ select: jest.fn().mockResolvedValue(user) });
      const req = mockRequest({ user: { id: 'u1' } });
      const res = mockResponse();

      await authController.getProfile(req, res);

      expect(res.json).toHaveBeenCalledWith(user);
    });
  });
});
