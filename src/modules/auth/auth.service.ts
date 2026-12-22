import bcrypt from "bcryptjs";
import { prisma } from "../../lib/prisma";
import { ILoginUser, IRegisterUser } from "./auth.interface";
import jwt, { Secret, SignOptions } from "jsonwebtoken";
import configur from "../../config/configur";

/* Register functionality */
const registerUser = async (payload: IRegisterUser) => {
  const { name, email, role, emailVerified, password, confirmPassword } = payload;

  // Check password match
  if (password !== confirmPassword) {
    throw new Error("Password and confirm password do not match");
  }

  // Check existing user
  const existingUser = await prisma.user.findUnique({
    where: {
      email,
    },
  });

  if (existingUser) {
    throw new Error("Email already exists");
  }

  // Hash password
  const hashedPassword = await bcrypt.hash(password, 12);

  if(emailVerified === false) {
    throw new Error("email is unverified. Contact the authority")
  }

  // Create user
  const user = await prisma.user.create({
    data: {
      name,
      email,
      password: hashedPassword,
      emailVerified: false,
      needPasswordChage: true,
    },
    select: {
      id: true,
      name: true,
      email: true,
      emailVerified: true,
      needPasswordChage: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  return user;
};



/* Login functionality */
const loginUser = async (payload: ILoginUser) => {
  const { email, password } = payload;

  // Check if user exists
  const existingUser = await prisma.user.findUnique({
    where: {
      email,
    },
  });

  if (!existingUser) {
    throw new Error("User does not exist");
  }

  // Check if email is verified
  if (!existingUser.emailVerified) {
    throw new Error("Email is unverified. Contact the authority");
  }

  // Compare password
  if (!existingUser.password) {
    throw new Error("Password is not set for this user");
  }

  const isPasswordValid = await bcrypt.compare(password, existingUser.password);

  if (!isPasswordValid) {
    throw new Error("Invalid password");
  }

  // Generate JWT Access Token
  const jwtPayload = {
    id: existingUser.id,
    email: existingUser.email,
  };

  const accessToken = jwt.sign(
    jwtPayload,
    configur.jwt_access_secret as Secret,
    { expiresIn: configur.jwt_access_expires_in } as SignOptions
  );

  // 5. Return token and safe user data (excluding password)
  return {
    accessToken,
    user: {
      id: existingUser.id,
      name: existingUser.name,
      email: existingUser.email,
      emailVerified: existingUser.emailVerified,
      needPasswordChage: existingUser.needPasswordChage,
    },
  };
};




export const AuthService = {
  registerUser,
  loginUser
};