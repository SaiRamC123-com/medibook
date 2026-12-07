import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

export interface AuthPayload {
    userId: string;
    email: string;
}

declare global {
    namespace Express {
        interface Request {
            user?: AuthPayload;
        }
    }
}

export const getJwtSecret = (): string => {
    return process.env.JWT_SECRET || "dev-secret-change-in-production";
};

export const authenticate = (req: Request, res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({
            success: false,
            message: "Authentication required. Provide a Bearer token."
        });
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
        return res.status(401).json({
            success: false,
            message: "Authentication token is missing."
        });
    }

    try {
        const decoded = jwt.verify(token, getJwtSecret()) as AuthPayload;
        req.user = { userId: decoded.userId, email: decoded.email };
        next();
    } catch {
        return res.status(401).json({
            success: false,
            message: "Invalid or expired token."
        });
    }
};
