import mongoose from "mongoose";

const OTPSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: [true, "Email is required"],
      lowercase: true,
      trim: true,
    },
    otp: {
      type: String,
      required: [true, "OTP is required"],
      length: 6,
    },
    expiresAt: {
      type: Date,
      required: [true, "Expiration time is required"],
      default: Date.now,
      expires: 300, // OTP expires in 5 minutes
    },
    isUsed: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

// Index for email queries
OTPSchema.index({ email: 1 });

// Index for expiration cleanup
OTPSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const OTP = mongoose.model("OTP", OTPSchema); 