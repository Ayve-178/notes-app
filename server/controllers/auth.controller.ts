import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import db from "../models/db";
import { Request, Response, NextFunction } from "express";

// 👇️ Extend Express Request to include custom `user` property
interface CustomRequest extends Request {
  user?: { id: number };
}

// Generate JWT token
const generateToken = (userId: number) => {
  const jwtSecret = process.env.JWT_SECRET;
  if (!jwtSecret)
    throw new Error("JWT_SECRET is not set in environment variables");

  return jwt.sign({ userId }, jwtSecret, {
    expiresIn: "7d",
  });
};

// Register user
export const registerUser = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { username, email, password } = req.body;

    const [existing]: any[] = await db.query(
      "SELECT * FROM users WHERE email = ?",
      [email]
    );
    if (existing.length) {
      return res.status(400).json({ message: "User already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const [result]: any = await db.query(
      "INSERT INTO users (username, email, password) VALUES (?, ?, ?)",
      [username, email, hashedPassword]
    );

    const token = generateToken(result.insertId);

    res
      .cookie("token", token, {
        httpOnly: true,
        secure: false, // set true in production
        sameSite: "lax",
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
      })
      .status(201)
      .json({
        message: "User created successfully",
        user: { id: result.insertId, username, email },
      });
  } catch (err) {
    next(err);
  }
};

// Login user
export const loginUser = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { email, password } = req.body;

    const [users]: any[] = await db.query(
      "SELECT * FROM users WHERE email = ?",
      [email]
    );
    if (!users.length) {
      return res.status(404).json({ message: "User not found" });
    }

    const user = users[0];
    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const token = generateToken(user.id);

    res
      .cookie("token", token, {
        httpOnly: true,
        secure: false, // set true in production
        sameSite: "lax",
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
      })
      .json({
        id: user.id,
        name: user.username,
        email: user.email,
      });
  } catch (err) {
    next(err);
  }
};

// Get logged-in user info
export const getMe = async (
  req: CustomRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const [users]: any[] = await db.query(
      "SELECT id, username, email FROM users WHERE id = ?",
      [userId]
    );

    const user = users[0];
    res.json(user);
  } catch (err) {
    next(err);
  }
};
