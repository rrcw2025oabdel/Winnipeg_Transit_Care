
import type {
  Request,
  Response,
  NextFunction,
} from "express";

import { getAuth } from "@clerk/express";
import { userService } from "../services/userService";

export async function requireAppUser(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { userId } = getAuth(req);

    if (!userId) {
      res.status(401).json({
        message: "Authentication required",
      });
      return;
    }

    const user = await userService.findOrCreate(userId);

    res.locals.appUser = user;

    next();
  } catch (error) {
    next(error);
  }
}
