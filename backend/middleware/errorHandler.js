export const notFound = (req, res, next) => {
  res.status(404)
  next(new Error(`Not found — ${req.originalUrl}`))
}

export const errorHandler = (err, req, res, _next) => {
  const isProd = process.env.NODE_ENV === 'production'
  // Normalise status: if express already set a 4xx/5xx use it, else 500
  const status =
    res.statusCode >= 400 && res.statusCode < 600
      ? res.statusCode
      : err.status || err.statusCode || 500

  const message = err.message || 'Internal server error'

  res.status(status).json({
    success: false,
    message,
    ...(isProd ? {} : { stack: err.stack }),
  })

  // Log 5xx errors server-side (not 4xx client errors)
  if (status >= 500) {
    console.error(`[error] ${req.method} ${req.originalUrl} →`, err)
  }
}
