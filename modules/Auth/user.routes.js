const createRouter = require('../../shared/createRouter');
const UserController = require('./authController');
const authenticateJWT = require('./middleware/authenticateJWT');
const authorize = require('../../config/authorize');

const routes = [
  {
    path: '/me',
    method: 'get',
    middlewares: [authenticateJWT],
    handler: UserController.getCurrentUser,
  },
  {
    path: '/profile',
    method: 'get',
    middlewares: [authenticateJWT, authorize('api.get.profile')],
    handler: UserController.getProfile,
  },
  {
    path: '/signup',
    method: 'post',
    middlewares: [],
    handler: UserController.signup,
  },
  {
    path: '/login',
    method: 'post',
    middlewares: [],
    handler: UserController.login,
  },
  {
    path: '/logout',
    method: 'post',
    middlewares: [authenticateJWT],
    handler: UserController.logout,
  },
];

module.exports = createRouter(routes);
