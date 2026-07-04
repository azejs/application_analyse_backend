const createRouter = require('../../shared/createRouter');
const SubmissionController = require('./submission.controller');
const authenticateJWT = require('../Auth/middleware/authenticateJWT');
const authorize = require('../../config/authorize');

const routes = [
  {
    path: '/',
    method: 'post',
    middlewares: [authenticateJWT, authorize('api.create.submission')],
    handler: SubmissionController.submitItem,
  },
  {
    path: '/',
    method: 'get',
    middlewares: [authenticateJWT, authorize('api.get.submission')],
    handler: SubmissionController.getAllSubmissions,
  },
  {
    path: '/:id',
    method: 'get',
    middlewares: [authenticateJWT, authorize('api.get.submission')],
    handler: SubmissionController.getSubmissionById,
  },
];

module.exports = createRouter(routes);
