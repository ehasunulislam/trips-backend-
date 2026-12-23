import { Router } from "express";
import { AuthController } from "./auth.controller";
import { validatedSchema } from "../middleware/validateSchema";
import { AuthValidation } from "./auth.validation";
import { authMiddleware } from "../middleware/auth.middleware";
import { UserRole } from "../../../generated/prisma/enums";

const router = Router();

/* Register routes with and reids sending OTP */
router.post("/register", 
  validatedSchema(AuthValidation.registerValidationSchema), 
  AuthController.registerUser
);


/* match the OTP and save the data in storage */
router.post(
  "/verify-email",
  validatedSchema(AuthValidation.verifyOtpValidationSchema),
  AuthController.verifyEmail
);

/* login */
router.post(
  "/login",
  validatedSchema(AuthValidation.loginValidationSchema),
  AuthController.loginUser
);

/* forgot password */
router.post(
  "/forgot-password",
  validatedSchema(AuthValidation.forgotPasswordSchema),
  AuthController.forgotPassword
);

/* verify otp for reset password */
router.post(
  "/verify-forgot-otp",
  validatedSchema(AuthValidation.verifyForgotOtpSchema),
  AuthController.verifyForgotPasswordOtp
);

/* reset password */
router.post(
  "/reset-password",
  validatedSchema(AuthValidation.resetPasswordSchema),
  AuthController.resetPassword
);

/* Google Login */
router.post(
  "/google-login",
  validatedSchema(AuthValidation.googleLoginSchema),
  AuthController.googleLogin
);

/* logout */
router.post(
  "/logout",
  authMiddleware.auth(UserRole.ADMIN, UserRole.DRIVER, UserRole.PASSENGER),
  AuthController.logoutUser
);

export const AuthRoutes = router;