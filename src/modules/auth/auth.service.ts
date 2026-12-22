import  httpStatus  from 'http-status';
import bcrypt from "bcryptjs";
import { prisma } from "../../lib/prisma";
import { IForgotPassword, ILoginUser, IRegisterUser, IResetPassword, IVerifiedEmail } from "./auth.interface";
import jwt, { Secret, SignOptions } from "jsonwebtoken";
import configur from "../../config/configur";
import { AppError } from '../../utils/AppError';
import { redisClient } from '../../lib/redis';
import { transporter } from '../../lib/nodemailer';
import { UserRole, UserStatus } from '../../../generated/prisma/enums';
import path from "path";
import ejs from "ejs";
import { jwtUtils } from '../../utils/jwtUtils';
import crypto from "crypto";
import { OAuth2Client } from "google-auth-library";


/* Register functionality with and reids sending OTP */
const registerUser = async (payload: IRegisterUser) => {
  const { name, role = "PASSENGER", password, confirmPassword } = payload;
  const email = payload.email.trim().toLowerCase();

  if (password !== confirmPassword) {
    throw new AppError(httpStatus.BAD_REQUEST, "Password and confirm password do not match");
  }


  const existingUser = await prisma.user.findUnique({
    where: { email },
  });

  if (existingUser) {
    throw new AppError(httpStatus.CONFLICT, "Email already exists");
  }

  const hashedPassword = await bcrypt.hash(password, 12);

  const otp = crypto.randomInt(100000, 999999).toString();

  const otpKey = `user-otp:${email}`;
  const userRegisterKey = `user-register-key:${email}`;

  const redisUserData = {
    name,
    email,
    password: hashedPassword,
    role,
  };

  await redisClient.set(otpKey, otp, { EX: 300 });
  await redisClient.set(userRegisterKey, JSON.stringify(redisUserData), { EX: 300 });

  await transporter.sendMail({
    from: configur.email_sender,
    to: email,
    subject: "Verify your email - OTP Code",
    html: `<p>Hi <b>${name}</b>, your verification OTP is <h2>${otp}</h2>. It will expire in 5 minutes.</p>`,
  });

  return {
    email,
    message: "OTP sent to your email. Please verify within 5 minutes.",
  };
};


/* match the OTP and save the data in storage */
const verificationUser = async (payload: IVerifiedEmail) => {
  const otp = payload.otp.trim();
  const email = payload.email.trim().toLowerCase();

  const isUserExist = await prisma.user.findUnique({
    where: { email },
  });

  if (isUserExist?.status === UserStatus.BLOCKED) {
    throw new AppError(httpStatus.FORBIDDEN, "User already blocked");
  }

  if (isUserExist?.emailVerified) {
    throw new AppError(httpStatus.BAD_REQUEST, "User already verified with email");
  }

  // Redis থেকে OTP চেক করা
  const otpKey = `user-otp:${email}`;
  const redisOTP = await redisClient.get(otpKey);

  if (!redisOTP) {
    throw new AppError(httpStatus.NOT_FOUND, "OTP expired or not found");
  }

  if (redisOTP !== otp) {
    throw new AppError(httpStatus.BAD_REQUEST, "OTP not matched");
  }


  const userRegisterKey = `user-register-key:${email}`;
  const registerData = await redisClient.get(userRegisterKey);

  if (!registerData) {
    throw new AppError(httpStatus.NOT_FOUND, "Registration session expired. Please register again.");
  }

  const registerUserPayload: IRegisterUser = JSON.parse(registerData);


  const initialStatus = registerUserPayload.role === "DRIVER" ? UserStatus.PENDING : UserStatus.ACTIVE;

  const createdUser = await prisma.user.create({
    data: {
      name: registerUserPayload.name,
      email: registerUserPayload.email,
      password: registerUserPayload.password,
      role: (registerUserPayload.role as UserRole) || UserRole.PASSENGER,
      status: initialStatus,
      emailVerified: true,
      needPasswordChage: false,
    },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      status: true,
      emailVerified: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  // Delete OTP and registration data from Redis after successful verification
  await redisClient.del(otpKey);
  await redisClient.del(userRegisterKey);

  // Send Welcome Email
  try {
    const templatePath = path.join(process.cwd(), "/src/template/welcome-message.ejs");
    const html = await ejs.renderFile(templatePath, { name: createdUser.name });

    await transporter.sendMail({
      from: configur.email_sender,
      to: email,
      subject: "Welcome to our Car Rental Service!",
      html,
    });
  } catch (error) {
    console.error("Welcome email failed:", error);
  }

  const jwtPayload = {
    id: createdUser.id,
    name: createdUser.name,
    email: createdUser.email,
    role: createdUser.role,
  };

  const accessToken = jwtUtils.createToken(
    jwtPayload,
    configur.jwt_access_secret,
    configur.jwt_access_expires_in as SignOptions
  );

  const refreshToken = jwtUtils.createToken(
    jwtPayload,
    configur.jwt_refresh_secret,
    configur.jwt_refresh_expires_in as SignOptions
  );

  return {
    user: createdUser,
    accessToken,
    refreshToken,
  };
};


/* Login functionality */
const loginUser = async (payload: ILoginUser) => {
  const email = payload.email.trim().toLowerCase();
  const { password } = payload;

  const existingUser = await prisma.user.findUnique({
    where: { email },
  });

  if (!existingUser) {
    throw new AppError(httpStatus.NOT_FOUND, "User does not exist");
  }

  if (existingUser.status === UserStatus.BLOCKED) {
    throw new AppError(httpStatus.FORBIDDEN, "Your account is blocked. Please contact support.");
  }

  if (!existingUser.emailVerified) {
    throw new AppError(httpStatus.BAD_REQUEST, "Email is unverified. Please verify your email.");
  }

  if (!existingUser.password) {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      "This account was registered using Google. Please sign in with Google."
    );
  }

  const isPasswordValid = await bcrypt.compare(password, existingUser.password);

  if (!isPasswordValid) {
    throw new AppError(httpStatus.UNAUTHORIZED, "Invalid password");
  }

  const jwtPayload = {
    id: existingUser.id,
    name: existingUser.name,
    email: existingUser.email,
    role: existingUser.role,
    status: existingUser.status,
  };

  const accessToken = jwtUtils.createToken(
    jwtPayload,
    configur.jwt_access_secret,
    configur.jwt_access_expires_in as SignOptions
  );

  const refreshToken = jwtUtils.createToken(
    jwtPayload,
    configur.jwt_refresh_secret,
    configur.jwt_refresh_expires_in as SignOptions
  );

  return {
    accessToken,
    refreshToken,
    user: {
      id: existingUser.id,
      name: existingUser.name,
      email: existingUser.email,
      role: existingUser.role,
      status: existingUser.status,
      emailVerified: existingUser.emailVerified,
      needPasswordChage: existingUser.needPasswordChage,
    },
  };
};


/* forgot password OTP functionality */
const forgotPassword = async (emailInput: string) => {
  const email = emailInput.trim().toLowerCase();

  const user = await prisma.user.findUnique({
    where: { email },
  });

  if (!user) {
    throw new AppError(httpStatus.NOT_FOUND, "No account found with this email");
  }

  if (user.status === UserStatus.BLOCKED) {
    throw new AppError(httpStatus.FORBIDDEN, "Your account is blocked. Please contact support.");
  }

  if (!user.password) {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      "This account uses Google Sign-In. Password reset is not applicable."
    );
  }

  const otp = crypto.randomInt(100000, 999999).toString();
  const otpKey = `forgot-otp:${email}`;

  await redisClient.set(otpKey, otp, { EX: 300 });

  const templatePath = path.join(process.cwd(), "/src/template/forgot-password-otp.ejs");
  const html = await ejs.renderFile(templatePath, {
    name: user.name,
    otp,
  });

  await transporter.sendMail({
    from: configur.email_sender,
    to: email,
    subject: "Password Reset OTP - DriveEase",
    html,
  });

  return {
    email,
    message: "Password reset OTP sent to your email.",
  };
};


/* match the otp for the reset password functionality */ 
const verifyForgotPasswordOtp = async (payload: IForgotPassword) => {
  const email = payload.email.trim().toLowerCase();
  const otp = payload.otp.trim();

  const otpKey = `forgot-otp:${email}`;
  const redisOtp = await redisClient.get(otpKey);

  if (!redisOtp) {
    throw new AppError(httpStatus.NOT_FOUND, "OTP expired or not found");
  }

  if (redisOtp !== otp) {
    throw new AppError(httpStatus.BAD_REQUEST, "Invalid OTP");
  }

  await redisClient.del(otpKey);
  await redisClient.set(`forgot-verified:${email}`, "true", { EX: 300 });

  return {
    email,
    verified: true,
    message: "OTP verified successfully. You can now reset your password.",
  };
}


/* Reset Password  functionality */
const resetPass = async(payload: IResetPassword) => {
  const email = payload.email.trim().toLowerCase();
  const { newPassword, confirmPassword } = payload;

  if (newPassword !== confirmPassword) {
    throw new AppError(httpStatus.BAD_REQUEST, "Passwords do not match");
  }

  const verifiedKey = `forgot-verified:${email}`;
  const isVerified = await redisClient.get(verifiedKey);

  if (!isVerified) {
    throw new AppError(
      httpStatus.UNAUTHORIZED,
      "OTP verification required or session expired. Please try again."
    );
  }

  const hashedPassword = await bcrypt.hash(newPassword, 12);

  await prisma.user.update({
    where: { email },
    data: {
      password: hashedPassword,
      needPasswordChage: false,
    },
  });

  await redisClient.del(verifiedKey);

  return {
    message: "Password reset successfully. You can now log in with your new password.",
  };
}


/* Google login */
const googleClient = new OAuth2Client(configur.google_client_id);

const googleLogin = async (idToken: string) => {
  // Google ID Token verify
  const ticket = await googleClient.verifyIdToken({
    idToken,
    audience: configur.google_client_id,
  });

  const payload = ticket.getPayload();

  if (!payload || !payload.email) {
    throw new AppError(httpStatus.BAD_REQUEST, "Invalid Google token");
  }

  const email = payload.email.trim().toLowerCase();
  const name = payload.name || email.split("@")[0];


  let user = await prisma.user.findUnique({
    where: { email },
  });


  if (!user) {
    user = await prisma.user.create({
      data: {
        name,
        email,
        password: null, 
        role: UserRole.PASSENGER,
        status: UserStatus.ACTIVE,
        emailVerified: true,
        needPasswordChage: false,
      },
    });
  } else {
    if (user.status === UserStatus.BLOCKED) {
      throw new AppError(httpStatus.FORBIDDEN, "Your account is blocked. Please contact support.");
    }
  }

  const jwtPayload = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  };

  const accessToken = jwtUtils.createToken(
    jwtPayload,
    configur.jwt_access_secret,
    configur.jwt_access_expires_in as SignOptions
  );

  const refreshToken = jwtUtils.createToken(
    jwtPayload,
    configur.jwt_refresh_secret,
    configur.jwt_refresh_expires_in as SignOptions
  );

  return {
    accessToken,
    refreshToken,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      status: user.status,
      emailVerified: user.emailVerified,
    },
  };
};


export const AuthService = {
  registerUser,
  verificationUser,
  loginUser,
  forgotPassword,
  verifyForgotPasswordOtp,
  resetPass,
  googleLogin
};