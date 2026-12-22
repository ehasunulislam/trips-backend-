import express from "express";
import { CarValidation } from "./car.validation";
import { CarController } from "./car.controller";
import { authMiddleware } from "../middleware/auth.middleware";
import { UserRole } from "../../../generated/prisma/enums";
import { validatedSchema } from "../middleware/validateSchema";
import { upload } from "../../utils/cloudinaryUpload";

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
  upload.single("frontImage"),
  validatedSchema(CarValidation.createCarSchema),
  CarController.createCar
);

/* get all cars within search-term route */
router.get("/get-cars", CarController.getAllCars);


/* get the driver's own cars route  */
router.get(
  "/my-cars",
  authMiddleware.auth(UserRole.DRIVER),
  CarController.getMyCars
);


/* owner can update the car details route */
router.patch(
  "/:id",
  authMiddleware.auth(UserRole.DRIVER, UserRole.ADMIN),
  validatedSchema(CarValidation.updateCarSchema),
  CarController.updateCar
);


/* owner can delete the car details route */
router.delete(
  "/:id",
  authMiddleware.auth(UserRole.DRIVER, UserRole.ADMIN),
  CarController.deleteCar
);


/* signle car route */
router.get("/:id", CarController.getSingleCar);

export const CarRoutes = router;
