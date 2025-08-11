import mongoose from "mongoose";

const VenueSchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Owner is required"],
    },
    name: {
      type: String,
      required: [true, "Venue name is required"],
      trim: true,
      minlength: 2,
      maxlength: 100,
    },
    description: {
      type: String,
      required: [true, "Description is required"],
      trim: true,
      minlength: 10,
      maxlength: 1000,
    },
    location: {
      type: String,
      required: [true, "Location is required"],
      trim: true,
    },
    address: {
      type: String,
      required: [true, "Address is required"],
      trim: true,
    },
    city: {
      type: String,
      required: [true, "City is required"],
      trim: true,
    },
    state: {
      type: String,
      required: [true, "State is required"],
      trim: true,
    },
    sports_supported: [{
      type: String,
      required: [true, "At least one sport must be supported"],
      trim: true,
      enum: [
        "basketball",
        "tennis",
        "badminton",
        "volleyball",
        "soccer",
        "cricket",
        "baseball",
        "football",
        "rugby",
        "hockey",
        "other"
      ]
    }],
    price_per_hour: {
      type: Number,
      required: [true, "Price per hour is required"],
      min: 0,
    },
    amenities: [{
      type: String,
      trim: true,
      enum: [
        "parking",
        "shower",
        "changing_room",
        "equipment_rental",
        "coaching",
        "cafe",
        "wifi",
        "locker_room",
        "first_aid",
        "water_dispenser"
      ]
    }],
    photos: [{
      type: String, // Cloudinary secure URLs
      required: [true, "At least one photo is required"]
    }],
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "approved" // Auto-approve for now, can be changed to "pending" if admin approval is needed
    },
    isApproved: {
      type: Boolean,
      default: true,
      // This field is used for backward compatibility and matches the status field
      get: function() {
        return this.status === "approved";
      }
    },
    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5
    },
    reviewCount: {
      type: Number,
      default: 0
    }
  },
  { timestamps: true }
);

// Compound index for location + sports_supported queries
VenueSchema.index({ location: 1, sports_supported: 1 });

// Index for owner queries
VenueSchema.index({ owner: 1 });

// Index for status queries
VenueSchema.index({ status: 1 });

// Index for rating queries
VenueSchema.index({ rating: -1 });

export const Venue = mongoose.model("Venue", VenueSchema); 