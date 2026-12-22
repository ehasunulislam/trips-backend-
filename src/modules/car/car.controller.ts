import { NextFunction, Request, Response } from "express";
import configur from "../../config/configur";
import { catchAsync } from "../../utils/catchAsync";
import { CarService } from "./car.service";
import { sendResponse } from "../../utils/sendResponse";
import httpStatus from "http-status";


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
  const result = await CarService.createCar(req.user!.email, req.body);

  sendResponse(res, {
    statusCode: 201,
    success: true,
    message: "Car added successfully",
    data: result,
  });
});



export const CarController = {
  upsertDriverProfile,
  createCar,
};