import mongoose from "mongoose";

const CourtSchema = new mongoose.Schema(
  {
    venue: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Venue",
      required: [true, "Venue reference is required"],
    },
    name: {
      type: String,
      required: [true, "Court name is required"],
      trim: true,
      minlength: 2,
      maxlength: 50,
    },
    pricePerHour: {
      type: Number,
      required: [true, "Price per hour is required"],
      min: 0,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

// Index for venue queries
CourtSchema.index({ venue: 1 });

// Index for active courts
CourtSchema.index({ isActive: 1 });

// Compound index for venue + active status
CourtSchema.index({ venue: 1, isActive: 1 });

export const Court = mongoose.model("Court", CourtSchema); 