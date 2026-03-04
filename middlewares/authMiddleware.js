/**
 * authMiddleware.js
 *
 * Middleware to enforce strict session isolation between users and admins.
 * Drop this file into your middleware directory and apply it to protected routes.
 *
 * Usage in your router:
 *   import { requireUser, requireAdmin } from '../middleware/authMiddleware.js';
 *
 *   router.get('/profile', requireUser, profileController);
 *   router.get('/admin/dashboard', requireAdmin, dashboardController);
 */

/**
 * Requires a valid, active user session.
 * Will redirect to /login if not authenticated.
 * Explicitly blocks admin sessions from accessing user routes.
 */
export const requireUser = (req, res, next) => {
    if (req.session && req.session.user && req.session.user.role === 'user') {
        return next();
    }
    // Admin session must not grant access to user routes
    res.redirect('/login');
};

/**
 * Requires a valid admin session.
 * Will redirect to /login if not authenticated.
 * Explicitly blocks user sessions from accessing admin routes.
 */
export const requireAdmin = (req, res, next) => {
    if (req.session && req.session.admin && req.session.admin.role === 'admin') {
        return next();
    }
    // User session must not grant access to admin routes
    res.redirect('/login');
};

/**
 * Requires any authenticated session (user or admin).
 * Use sparingly — prefer requireUser or requireAdmin for explicit role checks.
 */
export const requireAuth = (req, res, next) => {
    if (
        (req.session && req.session.user) ||
        (req.session && req.session.admin)
    ) {
        return next();
    }
    res.redirect('/login');
};
