import mongoose from "mongoose";

const BookingSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User reference is required"],
    },
    court: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Court",
      required: [true, "Court reference is required"],
    },
    date: {
      type: Date,
      required: [true, "Booking date is required"],
    },
    startTime: {
      type: String,
      required: [true, "Start time is required"],
      match: [/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, "Please provide time in HH:MM format"],
    },
    endTime: {
      type: String,
      required: [true, "End time is required"],
      match: [/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, "Please provide time in HH:MM format"],
    },
    priceTotal: {
      type: Number,
      required: [true, "Total price is required"],
      min: 0,
    },
    paymentStatus: {
      type: String,
      enum: ["pending", "paid", "failed"],
      default: "pending",
    },
    status: {
      type: String,
      enum: ["pending_approval", "approved", "rejected", "booked", "cancelled", "completed"],
      default: "pending_approval",
    },
    approvalStatus: {
      type: String,
      enum: ["pending", "approved", "rejected", "queued"],
      default: "pending",
    },
    ownerNotes: {
      type: String,
      trim: true,
      maxlength: 500,
    },
    approvedAt: {
      type: Date,
    },
    approvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    rejectionReason: {
      type: String,
      trim: true,
      maxlength: 500,
    },
  },
  { timestamps: true }
);

// Compound index for court + date + startTime + endTime (as specified in requirements)
BookingSchema.index({ court: 1, date: 1, startTime: 1, endTime: 1 });

// Index for user queries
BookingSchema.index({ user: 1 });

// Index for court queries
BookingSchema.index({ court: 1 });

// Index for date queries
BookingSchema.index({ date: 1 });

// Index for payment status queries
BookingSchema.index({ paymentStatus: 1 });

// Index for booking status queries
BookingSchema.index({ status: 1 });

// Index for approval status queries
BookingSchema.index({ approvalStatus: 1 });

// Compound index for user + date queries
BookingSchema.index({ user: 1, date: 1 });

// Compound index for user + status queries
BookingSchema.index({ user: 1, status: 1 });

// Compound index for approval status + date queries
BookingSchema.index({ approvalStatus: 1, date: 1 });

export const Booking = mongoose.model("Booking", BookingSchema); 