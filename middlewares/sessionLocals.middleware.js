export const injectSessionLocals = (req, res, next) => {

    res.locals.sessionUser = req.session?.user || null;
    next();
};
