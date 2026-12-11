export const sendResponse = (res, statusCode, { data = null, error = null }) => {
  const success = statusCode >= 200 && statusCode < 300;
  return res.status(statusCode).json({
    success,
    data,
    error,
  });
};
