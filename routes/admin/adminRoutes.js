import express from 'express';
import {
    getLogin, postLogin, getDashboard, getUsers,
    postToggleBlock, logout, createUser, updateUser, deleteUser
} from '../../controllers/admin/adminController.js';
import { isAdminAuthenticated } from '../../middlewares/admin/adminAuth.middleware.js';

const router = express.Router();


router.use((req, res, next) => {
    res.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    next();
});


const noAdminFallback = (req, res, next) => {
    if (req.session && req.session.adminAuth) {
        return res.redirect('/admin/dashboard');
    }
    next();
};


router.get('/login', noAdminFallback, getLogin);
router.post('/login', noAdminFallback, postLogin);
router.get('/logout', logout);


router.use(isAdminAuthenticated);

router.get('/dashboard', getDashboard);
router.get('/users', getUsers);
router.post('/users', createUser);
router.post('/users/update/:id', updateUser);
router.post('/users/delete/:id', deleteUser);
router.post('/users/toggle-block/:id', postToggleBlock);

export default router;