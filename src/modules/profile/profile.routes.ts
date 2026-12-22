import { Router } from "express";
import { authMiddleware } from "../middleware/auth.middleware";
import { UserRole } from "../../../generated/prisma/enums";
import { UserController } from "./profile.controller";

const router = Router();

/* get my profile route */
router.get(
  "/me",
  authMiddleware.auth(UserRole.ADMIN, UserRole.DRIVER, UserRole.PASSENGER),
  UserController.getMyProfile
);


export const AdminRoutes = router;