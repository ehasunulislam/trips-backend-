import httpStatus from "http-status";
import { UserRole, UserStatus } from "../../../generated/prisma/enums";
import { prisma } from "../../lib/prisma";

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



export const UserService = {
  getAllUsers,
//   getMyProfile,
//   updateUserStatus,
//   updateUserRole,
};