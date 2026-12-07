import mongoose from "mongoose";

export type AppointmentStatus = "Pending" | "Confirmed" | "Cancelled" | "Completed";

export interface IAppointment extends mongoose.Document {
    userId: mongoose.Types.ObjectId;
    date: string;
    timeSlot: string;
    reason?: string;
    status: AppointmentStatus;
    createdAt: Date;
    updatedAt: Date;
}

const appointmentSchema = new mongoose.Schema<IAppointment>(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        date: {
            type: String,
            required: true
        },
        timeSlot: {
            type: String,
            required: true
        },
        reason: {
            type: String,
            trim: true
        },
        status: {
            type: String,
            enum: ["Pending", "Confirmed", "Cancelled", "Completed"],
            default: "Pending"
        }
    },
    { timestamps: true }
);

// Prevent duplicate active bookings for the same date and timeSlot,
// even under simultaneous requests. Cancelled slots can be re-booked.
appointmentSchema.index(
    { date: 1, timeSlot: 1 },
    {
        unique: true,
        partialFilterExpression: { status: { $in: ["Pending", "Confirmed", "Completed"] } }
    }
);

const Appointment = mongoose.model<IAppointment>("Appointment", appointmentSchema);
export default Appointment;
