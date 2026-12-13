/**
 * Lightweight in-memory rate limiter for authentication routes.
 * Protects /api/auth/login and /api/auth/register from brute-force bursts
 * without requiring extra third-party middleware packages.
 */
export const createAuthRateLimiter = ({
  windowMs = 15 * 60 * 1000,
  maxRequests = 30,
} = {}) => {
  const hits = new Map();

  return (req, res, next) => {
    const key = req.ip || req.socket?.remoteAddress || 'unknown';
    const now = Date.now();
    const record = hits.get(key);

    if (!record || now > record.resetAt) {
      hits.set(key, { count: 1, resetAt: now + windowMs });
      return next();
    }

    if (record.count >= maxRequests) {
      return res.status(429).json({
        success: false,
        message: 'Too many authentication attempts. Please try again after a few minutes.',
      });
    }

    record.count += 1;
    return next();
  };
};
