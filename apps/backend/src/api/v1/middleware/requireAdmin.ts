import type { Request, Response, NextFunction } from "express";

export function requireAdmin(
  _req: Request,
  res: Response,
  next: NextFunction
): void {
  const user = res.locals.appUser;

  if (!user) {
    res.status(401).json({
      message: "Authentication required",
    });
    return;
  }

  if (user.role !== "ADMIN") {
    res.status(403).json({
      message: "Administrator access required",
    });
    return;
  }

  next();
}