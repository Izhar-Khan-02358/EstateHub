const securityHeaders = (req, res, next) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("X-Frame-Options", "DENY");
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    next();
};

const createRateLimiter = ({ windowMs = 15 * 60 * 1000, max = 50 } = {}) => {
    const hits = new Map();

    return (req, res, next) => {
        const key = req.ip || req.socket?.remoteAddress || "unknown";
        const now = Date.now();
        const entry = hits.get(key);

        if (!entry || now > entry.resetAt) {
            hits.set(key, { count: 1, resetAt: now + windowMs });
            return next();
        }

        if (entry.count >= max) {
            return res.status(429).json({
                message: "Too many requests. Please try again later."
            });
        }

        entry.count += 1;
        return next();
    };
};

module.exports = { securityHeaders, createRateLimiter };
