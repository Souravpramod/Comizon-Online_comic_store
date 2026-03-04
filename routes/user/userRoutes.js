import express from 'express';
import passport from 'passport';
import { getHome, getAmerican, getManga, getToys } from '../../controllers/user/pageController.js';
import {
    getLogin, postLogin, getSignup, postSignup,
    getVerifyOtp, postVerifyOtp, postResendOtp,
    getForgotPassword, postForgotPassword,
    getResetPassword, postResetPassword, getLogout
} from '../../controllers/user/authController.js';
import {
    getProfile, getEditProfile, postEditProfile,
    getChangePassword, postChangePassword
} from '../../controllers/user/profileController.js';
import {
    getAddresses, postAddAddress, postEditAddress,
    postDeleteAddress, postDefaultAddress
} from '../../controllers/user/AddressController.js';

const router = express.Router();



const requireUser = (req, res, next) => {
    if (req.session?.user?.role === 'user') return next();
    return res.redirect('/login');
};

const requireGuest = (req, res, next) => {
    if (req.session?.user) return res.redirect('/profile');
    return next();
};



router.get('/', getHome);
router.get('/american', getAmerican);
router.get('/manga', getManga);
router.get('/toys', getToys);



router.get('/login', requireGuest, getLogin);
router.post('/login', requireGuest, postLogin);

router.get('/signup', requireGuest, getSignup);
router.post('/signup', requireGuest, postSignup);



router.get('/auth/google',
    passport.authenticate('google', { scope: ['profile', 'email'] })
);

router.get('/auth/google/callback',
    passport.authenticate('google', { failureRedirect: '/login' }),
    (req, res) => {
        req.session.user = { id: req.user._id, role: req.user.role };
        res.redirect('/');
    }
);



router.get('/verify-otp', getVerifyOtp);
router.post('/verify-otp', postVerifyOtp);
router.post('/resend-otp', postResendOtp);



router.get('/forgot-password', requireGuest, getForgotPassword);
router.post('/forgot-password', requireGuest, postForgotPassword);


router.get('/reset-password', getResetPassword);
router.post('/reset-password', postResetPassword);



router.get('/profile', requireUser, getProfile);
router.get('/profile/edit', requireUser, getEditProfile);
router.post('/profile/edit', requireUser, postEditProfile);

router.get('/profile/change-password', requireUser, getChangePassword);
router.post('/profile/change-password', requireUser, postChangePassword);



router.get('/profile/address', requireUser, getAddresses);
router.post('/profile/address/add', requireUser, postAddAddress);
router.post('/profile/address/edit/:id', requireUser, postEditAddress);
router.post('/profile/address/delete/:id', requireUser, postDeleteAddress);
router.post('/profile/address/default/:id', requireUser, postDefaultAddress);



router.get('/logout', getLogout);

export default router;