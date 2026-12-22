import { catchAsync } from "../../utils/catchAsync";
import { NextFunction, Request, Response } from "express";
import { sendResponse } from "../../utils/sendResponse";
import { UserService } from "./profile.service";


/* get my profile */
const getMyProfile = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
  const result = await UserService.getMyProfile({ userId: req.user!.id });

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Profile retrieved successfully",
    data: result,
  });
});

export const UserController = {
  getMyProfile,
};