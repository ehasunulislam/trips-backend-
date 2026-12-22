import { z } from "zod";

/* register schema */
const registerValidationSchema = z
  .object({
    name: z.string().min(2, "Name must be at least 2 characters"),
    email: z.string().email("Invalid email address"),
    role: z.enum(["PASSENGER", "DRIVER"]).default("PASSENGER"), 
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });


/* verification schema */
const verifyOtpValidationSchema = z.object({
  email: z.string().email("Invalid email address"),
  otp: z.string().length(6, "OTP must be 6 digits"),
});

/* login schema */
const loginValidationSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

/* forgot password schema */
const forgotPasswordSchema = z.object({
  email: z.string().email("Invalid email address"),
});

/* verify forgot password OTP schema */
const verifyForgotOtpSchema = z.object({
  email: z.string().email("Invalid email address"),
  otp: z.string().length(6, "OTP must be 6 digits"),
});

/* reset password schema */
const resetPasswordSchema = z
  .object({
    email: z.string().email("Invalid email address"),
    newPassword: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

/* Google login schema */
const googleLoginSchema = z.object({
  idToken: z.string().min(1, "Google ID token is required"),
});


export const AuthValidation = {
  registerValidationSchema,
  verifyOtpValidationSchema,
  loginValidationSchema,
  forgotPasswordSchema,
  verifyForgotOtpSchema,
  resetPasswordSchema,
  googleLoginSchema
};