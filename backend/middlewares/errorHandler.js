// 404 Handler: runs when no route matches the requested URL
function notFound(req, res, next) {
  res.status(404).json({
    error: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

// Global Error Handler: Express recognizes it by the 4 parameters (err, req, res, next)
function errorHandler(err, req, res, next) {
  console.error("Server Error:", err.message);

  // Handle malformed JSON sent by client
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({
      error: "Invalid JSON format in request body.",
    });
  }

  res.status(err.status || 500).json({
    error: err.message || "Internal Server Error",
  });
}

module.exports = { notFound, errorHandler };
