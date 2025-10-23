import { Router } from "express";
import { register, login, me, forgotPassword, changePassword } from "../controllers/authController";
import { authMiddleware } from "../middleware/authMiddleware";
import { tenantMiddleware } from "../middleware/tenantMiddleware";
import { asyncHandler } from "../utils/asyncHandler";

const authRouter = Router();

authRouter.post("/register", asyncHandler(register));
authRouter.post("/login", asyncHandler(login));
authRouter.post("/forgot-password", asyncHandler(forgotPassword));
authRouter.post("/change-password", authMiddleware, asyncHandler(changePassword));
authRouter.get("/me", authMiddleware, tenantMiddleware, asyncHandler(me));

export { authRouter };

