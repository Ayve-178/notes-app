import { registerUser, loginUser, getMe}  from "../controllers/auth.controller";
import {protect} from "../middleware/auth.middleware";
import { Router } from "express";

const router: Router = Router();

router.post("/register", registerUser);
router.post("/login", loginUser);
router.get("/me", protect, getMe);

export default router;