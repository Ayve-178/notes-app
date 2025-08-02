import express from "express";

import {protect} from "../middleware/auth.middleware";
import { createNote, deleteNote, getNotes, updateNote } from "../controllers/note.controller";

const router: express.Router = express.Router();

router.use(protect);

router.get("/", getNotes);
router.post("/", createNote);
router.put("/:id", updateNote);
router.delete("/:id", deleteNote);

export default router;