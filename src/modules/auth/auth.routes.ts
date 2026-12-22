import { Router } from "express";
import { AuthController } from "./auth.controller";
import { validatedSchema } from "../middleware/validateSchema";
import { AuthValidation } from "./auth.validation";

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

export const AuthRoutes = router;