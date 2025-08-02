import db from "../models/db";
import { Request, Response, NextFunction } from "express";

// Extend Request to include user
interface AuthRequest extends Request {
    user?: { id: number };
}

export const getNotes = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const [notes] = await db.query("SELECT * FROM notes WHERE user_id = ?", [req.user?.id]);
        res.json(notes);
    } catch(err) {
        next(err);
    }
};

export const createNote = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const { title, content, tags, category } = req.body;
        const [result]: any = await db.query(
            "INSERT INTO notes (title, content, tags, category, user_id) VALUES (?,?,?,?,?)",
            [title, content, tags || null, category || null, req.user?.id]
        );
        res.status(201).json({ id: result.insertId, title, content });
    } catch (err) {
        next(err);
    }
}

export const updateNote = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const {title, content, tags, category} = req.body;
        const {id} = req.params;

        await db.query("UPDATE notes SET title = ?, content = ?, tags = ?, category = ? WHERE id = ? AND user_id = ?", [title, content, id, tags, category, req.user?.id]);
        
        res.json({message: "Note updated successfully"});
    } catch(err) {
        next(err);  
    }
};

export const deleteNote = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const {id} = req.params;
        await db.query("DELETE FROM notes WHERE id = ? AND user_id = ?", [id, req.user?.id]);
        res.json({message: "Note deleted successfully"});
    } catch(err) {
        next(err);
    }
}