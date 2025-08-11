import mongoose from "mongoose";

const ReviewSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User reference is required"],
    },
    venue: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Venue",
      required: [true, "Venue reference is required"],
    },
    rating: {
      type: Number,
      required: [true, "Rating is required"],
      min: 1,
      max: 5,
    },
    comment: {
      type: String,
      trim: true,
      maxlength: 500,
    },
  },
  { timestamps: true }
);

// Compound index for venue + user (one review per user per venue)
ReviewSchema.index({ venue: 1, user: 1 }, { unique: true });

// Index for venue queries
ReviewSchema.index({ venue: 1 });

// Index for user queries
ReviewSchema.index({ user: 1 });

// Index for rating queries
ReviewSchema.index({ rating: 1 });

// Index for sorting by creation date
ReviewSchema.index({ createdAt: -1 });

export const Review = mongoose.model("Review", ReviewSchema); 