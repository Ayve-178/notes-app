import jwt, {JwtPayload} from "jsonwebtoken";
import { Request, Response, NextFunction } from "express";

interface AuthRequest extends Request {
  user?: { id: number };
}

export const protect = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  const token = req.cookies.token;

  if (!token) {
    return res.status(401).json({ message: "Not authorized, token missing!" });
  }

  try {
    const jwtSecret = process.env.JWT_SECRET;
    if (!jwtSecret) throw new Error("JWT_SECRET not set");

    const decoded = jwt.verify(token, jwtSecret) as JwtPayload;
    if (typeof decoded === "object" && "userId" in decoded) {
      req.user = { id: decoded.userId };
      next();
    } else {
      res.status(401).json({ message: "Not authorized, token malformed!" });
    }
    next();
  } catch (err) {
    return res.status(401).json({ message: "Not authorized, token invalid!" });
  }
};
