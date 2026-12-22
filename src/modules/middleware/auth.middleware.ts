import { UserRole } from "../../../generated/prisma/enums";
import { catchAsync } from "../../utils/catchAsync";
import { NextFunction, Request, Response } from "express";
import { jwtUtils } from "../../utils/jwtUtils";
import configur from "../../config/configur";
import { JwtPayload } from "jsonwebtoken";
import { prisma } from "../../lib/prisma";

declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        name: string;
        email: string;
        role: UserRole;
      };
    }
  }
}

const auth = (...requiredRoles: UserRole[]) => {
  return catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const token = req.cookies?.aToken
      ? req.cookies.aToken
      : req.headers.authorization?.startsWith("Bearer ")
      ? req.headers.authorization.split(" ")[1]
      : req.headers.authorization;

    if (!token) {
      throw new Error("You are not logged in. Please log in to access this resource");
    }

    const verifiedToken = jwtUtils.verifyToken(token, configur.jwt_access_secret);

    if (!verifiedToken.success) {
      throw new Error(verifiedToken.error || "Invalid token");
    }

    const { id } = verifiedToken.data as JwtPayload;

    // findUnique-এ শুধুমাত্র unique ফিল্ড (id) দিতে হবে
    const user = await prisma.user.findUnique({
      where: { id },
    });

    if (!user) {
      throw new Error("User not found");
    }

    if (user.status === "BLOCKED") {
      throw new Error("You are blocked. Please contact support");
    }

    if (requiredRoles.length && !requiredRoles.includes(user.role)) {
      throw new Error("Forbidden. You are not authorized to access this resource");
    }

    req.user = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    };

    next();
  });
};

export const authMiddleware = {
  auth,
};