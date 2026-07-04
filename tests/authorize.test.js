const authorize = require('../config/authorize');
const { mockRequest, mockResponse } = require('./helpers/mockExpress');

describe('authorize middleware', () => {
  it('returns a middleware function', () => {
    expect(typeof authorize('api.get.profile')).toBe('function');
  });

  it('calls next() when the user role has the required permission', () => {
    const middleware = authorize('api.get.profile');
    const req = mockRequest({ user: { role: 'user' } });
    const res = mockResponse();
    const next = jest.fn();

    middleware(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(res.status).not.toHaveBeenCalled();
  });

  it('responds 403 when the user role lacks the required permission', () => {
    const middleware = authorize('api.manage.admins');
    const req = mockRequest({ user: { role: 'user' } });
    const res = mockResponse();
    const next = jest.fn();

    middleware(req, res, next);

    expect(next).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(403);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({ msg: expect.any(String) }),
    );
  });

  it('allows an admin to access an admin permission', () => {
    const middleware = authorize('api.create.user');
    const req = mockRequest({ user: { role: 'admin' } });
    const res = mockResponse();
    const next = jest.fn();

    middleware(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
  });
});
