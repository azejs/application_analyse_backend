const createRouter = require('../../shared/createRouter');
const AnalysisController = require('./analysis.controller');
const authenticateJWT = require('../Auth/middleware/authenticateJWT');
const authorize = require('../../config/authorize');

const routes = [
  {
    path: '/',
    method: 'get',
    middlewares: [authenticateJWT, authorize('api.get.submission')],
    handler: AnalysisController.getAllAnalyses,
  },
  {
    path: '/:id',
    method: 'get',
    middlewares: [authenticateJWT, authorize('api.get.submission')],
    handler: AnalysisController.getAnalysisResult,
  },
  {
    path: '/:id',
    method: 'delete',
    middlewares: [authenticateJWT, authorize('api.delete.niveau')],
    handler: AnalysisController.deleteAnalysis,
  },
];

module.exports = createRouter(routes);
