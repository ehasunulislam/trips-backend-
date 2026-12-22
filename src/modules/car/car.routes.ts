import express from "express";
import { CarValidation } from "./car.validation";
import { CarController } from "./car.controller";
import { authMiddleware } from "../middleware/auth.middleware";
import { UserRole } from "../../../generated/prisma/enums";
import { validatedSchema } from "../middleware/validateSchema";

const router = express.Router();

/* Update the driver Profile with (NID, Licence_Num) route */
router.put(
  "/driver-profile",
  authMiddleware.auth(UserRole.DRIVER),
  validatedSchema(CarValidation.driverProfileSchema),
  CarController.upsertDriverProfile
);


/* create a new car route */
router.post(
  "/create-car",
  authMiddleware.auth(UserRole.DRIVER, UserRole.ADMIN),
  validatedSchema(CarValidation.createCarSchema),
  CarController.createCar
);


export const CarRoutes = router;
