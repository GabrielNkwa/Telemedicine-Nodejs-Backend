// logger.js
function requestLogger(req, res, next) {
  const { method, url } = req;
  const timestamp = new Date().toISOString();

  console.log(`[${timestamp}] ${method} ${url}`);

  // Continue to the next middleware or route handler
  next();
}

export default requestLogger;
