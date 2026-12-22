import { catchAsync } from "../../utils/catchAsync";
import { NextFunction, Request, Response } from "express";
import { UserService } from "./admin.service";
import { UserRole, UserStatus } from "../../../generated/prisma/enums";
import { sendResponse } from "../../utils/sendResponse";

/* get all users functionality */
const getAllUsers = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
  const { role, status } = req.query;
  const result = await UserService.getAllUsers({
    role: role as UserRole,
    status: status as UserStatus,
  });

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Users retrieved successfully",
    data: result,
  });
});


/* status controlled functionality */
const updateUserStatus = catchAsync(async (req: Request, res: Response) => {
  const { email, status } = req.body;

  const result = await UserService.updateUserStatus({
    email,
    status,
  });

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: `User status updated to ${status}`,
    data: result,
  });
});


/* update user role functionality */ 
const updateUserRole = catchAsync(async (req: Request, res: Response) => {
  const result = await UserService.updateUserRole(req.body);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: `User role updated to ${req.body.role}`,
    data: result,
  });
});

export const UserController = {
  getAllUsers,
  updateUserStatus,
  updateUserRole,
};