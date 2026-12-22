import { Router } from "express";
import { AuthController } from "./auth.controller";
import { validatedSchema } from "../middleware/validateSchema";
import { AuthValidation } from "./auth.validation";

const router = Router();

/* register */
router.post("/register", validatedSchema(AuthValidation.registerValidationSchema), AuthController.registerUser);

/* login */
router.post(
  "/login",
  validatedSchema(AuthValidation.loginValidationSchema),
  AuthController.loginUser
);

export const AuthRoutes = router;