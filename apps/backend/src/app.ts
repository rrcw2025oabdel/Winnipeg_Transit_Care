import express from "express";
import cors from "cors";
import { clerkMiddleware } from "@clerk/express";
import { requireAppUser } from "./api/v1/middleware/requireAppUser";
import { requireAdmin } from "./api/v1/middleware/requireAdmin";
import corsOptions from "./config/cors";
import complaintUpdateRoutes from "./api/v1/routes/complaintUpdateRoutes";
import busRouteRoutes from "./api/v1/routes/busRouteRoutes";
import complaintRoutes from "./api/v1/routes/complaintRoutes";

const app = express();

const authorizedParties = (
  process.env.FRONTEND_URL || ""
)
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(cors(corsOptions));
app.use(express.json());

// Clerk authentication middleware
app.use(
  clerkMiddleware({
    authorizedParties,
  })
);

// Retrieve the authenticated application user
app.get("/api/v1/users/me", requireAppUser, (_req, res) => {
  const user = res.locals.appUser;

  res.status(200).json({
    id: user.id,
    clerkId: user.clerkId,
  });
});

// Verify administrator authorization
app.get(
  "/api/v1/admin/check",
  requireAppUser,
  requireAdmin,
  (_req, res) => {
    const user = res.locals.appUser;

    res.status(200).json({
      message: "Administrator access granted",
      userId: user.id,
      role: user.role,
    });
  }
);

// Complaint routes
app.use("/api/v1/complaints", complaintRoutes);

// Complaint update routes
app.use(
  "/api/v1/complaint-updates",
  complaintUpdateRoutes
);

// Bus route routes
app.use("/api/v1/bus-routes", busRouteRoutes);

app.get("/", (_req, res) => {
  res.send("Back-end is running");
});

export default app;