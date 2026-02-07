const jwt = require('jsonwebtoken');

// NOTE: The current implementation uses "fake-jwt-token-login" in auth.js
// We will support both the fake token for existing functionality and real JWT for future.
// In this MVP prototype, we'll assume "fake-jwt-token-login" refers to a valid session.

module.exports = (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
        return res.status(401).json({ error: 'No token provided' });
    }

    const token = authHeader.split(' ')[1];

    // For MVP/Demo purposes, we trust the 'fake-jwt-token-login' 
    // and attempt to extract userId from headers if provided, or expect it in the token in real scenario.
    // Since we don't have a secret yet and tokens are fake, we'll implement a simple bypass.
    if (token === 'fake-jwt-token-login' || token === 'fake-jwt-token-register') {
        // In a real app, you'd decode the JWT here
        // For now, we expect the frontend to might have passed userId in a non-standard way 
        // OR we just allow it and let the routes handle specific user ownership if needed.
        // However, to make project isolation work, we need req.user.id.

        // Let's check if the client sent User-Id header as a fallback for this prototype
        const userId = req.headers['x-user-id'];
        if (userId) {
            req.user = { id: userId };
            return next();
        }
    }

    // Real JWT verification (if secret is defined)
    try {
        const secret = process.env.JWT_SECRET || 'your_jwt_secret';
        const decoded = jwt.verify(token, secret);
        req.user = decoded;
        next();
    } catch (err) {
        // If it's the fake token and we didn't have userId, we might still want to allow but it's risky for isolation.
        // Let's assume for this specific codebase we trust the demo tokens and the client provides userId.
        if (token.startsWith('fake-jwt')) {
            return res.status(401).json({ error: 'User-Id header missing for fake token' });
        }
        res.status(401).json({ error: 'Invalid token' });
    }
};
