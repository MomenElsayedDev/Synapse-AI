import express from "express";
import { generateTasks } from "../controllers/aiController.js";

const router = express.Router();

/*
 POST /api/ai
 body: { goal: "Learn JavaScript" }
*/
router.post("/", generateTasks);

export default router;
