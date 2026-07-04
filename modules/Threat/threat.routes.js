const createRouter = require('../../shared/createRouter');
const ThreatController = require('./threat.controller');
const authenticateJWT = require('../Auth/middleware/authenticateJWT');
const authorize = require('../../config/authorize');

const routes = [
  {
    path: '/',
    method: 'post',
    middlewares: [authenticateJWT, authorize('api.create.submission')],
    handler: ThreatController.createThreat,
  },
  {
    path: '/',
    method: 'get',
    middlewares: [authenticateJWT, authorize('api.get.submission')],
    handler: ThreatController.getAllThreats,
  },
  {
    path: '/:id',
    method: 'get',
    middlewares: [authenticateJWT, authorize('api.get.submission')],
    handler: ThreatController.getThreatById,
  },
  {
    path: '/:id',
    method: 'delete',
    middlewares: [authenticateJWT, authorize('api.delete.niveau')],
    handler: ThreatController.deleteThreat,
  },
];

module.exports = createRouter(routes);
