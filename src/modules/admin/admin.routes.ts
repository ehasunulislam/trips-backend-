import { Router } from "express";
import { authMiddleware } from "../middleware/auth.middleware";
import { UserRole } from "../../../generated/prisma/enums";
import { UserController } from "./admin.controller";
import { validatedSchema } from "../middleware/validateSchema";
import { UserValidation } from "./admin.validation";

const router = Router();

/* get all users route */
router.get(
  "/get-all-user",
  authMiddleware.auth(UserRole.ADMIN),
  UserController.getAllUsers
);


/* status controlled route */
router.patch(
  "/status",
  authMiddleware.auth(UserRole.ADMIN),
  validatedSchema(UserValidation.updateStatusSchema),
  UserController.updateUserStatus
);


/* update user role route */
router.patch(
  "/update-role",
  authMiddleware.auth(UserRole.ADMIN),
  validatedSchema(UserValidation.updateRoleSchema),
  UserController.updateUserRole
);


export const AdminRoutes = router;