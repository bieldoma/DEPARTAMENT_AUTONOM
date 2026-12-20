export function asyncHandler(handler) {
  async function wrapped(req, res, next) {
    try {
      await handler(req, res, next);
    } catch (error) {
      next(error);
    }
  }
  return wrapped;
}
