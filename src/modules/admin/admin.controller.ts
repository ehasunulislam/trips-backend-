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


/* get my profile */
const getMyProfile = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
  const result = await UserService.getMyProfile(req.user!.id);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Profile retrieved successfully",
    data: result,
  });
});

export const UserController = {
  getAllUsers,
  getMyProfile,
//   updateUserStatus,
//   updateUserRole,
};