import { Router } from "express";
import { authMiddleware } from "../middleware/auth.middleware";
import { UserRole } from "../../../generated/prisma/enums";
import { UserController } from "./admin.controller";

const router = Router();

/* get all users route */
router.get(
  "/get-all-user",
  authMiddleware.auth(UserRole.ADMIN),
  UserController.getAllUsers
);

export const AdminRoutes = router;