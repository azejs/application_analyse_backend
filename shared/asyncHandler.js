/**
 * Wraps an async Express route handler to catch errors
 * and forward them as a 500 JSON response.
 *
 * @param {Function} fn - async (req, res) => ...
 * @returns {Function}
 */
function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch((error) => {
      res.status(500).json({ error: error.message });
    });
  };
}

module.exports = asyncHandler;
