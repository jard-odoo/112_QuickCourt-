import mongoose from "mongoose";

const AdminActionSchema = new mongoose.Schema(
  {
    admin: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Admin reference is required"],
    },
    venue: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Venue",
      required: [true, "Venue reference is required"],
    },
    action: {
      type: String,
      enum: ["approve", "reject"],
      required: [true, "Action is required"],
    },
    note: {
      type: String,
      trim: true,
      maxlength: 500,
    },
  },
  { timestamps: true }
);

// Index for admin queries
AdminActionSchema.index({ admin: 1 });

// Index for venue queries
AdminActionSchema.index({ venue: 1 });

// Index for action queries
AdminActionSchema.index({ action: 1 });

// Compound index for admin + action queries
AdminActionSchema.index({ admin: 1, action: 1 });

// Compound index for venue + action queries
AdminActionSchema.index({ venue: 1, action: 1 });

// Index for sorting by creation date
AdminActionSchema.index({ createdAt: -1 });

export const AdminAction = mongoose.model("AdminAction", AdminActionSchema); 