const jwt = require('jsonwebtoken');
const authenticateJWT = require('../modules/Auth/middleware/authenticateJWT');
const { mockRequest, mockResponse } = require('./helpers/mockExpress');

const SECRET = 'test-secret';

describe('authenticateJWT middleware', () => {
  let consoleErrorSpy;

  beforeAll(() => {
    process.env.JWT_SECRET = SECRET;
  });

  beforeEach(() => {
    consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    consoleErrorSpy.mockRestore();
  });

  const sign = (payload) => jwt.sign(payload, SECRET, { expiresIn: '1h' });

  it('decodes a valid token from cookies and attaches req.user', () => {
    const user = { id: 'abc123', role: 'admin' };
    const req = mockRequest({ cookies: { token: sign({ user }) } });
    const res = mockResponse();
    const next = jest.fn();

    authenticateJWT(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(req.user).toEqual(expect.objectContaining(user));
    expect(res.status).not.toHaveBeenCalled();
  });

  it('decodes a valid token from the Authorization Bearer header', () => {
    const user = { id: 'xyz', role: 'user' };
    const req = mockRequest({
      headers: { Authorization: `Bearer ${sign({ user })}` },
    });
    const res = mockResponse();
    const next = jest.fn();

    authenticateJWT(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(req.user).toEqual(expect.objectContaining(user));
  });

  it('prefers the cookie token over the header when both are present', () => {
    const cookieUser = { id: 'cookie', role: 'owner' };
    const headerUser = { id: 'header', role: 'user' };
    const req = mockRequest({
      cookies: { token: sign({ user: cookieUser }) },
      headers: { Authorization: `Bearer ${sign({ user: headerUser })}` },
    });
    const res = mockResponse();
    const next = jest.fn();

    authenticateJWT(req, res, next);

    expect(req.user).toEqual(expect.objectContaining(cookieUser));
  });

  it('responds 401 with a WWW-Authenticate header when no token is provided', () => {
    const req = mockRequest();
    const res = mockResponse();
    const next = jest.fn();

    authenticateJWT(req, res, next);

    expect(next).not.toHaveBeenCalled();
    expect(res.setHeader).toHaveBeenCalledWith('WWW-Authenticate', 'Bearer');
    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({ msg: expect.any(String) }),
    );
  });

  it('ignores an Authorization header that is not a Bearer token', () => {
    const req = mockRequest({ headers: { Authorization: 'Basic abc' } });
    const res = mockResponse();
    const next = jest.fn();

    authenticateJWT(req, res, next);

    expect(next).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(401);
  });

  it('responds 401 when the token is invalid', () => {
    const req = mockRequest({ cookies: { token: 'not-a-real-token' } });
    const res = mockResponse();
    const next = jest.fn();

    authenticateJWT(req, res, next);

    expect(next).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({ msg: expect.any(String) }),
    );
  });

  it('responds 401 when the token was signed with a different secret', () => {
    const badToken = jwt.sign({ user: { id: 'x' } }, 'other-secret');
    const req = mockRequest({ cookies: { token: badToken } });
    const res = mockResponse();
    const next = jest.fn();

    authenticateJWT(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
  });
});
