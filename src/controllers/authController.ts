import type { Request, Response } from "express";
import UserModel from "../models/User.ts";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { getJwtSecret } from "../middleware/authMiddleware.ts";

export const signup = async (req: Request, res: Response) => {
    try {
        const { name, email, password, phone } = req.body ?? {};

        if (!name || !email || password === undefined || password === null || phone === undefined || phone === null) {
            return res.status(400).json({
                message: "name, email, password, and phone are required"
            });
        }

        // Check existing user
        const existingUser = await UserModel.findOne({ email });

        if (existingUser) {
            return res.status(409).json({
                message: "User already exists"
            });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(String(password), 10);

        // Create user
        const user = await UserModel.create({
            name,
            email,
            password: hashedPassword,
            phone: Number(phone)
        });

        return res.status(201).json({
            message: "Signup successful",
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                phone: user.phone
            }
        });

    } catch (error) {
        console.error("Signup error:", error);
        return res.status(500).json({
            message: "Internal server error"
        });
    }
};
export const login = async (req: Request, res: Response) => {
    try {
        const { email, password } = req.body ?? {};

        if (!email || password === undefined || password === null) {
            return res.status(400).json({
                message: "email and password are required"
            });
        }

        // Find user
        const user = await UserModel.findOne({ email });

        if (!user) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        // Compare password
        const isPasswordValid = await bcrypt.compare(
            String(password),
            user.password
        );

        if (!isPasswordValid) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        const token = jwt.sign(
            { userId: user._id.toString(), email: user.email },
            getJwtSecret(),
            { expiresIn: "7d" }
        );

        return res.status(200).json({
            message: "Login successful",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                phone: user.phone
            }
        });

    } catch (error) {
        console.error("Login error:", error);
        return res.status(500).json({
            message: "Internal server error"
        });
    }
};

export const getProfile = async (req: Request, res: Response) => {
    try {
        const userId = req.user?.userId;
        if (!userId) {
            return res.status(401).json({ message: "Unauthorized" });
        }

        const user = await UserModel.findById(userId).select("-password");
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        return res.status(200).json({
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                phone: user.phone
            }
        });
    } catch (error) {
        console.error("Get profile error:", error);
        return res.status(500).json({
            message: "Internal server error"
        });
    }
};