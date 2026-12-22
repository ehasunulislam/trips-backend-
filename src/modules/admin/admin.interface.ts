import { UserRole, UserStatus } from "../../../generated/prisma/enums";

export interface IStatusControll {
    email: string;
    status: UserStatus
}


export interface IUpdateUserRolePayload {
  user_email: string;
  role: UserRole;
}