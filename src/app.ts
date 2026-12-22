import express, { Application } from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import configur from "./config/configur";
import { AuthRoutes } from "./modules/auth/auth.routes";
import { AdminRoutes } from "./modules/admin/admin.routes";

const app: Application = express();

app.use(
  cors({
    origin: configur.app_url,
    credentials: true,
  }),
);

// Middleware to parse JSON bodies
app.use(express.json());
app.use(cookieParser());
app.use(express.urlencoded({ extended: true }));

// general testing
app.get("/", (req, res) => {
  res.send("Hello, World!");
});


/* register */
app.use("/api/v1/auth", AuthRoutes);

/* admin */
app.use("/api/v1/admin", AdminRoutes);

export default app;
