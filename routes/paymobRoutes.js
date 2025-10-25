import express from "express";
import { pay, callback } from "../controllers/paymobController.js";
import { auth, restrictTo } from "../middleware/auth.js";

const router = express.Router();

router.post("/pay", auth , pay);
router.post("/callback", callback);

export default router;
