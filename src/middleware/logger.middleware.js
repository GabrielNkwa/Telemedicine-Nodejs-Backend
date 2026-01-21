// logger.js
function requestLogger(req, res, next) {
  const { method, url } = req;
  const start = Date.now();
  const timestamp = new Date().toISOString();

  console.log(`[${timestamp}] ${method} ${url}`);

  // When the response finishes
  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log(
      `[${new Date().toISOString()}] ${method} ${url} ${res.statusCode} ${duration}ms`
    );
  });

  // If there's an error in the response pipeline
  res.on('error', (err) => {
    console.error(
      `[${new Date().toISOString()}] ${method} ${url} - ERROR: ${err.message}`
    );
  });

  next();
}

export default requestLogger;
