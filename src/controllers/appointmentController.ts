import type { Request, Response } from "express";
import mongoose from "mongoose";
import Appointment from "../models/Appointments.ts";

export const STANDARD_SLOTS = [
    "09:00",
    "10:00",
    "11:00",
    "12:00",
    "13:00",
    "14:00",
    "15:00",
    "16:00",
    "17:00"
];

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const TIME_REGEX = /^([01]\d|2[0-3]):([0-5]\d)$/;

function parseDateTime(dateStr: string, timeStr: string): Date | null {
    if (!DATE_REGEX.test(dateStr) || !TIME_REGEX.test(timeStr)) {
        return null;
    }
    const [year, month, day] = dateStr.split("-").map(Number);
    const [hour, minute] = timeStr.split(":").map(Number);
    const dt = new Date(year!, month! - 1, day!, hour!, minute!, 0, 0);
    if (
        dt.getFullYear() !== year ||
        dt.getMonth() !== month! - 1 ||
        dt.getDate() !== day
    ) {
        return null;
    }
    return dt;
}

function isPastDateTime(dateStr: string, timeStr: string): boolean {
    const dt = parseDateTime(dateStr, timeStr);
    if (!dt) return true;
    return dt.getTime() <= Date.now();
}

function isDuplicateKeyError(error: unknown): boolean {
    return (
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        (error as { code?: number }).code === 11000
    );
}

export const getAvailableSlots = async (req: Request, res: Response) => {
    try {
        const dateParam = typeof req.query.date === "string"
            ? req.query.date
            : new Date().toISOString().slice(0, 10);

        if (!DATE_REGEX.test(dateParam) || !parseDateTime(dateParam, "00:00")) {
            return res.status(400).json({
                message: "Invalid date format. Use YYYY-MM-DD."
            });
        }

        const bookedAppointments = await Appointment.find({
            date: dateParam,
            status: { $in: ["Pending", "Confirmed", "Completed"] }
        }).select("timeSlot");

        const bookedSet = new Set(bookedAppointments.map((a) => a.timeSlot));

        const availableSlots = STANDARD_SLOTS.filter(
            (slot) => !bookedSet.has(slot) && !isPastDateTime(dateParam, slot)
        );

        return res.status(200).json({
            date: dateParam,
            availableSlots
        });
    } catch (error) {
        console.error("Get available slots error:", error);
        return res.status(500).json({ message: "Internal server error" });
    }
};

export const createAppointment = async (req: Request, res: Response) => {
    try {
        const userId = req.user?.userId;
        if (!userId) {
            return res.status(401).json({ message: "Unauthorized" });
        }

        const { date, timeSlot, reason } = req.body ?? {};

        if (!date || !timeSlot) {
            return res.status(400).json({
                message: "date (YYYY-MM-DD) and timeSlot (HH:mm) are required"
            });
        }

        if (!parseDateTime(date, timeSlot)) {
            return res.status(400).json({
                message: "Invalid date or timeSlot format. Use YYYY-MM-DD and HH:mm."
            });
        }

        if (!STANDARD_SLOTS.includes(timeSlot)) {
            return res.status(400).json({
                message: `Invalid timeSlot. Allowed slots: ${STANDARD_SLOTS.join(", ")}`
            });
        }

        if (isPastDateTime(date, timeSlot)) {
            return res.status(400).json({
                message: "Cannot book an appointment in the past"
            });
        }

        const appointment = await Appointment.create({
            userId,
            date,
            timeSlot,
            reason,
            status: "Pending"
        });

        return res.status(201).json({
            message: "Appointment booked successfully",
            appointment
        });
    } catch (error) {
        if (isDuplicateKeyError(error)) {
            return res.status(409).json({
                message: "This date and time slot is already booked"
            });
        }
        console.error("Create appointment error:", error);
        return res.status(500).json({ message: "Internal server error" });
    }
};

export const getUserAppointments = async (req: Request, res: Response) => {
    try {
        const userId = req.user?.userId;
        if (!userId) {
            return res.status(401).json({ message: "Unauthorized" });
        }

        const appointments = await Appointment.find({ userId }).sort({ date: 1, timeSlot: 1 });
        return res.status(200).json({ appointments });
    } catch (error) {
        console.error("Get user appointments error:", error);
        return res.status(500).json({ message: "Internal server error" });
    }
};

export const getAppointmentById = async (req: Request, res: Response) => {
    try {
        const userId = req.user?.userId;
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id as string)) {
            return res.status(400).json({ message: "Invalid appointment ID" });
        }

        const appointment = await Appointment.findById(id);
        if (!appointment) {
            return res.status(404).json({ message: "Appointment not found" });
        }

        if (appointment.userId.toString() !== userId) {
            return res.status(403).json({ message: "Access denied" });
        }

        return res.status(200).json({ appointment });
    } catch (error) {
        console.error("Get appointment by ID error:", error);
        return res.status(500).json({ message: "Internal server error" });
    }
};

export const updateAppointment = async (req: Request, res: Response) => {
    try {
        const userId = req.user?.userId;
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id as string)) {
            return res.status(400).json({ message: "Invalid appointment ID" });
        }

        const appointment = await Appointment.findById(id);
        if (!appointment) {
            return res.status(404).json({ message: "Appointment not found" });
        }

        if (appointment.userId.toString() !== userId) {
            return res.status(403).json({ message: "Access denied" });
        }

        if (appointment.status === "Cancelled" || appointment.status === "Completed") {
            return res.status(400).json({
                message: `Cannot update an appointment with status ${appointment.status}`
            });
        }

        const { date, timeSlot, reason } = req.body ?? {};
        const nextDate = date ?? appointment.date;
        const nextTimeSlot = timeSlot ?? appointment.timeSlot;

        if (!parseDateTime(nextDate, nextTimeSlot)) {
            return res.status(400).json({
                message: "Invalid date or timeSlot format. Use YYYY-MM-DD and HH:mm."
            });
        }

        if (!STANDARD_SLOTS.includes(nextTimeSlot)) {
            return res.status(400).json({
                message: `Invalid timeSlot. Allowed slots: ${STANDARD_SLOTS.join(", ")}`
            });
        }

        if (isPastDateTime(nextDate, nextTimeSlot)) {
            return res.status(400).json({
                message: "Cannot reschedule an appointment to the past"
            });
        }

        appointment.date = nextDate;
        appointment.timeSlot = nextTimeSlot;
        if (reason !== undefined) {
            appointment.reason = reason;
        }

        await appointment.save();

        return res.status(200).json({
            message: "Appointment updated successfully",
            appointment
        });
    } catch (error) {
        if (isDuplicateKeyError(error)) {
            return res.status(409).json({
                message: "This date and time slot is already booked"
            });
        }
        console.error("Update appointment error:", error);
        return res.status(500).json({ message: "Internal server error" });
    }
};

export const cancelAppointment = async (req: Request, res: Response) => {
    try {
        const userId = req.user?.userId;
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id as string)) {
            return res.status(400).json({ message: "Invalid appointment ID" });
        }

        const appointment = await Appointment.findById(id);
        if (!appointment) {
            return res.status(404).json({ message: "Appointment not found" });
        }

        if (appointment.userId.toString() !== userId) {
            return res.status(403).json({ message: "Access denied" });
        }

        if (appointment.status === "Cancelled" || appointment.status === "Completed") {
            return res.status(400).json({
                message: `Appointment is already ${appointment.status}`
            });
        }

        appointment.status = "Cancelled";
        await appointment.save();

        return res.status(200).json({
            message: "Appointment cancelled successfully",
            appointment
        });
    } catch (error) {
        console.error("Cancel appointment error:", error);
        return res.status(500).json({ message: "Internal server error" });
    }
};
