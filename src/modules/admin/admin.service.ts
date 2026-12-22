import httpStatus from "http-status";
import { UserRole, UserStatus } from "../../../generated/prisma/enums";
import { prisma } from "../../lib/prisma";
import { AppError } from "../../utils/AppError";
import { IStatusControll } from "./admin.interface";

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


/* status controlled functionality */
const updateUserStatus = async (payload: IStatusControll) => {
  const email = payload.email.trim().toLowerCase();
  const { status } = payload

  const user = await prisma.user.findUnique({
    where: { email },
  });

  if (!user) {
    throw new AppError(httpStatus.NOT_FOUND, "User not found");
  }

  const updatedUser = await prisma.user.update({
    where: { email },
    data: { status },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      status: true,
    },
  });

  return updatedUser;
};

export const UserService = {
  getAllUsers,
  updateUserStatus,
//   updateUserRole,
};