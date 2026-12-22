import httpStatus from "http-status";
import { UserRole, UserStatus } from "../../../generated/prisma/enums";
import { prisma } from "../../lib/prisma";
import { AppError } from "../../utils/AppError";

/* get all users functionality */
const getAllUsers = async (query: { role?: UserRole; status?: UserStatus }) => {
  const whereCondition: any = {};

  if (query.role) {
    whereCondition.role = query.role;
  }
  if (query.status) {
    whereCondition.status = query.status;
  }

  const users = await prisma.user.findMany({
    where: whereCondition,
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
    orderBy: {
      createdAt: "desc",
    },
  });

  return users;
};


/* get my profile */
const getMyProfile = async (userId: string) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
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

  if (!user) {
    throw new AppError(httpStatus.NOT_FOUND, "User not found");
  }

  return user;
};


export const UserService = {
  getAllUsers,
  getMyProfile,
//   updateUserStatus,
//   updateUserRole,
};