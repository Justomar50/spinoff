function hasDuplicateNames(options) {
  const seen = new Set();
  for (const opt of options) {
    const key = opt.name.trim().toLowerCase();
    if (seen.has(key)) return opt.name.trim();
    seen.add(key);
  }
  return null;
}

// Validation Middleware for POST /api/lists
function validateCreateList(req, res, next) {
  const { title, options } = req.body || {};

  if (!title || typeof title !== "string" || !title.trim()) {
    return res.status(400).json({
      error: "A non-empty 'title' is required.",
    });
  }

  if (!Array.isArray(options) || options.length < 2) {
    return res.status(400).json({
      error: "Please provide at least 2 'options'.",
    });
  }

  const hasInvalidOption = options.some(
    (opt) => !opt || typeof opt.name !== "string" || !opt.name.trim()
  );
  if (hasInvalidOption) {
    return res.status(400).json({
      error: "Every option must have a non-empty 'name'.",
    });
  }

  const duplicate = hasDuplicateNames(options);
  if (duplicate) {
    return res.status(400).json({
      error: `Duplicate option name: "${duplicate}". All options must be unique.`,
    });
  }

  next();
}

// Validation Middleware for PATCH /api/lists/:id
function validateUpdateList(req, res, next) {
  const { title, options } = req.body || {};

  if (title !== undefined && (typeof title !== "string" || !title.trim())) {
    return res.status(400).json({
      error: "'title' must be a non-empty string.",
    });
  }

  if (options !== undefined) {
    if (!Array.isArray(options) || options.length < 2) {
      return res.status(400).json({
        error: "Please provide at least 2 'options'.",
      });
    }

    const hasInvalidOption = options.some(
      (opt) => !opt || typeof opt.name !== "string" || !opt.name.trim()
    );
    if (hasInvalidOption) {
      return res.status(400).json({
        error: "Every option must have a non-empty 'name'.",
      });
    }

    const duplicate = hasDuplicateNames(options);
    if (duplicate) {
      return res.status(400).json({
        error: `Duplicate option name: "${duplicate}". All options must be unique.`,
      });
    }
  }

  next();
}

module.exports = { validateCreateList, validateUpdateList };
