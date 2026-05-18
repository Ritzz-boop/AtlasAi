export const notFound = (req, res, next) => {
  res.status(404)
  next(new Error(`Not found — ${req.originalUrl}`))
}

export const errorHandler = (err, req, res, _next) => {
  const status = res.statusCode === 200 ? 500 : res.statusCode
  res.status(status).json({
    success: false,
    message: err.message || 'Server error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  })
}
