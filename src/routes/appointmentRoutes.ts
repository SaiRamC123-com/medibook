import { Router } from "express";
import { authenticate } from "../middleware/authMiddleware.ts";
import {
    getAvailableSlots,
    createAppointment,
    getUserAppointments,
    getAppointmentById,
    updateAppointment,
    cancelAppointment
} from "../controllers/appointmentController.ts";

const router = Router();

router.use(authenticate);

// Declare /available-slots before /:id so Express doesn't treat it as an ID
router.get("/available-slots", getAvailableSlots);
router.get("/", getUserAppointments);
router.post("/", createAppointment);
router.get("/:id", getAppointmentById);
router.put("/:id", updateAppointment);
router.patch("/:id/cancel", cancelAppointment);

export default router;
