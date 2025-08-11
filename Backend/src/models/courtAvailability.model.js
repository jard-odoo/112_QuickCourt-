import mongoose from "mongoose";

const CourtAvailabilitySchema = new mongoose.Schema(
  {
    court: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Court",
      required: [true, "Court reference is required"],
    },
    date: {
      type: Date,
      required: [true, "Date is required"],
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
    isBlocked: {
      type: Boolean,
      default: false,
    },
    note: {
      type: String,
      trim: true,
      maxlength: 200,
    },
  },
  { timestamps: true }
);

// Compound index for court + date + startTime + endTime (as specified in requirements)
CourtAvailabilitySchema.index({ court: 1, date: 1, startTime: 1, endTime: 1 });

// Index for date queries
CourtAvailabilitySchema.index({ date: 1 });

// Index for blocked status queries
CourtAvailabilitySchema.index({ isBlocked: 1 });

// Compound index for court + date queries
CourtAvailabilitySchema.index({ court: 1, date: 1 });

export const CourtAvailability = mongoose.model("CourtAvailability", CourtAvailabilitySchema); 