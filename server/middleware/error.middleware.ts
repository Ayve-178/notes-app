import { Request, Response, NextFunction } from "express";

export const errorHandler = (
    err: { status?: number; message?: string; stack?: string },
    req: Request,
    res: Response,
    next: NextFunction
) => {
    console.log(err.stack);
    res.status(err.status || 500).json({ message: err.message || "Internal Server Error!" });
};