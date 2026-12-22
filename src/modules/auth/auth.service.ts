import  httpStatus  from 'http-status';
import bcrypt from "bcryptjs";
import { prisma } from "../../lib/prisma";
import { ILoginUser, IRegisterUser, IVerifiedEmail } from "./auth.interface";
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


export const AuthService = {
  registerUser,
  verificationUser,
  loginUser
};