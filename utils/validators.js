import { z } from 'zod';

export const passwordSchema = z.string()
    .min(8, "Password must be at least 8 characters.")
    .regex(/[a-zA-Z]/, "Password must contain at least one letter.")
    .regex(/[0-9]/, "Password must contain at least one number.")
    .regex(/[^a-zA-Z0-9]/, "Password must contain at least one special character.");

export const signupSchema = z.object({
    firstName: z.string().trim().min(2, "First name must be at least 2 characters."),
    lastName: z.string().trim().min(2, "Last name must be at least 2 characters."),
    username: z.string().trim().min(3, "Username must be at least 3 characters."),
    email: z.string().trim().email("Please enter a valid email address."),
    phone: z.string().trim().regex(/^\d{7,15}$/, "Please enter a valid phone number (7–15 digits)."),
    password: passwordSchema,
    confirmPassword: z.string(),
    gender: z.enum(['male', 'female', 'other'], { errorMap: () => ({ message: "Please select a valid gender." }) }),
    countryCode: z.string().optional(),
    genderOther: z.string().optional(),
    address1: z.string().optional(),
    address2: z.string().optional(),
    city: z.string().optional(),
    state: z.string().optional(),
    country: z.string().optional(),
    pincode: z.string().optional(),
}).refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
});

export const loginSchema = z.object({
    email: z.string().trim().email("Please enter a valid email address."),
    password: z.string().min(1, "Password is required.")
});

export const formatZodErrors = (error) => {
    const fieldErrors = {};
    if (error && error.errors) {
        error.errors.forEach(err => {
            if (err.path && err.path.length > 0) {
                if (!fieldErrors[err.path[0]]) {
                    fieldErrors[err.path[0]] = err.message;
                }
            }
        });
    }
    return fieldErrors;
};

export const getPasswordCriteriaErrors = (password) => {
    return [
        { label: 'At least 8 characters', passed: password.length >= 8 },
        { label: 'At least one letter', passed: /[a-zA-Z]/.test(password) },
        { label: 'At least one number', passed: /[0-9]/.test(password) },
        { label: 'At least one special character', passed: /[^a-zA-Z0-9]/.test(password) },
    ];
};