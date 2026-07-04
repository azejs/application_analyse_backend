// Shared helpers to build fake Express req/res objects for controller/middleware
// unit tests.

const mockResponse = () => {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  res.send = jest.fn().mockReturnValue(res);
  res.cookie = jest.fn().mockReturnValue(res);
  res.clearCookie = jest.fn().mockReturnValue(res);
  res.setHeader = jest.fn().mockReturnValue(res);
  return res;
};

const mockRequest = (overrides = {}) => ({
  body: {},
  params: {},
  query: {},
  cookies: {},
  headers: {},
  header(name) {
    return this.headers[name];
  },
  ...overrides,
});

module.exports = { mockResponse, mockRequest };
