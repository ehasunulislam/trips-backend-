import { UserStatus } from "../../../generated/prisma/enums";

export interface IStatusControll {
    email: string;
    status: UserStatus
}