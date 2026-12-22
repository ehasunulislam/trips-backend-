import httpStatus from "http-status";
import { ICreateCarPayload, IUpdateDriverProfile } from "./car.interface";
import { prisma } from "../../lib/prisma";
import { AppError } from "../../utils/AppError";
import { UserRole, UserStatus } from "../../../generated/prisma/enums";

/* Update the driver Profile with (NID, Licence_Num) */
const upsertDriverProfile = async (payload: IUpdateDriverProfile) => {
  const { userEmail, ...profileData } = payload;
  const email = userEmail.trim().toLowerCase();

  const user = await prisma.user.findUnique({
    where: { email },
  });

  if (!user) {
    throw new AppError(httpStatus.NOT_FOUND, "User not found");
  }

  return await prisma.driverProfile.upsert({
    where: { userId: user.id },
    update: profileData,
    create: {
      ...profileData,
      userId: user.id,
    },
  });
};


/* create a new car functionality */
// const createCar = async (userEmail: string, payload: ICreateCarPayload) => {
//   const email = userEmail.trim().toLowerCase();

//   const user = await prisma.user.findUnique({
//     where: { email },
//     include: { driverProfile: true },
//   });

//   if (!user) {
//     throw new AppError(httpStatus.NOT_FOUND, "User not found");
//   }

//   if (user.role === UserRole.DRIVER) {
//     if (user.status !== UserStatus.ACTIVE) {
//       throw new AppError(
//         httpStatus.FORBIDDEN,
//         "Your driver account is not approved by Admin yet."
//       );
//     }
//     if (!user.driverProfile) {
//       throw new AppError(
//         httpStatus.BAD_REQUEST,
//         "Please complete your driver profile (NID & License) before adding a car."
//       );
//     }
//   }

//   const existingCar = await prisma.car.findUnique({
//     where: { carNumber: payload.carNumber },
//   });

//   if (existingCar) {
//     throw new AppError(httpStatus.CONFLICT, "A car with this registration number already exists");
//   }

//   return await prisma.car.create({
//     data: {
//       ...payload,
//       ownerId: user.id,
//     },
//   });
// };


export const CarService = {
  upsertDriverProfile,
//   createCar,
};