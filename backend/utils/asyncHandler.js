// Wrap every async controller with this: asyncHandler(async (req, res) => {...})
// Any rejected promise/thrown error inside is passed to next(), reaching errorHandler.js.
function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

module.exports = asyncHandler;
