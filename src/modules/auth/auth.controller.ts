import { NextFunction, Request, Response } from "express";
import { AuthService } from "./auth.service";
import { sendResponse } from "../../utils/sendResponse";
import { catchAsync } from "../../utils/catchAsync";
import configur from "../../config/configur";
import { redisClient } from "../../lib/redis";
import httpStatus from "http-status";


/* Register functionality with and reids sending OTP  */
const registerUser = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
  const result = await AuthService.registerUser(req.body);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "OTP sent successfully. Please verify your email.",
    data: result,
  });
});


/* match the OTP and save the data in storage */ 
const verifyEmail = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
  const result = await AuthService.verificationUser(req.body);
  const { accessToken, refreshToken, user } = result;

  res.cookie("aToken", accessToken, {
    httpOnly: true,
    secure: configur.node_env === "production",
    sameSite: "lax",
  });

  res.cookie("rToken", refreshToken, {
    httpOnly: true,
    secure: configur.node_env === "production",
    sameSite: "lax",
  });

  sendResponse(res, {
    statusCode: 201,
    success: true,
    message: "Email verified and user registered successfully",
    data: {
      user,
      accessToken,
      refreshToken,
    },
  });
});


/* login functionality */
const loginUser = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
  const result = await AuthService.loginUser(req.body);
  const { accessToken, refreshToken, user } = result;

  res.cookie("aToken", accessToken, {
    httpOnly: true,
    secure: configur.node_env === "production",
    sameSite: configur.node_env === "production" ? "none" : "lax",
  });

  res.cookie("rToken", refreshToken, {
    httpOnly: true,
    secure: configur.node_env === "production",
    sameSite: configur.node_env === "production" ? "none" : "lax",
  });

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "User logged in successfully",
    data: {
      accessToken,
      refreshToken,
      user,
    },
  });
});


/* forgot password OTP functionality */
const forgotPassword = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
  const result = await AuthService.forgotPassword(req.body.email);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: result.message,
    data: { email: result.email },
  });
});


/* match the otp for the reset password functionality */  
const verifyForgotPasswordOtp = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
  const result = await AuthService.verifyForgotPasswordOtp(req.body);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: result.message,
    data: result,
  });
});


/* Reset Password  functionality */
const resetPassword = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
  const result = await AuthService.resetPass(req.body);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: result.message,
    data: null,
  });
});


/* Google Login Functionality */
const googleLogin = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
  const result = await AuthService.googleLogin(req.body.idToken);
  const { accessToken, refreshToken, user } = result;

  res.cookie("aToken", accessToken, {
    httpOnly: true,
    secure: configur.node_env === "production",
    sameSite: configur.node_env === "production" ? "none" : "lax",
  });

  res.cookie("rToken", refreshToken, {
    httpOnly: true,
    secure: configur.node_env === "production",
    sameSite: "lax",
  });

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Google login successful",
    data: {
      accessToken,
      refreshToken,
      user,
    },
  });
});


/* Logout user functionality */
const logoutUser = catchAsync(async (req: Request, res: Response,  next: NextFunction) => {
  const authHeader = req.headers.authorization;
  const token = authHeader?.startsWith("Bearer ") ? authHeader.split(" ")[1] : authHeader;

  if (token) {
    await redisClient.set(`blacklist:${token}`, "true", { EX: 86400 });
  }

  res.clearCookie("refreshToken", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "none",
  });

  res.clearCookie("accessToken", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "none",
  });

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Logged out successfully",
    data: null,
  });
});


export const AuthController = {
  registerUser,
  verifyEmail,
  loginUser,
  forgotPassword,
  verifyForgotPasswordOtp,
  resetPassword,
  googleLogin,
  logoutUser
};