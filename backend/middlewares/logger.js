// Custom Middleware: logs every incoming request before it reaches the route
function logger(req, res, next) {
  const time = new Date().toLocaleTimeString();
  console.log(`[${time}] ${req.method} ${req.url}`);

  // MUST call next() so the request continues to the next middleware or route!
  next();
}

module.exports = logger;
