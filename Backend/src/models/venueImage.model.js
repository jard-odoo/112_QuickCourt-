import mongoose from "mongoose";

const VenueImageSchema = new mongoose.Schema(
  {
    venue: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Venue",
      required: [true, "Venue reference is required"],
    },
    imageUrl: {
      type: String,
      required: [true, "Image URL is required"],
      trim: true,
    },
    uploadedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

// Index for venue queries
VenueImageSchema.index({ venue: 1 });

// Index for sorting by upload date
VenueImageSchema.index({ uploadedAt: -1 });

export const VenueImage = mongoose.model("VenueImage", VenueImageSchema); 