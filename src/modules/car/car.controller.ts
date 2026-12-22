import { NextFunction, Request, Response } from "express";
import configur from "../../config/configur";
import { catchAsync } from "../../utils/catchAsync";
import { CarService } from "./car.service";
import { sendResponse } from "../../utils/sendResponse";
import httpStatus from "http-status";
import { AppError } from "../../utils/AppError";
import { uploadImageToCloudinary } from "../../utils/cloudinaryUpload";


/* Update the driver Profile with (NID, Licence_Num) */
const upsertDriverProfile = catchAsync(async (req: Request, res: Response) => {
  const result = await CarService.upsertDriverProfile({
    userEmail: req.user!.email,
    ...req.body,
  });

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Driver profile updated successfully",
    data: result,
  });
});


/* create a new car functionality */
const createCar = catchAsync(async (req: Request, res: Response) => {
  if (!req.file) {
    throw new AppError(httpStatus.BAD_REQUEST, "Car front image is required");
  }

   const imageUrl = await uploadImageToCloudinary(req.file.buffer);

   const carData = {
    ...req.body,
    frontImage: imageUrl,
  };

  const result = await CarService.createCar(req.user!.email, carData);

  sendResponse(res, {
    statusCode: 201,
    success: true,
    message: "Car added successfully",
    data: result,
  });
});


/* get all cars within search-term */
const getAllCars = catchAsync(async (req: Request, res: Response) => {
  const result = await CarService.getAllCars(req.query);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Cars retrieved successfully",
    data: result,
  });
});


/* signle car details */
const getSingleCar = catchAsync(async (req: Request, res: Response) => {
  const result = await CarService.getSingleCar(req.params.id as string);
  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Car details retrieved successfully",
    data: result,
  });
});


/* get the driver's own cars functionality  */
const getMyCars = catchAsync(async (req: Request, res: Response) => {
  const result = await CarService.getMyCars(req.user!.email);
  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "My cars retrieved successfully",
    data: result,
  });
});


/* owner can update the car details fucntioanlity */
const updateCar = catchAsync(async (req: Request, res: Response) => {
  const result = await CarService.updateCar(req.params.id as string, req.user!, req.body);
  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Car updated successfully",
    data: result,
  });
});


/* owner can delete the car details fucntioanlity */
const deleteCar = catchAsync(async (req: Request, res: Response) => {
  await CarService.deleteCar(req.params.id as string, req.user!);
  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Car deleted successfully",
    data: null,
  });
});


export const CarController = {
  upsertDriverProfile,
  createCar,
  getAllCars,
  getSingleCar,
  getMyCars,
  updateCar,
  deleteCar
};