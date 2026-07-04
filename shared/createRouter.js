const express = require('express');

/**
 * Creates an Express router from a declarative route definitions array.
 *
 * @param {Array<{ path: string, method: string, middlewares: Function[], handler: Function }>} routes
 * @returns {express.Router}
 */
function createRouter(routes) {
  const router = express.Router();

  routes.forEach((route) => {
    const method = route.method.toLowerCase();
    if (typeof router[method] === 'function') {
      router[method](route.path, ...route.middlewares, route.handler);
    } else {
      console.error(
        `Invalid HTTP method "${route.method}" for route ${route.path}`,
      );
    }
  });

  return router;
}

module.exports = createRouter;
