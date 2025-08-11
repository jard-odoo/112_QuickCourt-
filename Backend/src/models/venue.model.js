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
    sportType: {
      type: String,
      required: [true, "Sport type is required"],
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
      ],
    },
    description: {
      type: String,
      required: [true, "Description is required"],
      trim: true,
      minlength: 10,
      maxlength: 1000,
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
    lat: {
      type: Number,
      required: [true, "Latitude is required"],
      min: -90,
      max: 90,
    },
    lng: {
      type: Number,
      required: [true, "Longitude is required"],
      min: -180,
      max: 180,
    },
    pricePerHour: {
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
    operatingHours: {
      monday: { open: String, close: String },
      tuesday: { open: String, close: String },
      wednesday: { open: String, close: String },
      thursday: { open: String, close: String },
      friday: { open: String, close: String },
      saturday: { open: String, close: String },
      sunday: { open: String, close: String }
    },
    imageUrl: {
      type: String,
      default: "",
    },
    isApproved: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

// Compound index for city + sportType queries
VenueSchema.index({ city: 1, sportType: 1 });

// Index for owner queries
VenueSchema.index({ owner: 1 });

// Index for approval status queries
VenueSchema.index({ isApproved: 1 });

// Index for location-based queries
VenueSchema.index({ lat: 1, lng: 1 });

export const Venue = mongoose.model("Venue", VenueSchema); 