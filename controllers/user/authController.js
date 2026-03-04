import bcrypt from 'bcrypt';
import User from '../../models/Users.js';
import OTP from '../../models/OTP.js';
import { sendOTP } from '../../services/user/mailer.js';
import {
    signupSchema,
    loginSchema,
    formatZodErrors,
    getPasswordCriteriaErrors,
} from '../../utils/validators.js';



export const getLogin = (req, res) =>
    res.render('user/login', { title: 'Login', error: null, formData: {} });

export const getSignup = (req, res) =>
    res.render('user/signup', {
        title: 'Sign Up',
        error: null,
        fieldErrors: {},
        passwordCriteria: getPasswordCriteriaErrors(''),
        formData: {},
    });

export const getForgotPassword = (req, res) =>
    res.render('user/forgot-password', { title: 'Forgot Password', error: null, message: null });

export const getResetPassword = (req, res) => {
    if (!req.query.email) return res.redirect('/forgot-password');
    res.render('user/reset-password', {
        title: 'Reset Password',
        email: req.query.email,
        error: null,
        passwordCriteria: getPasswordCriteriaErrors(''),
    });
};

export const getVerifyOtp = (req, res) =>
    res.render('user/otp-verification', {
        title: 'Verify OTP',
        email: req.query.email,
        type: req.query.type || 'signup',
        error: null,
        message: null,
    });



export const postSignup = async (req, res) => {
    const formData = req.body;

    const renderSignup = (error, fieldErrors = {}, passwordCriteria = null) =>
        res.render('user/signup', {
            title: 'Sign Up',
            error,
            fieldErrors,
            passwordCriteria: passwordCriteria || getPasswordCriteriaErrors(formData.password || ''),
            formData,
        });

    try {
       
        const data = signupSchema.parse(formData);

      
        const existingEmailUser = await User.findOne({ email: data.email.toLowerCase() });
        if (existingEmailUser) {
            if (!existingEmailUser.isActive) {
                
                await User.findByIdAndDelete(existingEmailUser._id);
                await OTP.deleteMany({ email: data.email.toLowerCase(), type: 'signup' });
            } else {
                return renderSignup(
                    'Please fix the errors below.',
                    { email: 'An account with this email already exists. Try logging in instead.' }
                );
            }
        }

        const usernameExists = await User.findOne({ username: data.username });
        if (usernameExists) {
            if (!usernameExists.isActive) {
               
                await User.findByIdAndDelete(usernameExists._id);
            } else {
                return renderSignup(
                    'Please fix the errors below.',
                    { username: 'This username is already taken. Please choose another.' }
                );
            }
        }

        const passwordHash = await bcrypt.hash(data.password, 12);

        
        const addresses = [];
        const hasAddress = formData.address1 || formData.city || formData.state || formData.country || formData.pincode;
        if (hasAddress) {
            addresses.push({
                type: 'home',
                addressLane1: formData.address1 || '',
                addressLane2: formData.address2 || '',
                city: formData.city || '',
                state: formData.state || '',
                country: formData.country || '',
                pincode: formData.pincode || '',
                isDefault: true,
            });
        }

        const newUser = await User.create({
            firstName: data.firstName,
            lastName: data.lastName,
            username: data.username,
            email: data.email.toLowerCase(),
            passwordHash,
            phone: (data.countryCode || '') + data.phone,
            role: 'user',
            isActive: false,
            addresses,
        });

        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        const otpHash = await bcrypt.hash(otp, 10);

        console.log(`[authController]  OTP Generated for signup: ${newUser.email}`);
        await OTP.create({ email: newUser.email, otp: otpHash, type: 'signup' });

        await sendOTP(newUser.email, otp, 'signup');
        console.log(`[authController]  OTP Email Sent for signup: ${newUser.email}`);


        res.redirect(`/verify-otp?email=${encodeURIComponent(newUser.email)}`);

    } catch (err) {
        if (err.name === 'ZodError') {
            const fieldErrors = formatZodErrors(err);
            return renderSignup(
                'Please fix the errors below.',
                fieldErrors,
                getPasswordCriteriaErrors(formData.password || '')
            );
        }
        console.error(err);
        renderSignup('Something went wrong. Please try again.');
    }
};


export const postLogin = async (req, res) => {
    const renderLogin = (error) =>
        res.render('user/login', {
            title: 'Login',
            error,
            formData: { email: req.body.email || '' },
        });

    try {
        const { email, password } = loginSchema.parse(req.body);
        const user = await User.findOne({ email: email.toLowerCase() });

        if (!user || !user.isActive || user.isBlocked) {
            return renderLogin('Invalid credentials.');
        }

        const valid = await bcrypt.compare(password, user.passwordHash);
        if (!valid) {
            return renderLogin('Invalid credentials.');
        }

        if (user.role === 'admin') {
            req.session.admin = { id: user._id, email: user.email, role: 'admin' };
            delete req.session.user;
            await User.findByIdAndUpdate(user._id, { lastLogin: new Date() });
            return res.redirect('/admin/dashboard');
        } else {
            req.session.user = { id: user._id, email: user.email, role: 'user' };
            delete req.session.admin;
            await User.findByIdAndUpdate(user._id, { lastLogin: new Date() });
            return res.redirect('/');
        }

    } catch {
        renderLogin('Invalid credentials.');
    }
};



export const postVerifyOtp = async (req, res) => {
    const { email, otp, type = 'signup' } = req.body;
    const otpString = Array.isArray(otp) ? otp.join('') : otp;

    const renderOtp = (error, message = null) =>
        res.render('user/otp-verification', {
            title: 'Verify OTP',
            email,
            type,
            error,
            message,
        });

    try {
        const record = await OTP.findOne({ email, type }).sort({ createdAt: -1 });
        if (!record || !(await bcrypt.compare(otpString, record.otp))) {
            return renderOtp('Invalid OTP. Please try again.');
        }

        await OTP.deleteMany({ email, type });

        if (type === 'signup') {
            await User.findOneAndUpdate({ email }, { isActive: true });
            return res.redirect('/login');
        }

        if (type === 'forgot_password') {
            return res.redirect(`/reset-password?email=${encodeURIComponent(email)}`);
        }

    } catch (err) {
        console.error(err);
        renderOtp('Something went wrong. Please try again.');
    }
};



export const postResendOtp = async (req, res) => {
    const { email, type = 'signup' } = req.body;

    const renderOtp = (error, message = null) =>
        res.render('user/otp-verification', {
            title: 'Verify OTP',
            email,
            type,
            error,
            message,
        });

    try {
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        const otpHash = await bcrypt.hash(otp, 10);

        console.log(`[authController]  OTP Generated for resend (${type}): ${email}`);
        await OTP.create({ email, otp: otpHash, type });
        await sendOTP(email, otp, type);
        console.log(`[authController]  OTP Email Sent for resend (${type}): ${email}`);


        renderOtp(null, 'OTP resent successfully.');
    } catch (err) {
        console.error(err);
        renderOtp('Failed to resend OTP. Please try again.');
    }
};



export const postForgotPassword = async (req, res) => {
    const { email } = req.body;

    try {
        const user = await User.findOne({ email: email.toLowerCase() });
        if (user) {
            const otp = Math.floor(100000 + Math.random() * 900000).toString();
            const otpHash = await bcrypt.hash(otp, 10);

            console.log(`[authController]  OTP Generated for forgot_password: ${email.toLowerCase()}`);
            await OTP.create({ email: email.toLowerCase(), otp: otpHash, type: 'forgot_password' });
            await sendOTP(email.toLowerCase(), otp, 'forgot_password');
            console.log(`[authController]  OTP Email Sent for forgot_password: ${email.toLowerCase()}`);

        }
    } catch (err) {
        console.error(err);
    }

    res.render('user/forgot-password', {
        title: 'Forgot Password',
        error: null,
        message: 'If that email is registered, we have sent a reset code.',
    });
};



export const postResetPassword = async (req, res) => {
    const { email, password, confirmPassword } = req.body;

    const renderReset = (error) =>
        res.render('user/reset-password', {
            title: 'Reset Password',
            email,
            error,
            passwordCriteria: getPasswordCriteriaErrors(password || ''),
        });

    if (password !== confirmPassword) {
        return renderReset('Passwords do not match.');
    }

    try {
        signupSchema.pick({ password: true }).parse({ password });

        const hash = await bcrypt.hash(password, 12);
        await User.findOneAndUpdate({ email: email.toLowerCase() }, { passwordHash: hash });

        res.redirect('/login');

    } catch {
        renderReset('Password does not meet security requirements.');
    }
};



export const getLogout = (req, res) => {
    req.session.destroy(() => {
        res.clearCookie('user.sid');
        res.redirect('/');
    });
};