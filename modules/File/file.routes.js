const createRouter = require('../../shared/createRouter');
const FileController = require('./file.controller');
const authenticateJWT = require('../Auth/middleware/authenticateJWT');
const authorize = require('../../config/authorize');

const routes = [
  {
    path: '/upload',
    method: 'post',
    middlewares: [authenticateJWT, authorize('api.create.submission')],
    handler: FileController.uploadFile,
  },
  {
    path: '/:id',
    method: 'get',
    middlewares: [authenticateJWT, authorize('api.get.submission')],
    handler: FileController.getFileById,
  },
  {
    path: '/:id/analyze',
    method: 'post',
    middlewares: [authenticateJWT, authorize('api.create.submission')],
    handler: FileController.analyzeFile,
  },
];

module.exports = createRouter(routes);
