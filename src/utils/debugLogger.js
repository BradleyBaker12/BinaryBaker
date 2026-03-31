const normalizeError = (error) => {
  if (!error) return null;

  return {
    name: error.name || "Error",
    code: error.code || null,
    message: error.message || String(error),
    stack: error.stack || null,
    customData: error.customData || null
  };
};

export const logDebug = (scope, message, details) => {
  if (details === undefined) {
    console.info(`[${scope}] ${message}`);
    return;
  }

  console.info(`[${scope}] ${message}`, details);
};

export const logDebugWarn = (scope, message, details) => {
  if (details === undefined) {
    console.warn(`[${scope}] ${message}`);
    return;
  }

  console.warn(`[${scope}] ${message}`, details);
};

export const logDebugError = (scope, message, error, details = {}) => {
  console.error(`[${scope}] ${message}`, {
    ...details,
    error: normalizeError(error)
  });
};
