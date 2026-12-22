import httpStatus from "http-status";
import { ICarFilterQuery, ICreateCarPayload, IUpdateCarPayload, IUpdateDriverProfile } from "./car.interface";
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
const createCar = async (userEmail: string, payload: ICreateCarPayload) => {
  const email = userEmail.trim().toLowerCase();

  const user = await prisma.user.findUnique({
    where: { email },
    include: { driverProfile: true },
  });

  if (!user) {
    throw new AppError(httpStatus.NOT_FOUND, "User not found");
  }

  if (user.role === UserRole.DRIVER) {
    if (user.status !== UserStatus.ACTIVE) {
      throw new AppError(
        httpStatus.FORBIDDEN,
        "Your driver account is not approved by Admin yet."
      );
    }
    if (!user.driverProfile) {
      throw new AppError(
        httpStatus.BAD_REQUEST,
        "Please complete your driver profile (NID & License) before adding a car."
      );
    }
  }

  const existingCar = await prisma.car.findUnique({
    where: { carNumber: payload.carNumber },
  });

  if (existingCar) {
    throw new AppError(httpStatus.CONFLICT, "A car with this registration number already exists");
  }

  return await prisma.car.create({
    data: {
      ...payload,
      ownerId: user.id,
    },
  });
};


/* get all cars within search-term */
const getAllCars = async (query: ICarFilterQuery) => {
  const {
    searchTerm,
    brand,
    location,
    color,
    minPrice,
    maxPrice,
    status,
    sortBy = "createdAt",
    sortOrder = "desc",
    page = "1",
    limit = "10",
  } = query;

  const pageNum = Math.max(1, Number(page));
  const limitNum = Math.max(1, Number(limit));
  const skip = (pageNum - 1) * limitNum;

  const andConditions: any[] = [];

  if (searchTerm) {
    andConditions.push({
      OR: [
        { name: { contains: searchTerm, mode: "insensitive" } },
        { brand: { contains: searchTerm, mode: "insensitive" } },
        { model: { contains: searchTerm, mode: "insensitive" } },
        { location: { contains: searchTerm, mode: "insensitive" } },
      ],
    });
  }

  if (brand) andConditions.push({ brand: { equals: brand, mode: "insensitive" } });
  if (location) andConditions.push({ location: { contains: location, mode: "insensitive" } });
  if (color) andConditions.push({ color: { equals: color, mode: "insensitive" } });
  if (status) andConditions.push({ status });

  if (minPrice || maxPrice) {
    const priceCondition: any = {};
    if (minPrice) priceCondition.gte = Number(minPrice);
    if (maxPrice) priceCondition.lte = Number(maxPrice);
    andConditions.push({ pricePerDay: priceCondition });
  }

  const whereCondition = andConditions.length > 0 ? { AND: andConditions } : {};

  const validSortFields = ["pricePerDay", "createdAt", "name", "seats"];
  const sortField = validSortFields.includes(sortBy) ? sortBy : "createdAt";

  const [cars, total] = await Promise.all([
    prisma.car.findMany({
      where: whereCondition,
      skip,
      take: limitNum,
      orderBy: { [sortField]: sortOrder === "asc" ? "asc" : "desc" },
      include: {
        owner: {
          select: {
            id: true,
            name: true,
            email: true,
            driverProfile: {
              select: {
                gender: true,
                experienceYears: true,
              },
            },
          },
        },
      },
    }),
    prisma.car.count({ where: whereCondition }),
  ]);

  return {
    meta: {
      page: pageNum,
      limit: limitNum,
      total,
      totalPages: Math.ceil(total / limitNum),
    },
    data: cars,
  };
};


/* signle car details */
const getSingleCar = async (carId: string) => {
  const car = await prisma.car.findUnique({
    where: { id: carId },
    include: {
      owner: {
        select: {
          id: true,
          name: true,
          email: true,
          driverProfile: {
            select: {
              gender: true,
              experienceYears: true,
            },
          },
        },
      },
    },
  });

  if (!car) {
    throw new AppError(httpStatus.NOT_FOUND, "Car not found");
  }

  return car;
};


/* get the driver's own cars functionality  */
const getMyCars = async (userEmail: string) => {
  const email = userEmail.trim().toLowerCase();

  return await prisma.car.findMany({
    where: {
      owner: {
        email,
      },
    },
    orderBy: { createdAt: "desc" },
  });
};


/* owner can update the car details fucntioanlity */
const updateCar = async ( carId: string, user: { email: string; role: UserRole }, payload: IUpdateCarPayload) => {
  const car = await prisma.car.findUnique({
    where: { id: carId },
    include: {
      owner: {
        select: { email: true },
      },
    },
  });

  if (!car) {
    throw new AppError(httpStatus.NOT_FOUND, "Car not found");
  }

  if (user.role !== UserRole.ADMIN && car.owner.email.toLowerCase() !== user.email.trim().toLowerCase()) {
    throw new AppError(httpStatus.FORBIDDEN, "You are not authorized to update this car");
  }

  return await prisma.car.update({
    where: { id: carId },
    data: payload,
  });
};


/* owner can delete the car details fucntioanlity */
const deleteCar = async (carId: string, user: { email: string; role: UserRole }) => {
  const car = await prisma.car.findUnique({
    where: { id: carId },
    include: {
      owner: {
        select: { email: true },
      },
    },
  });

  if (!car) {
    throw new AppError(httpStatus.NOT_FOUND, "Car not found");
  }

  if (
    user.role !== UserRole.ADMIN &&
    car.owner.email.toLowerCase() !== user.email.trim().toLowerCase()
  ) {
    throw new AppError(httpStatus.FORBIDDEN, "You are not authorized to delete this car");
  }

  await prisma.car.delete({ where: { id: carId } });
  return null;
};


export const CarService = {
  upsertDriverProfile,
  createCar,
  getAllCars,
  getSingleCar,
  getMyCars,
  updateCar,
  deleteCar
};