import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { Venue } from "../models/index.js";
import { uploadOnCloudinary } from "../utils/cloudinary.js";
import multer from "multer";
import fs from "fs";

// Multer setup for venue images
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = "uploads/venues/";
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  },
});

const upload = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit for venue images
  },
  fileFilter: (req, file, cb) => {
    // Validate image types
    if (file.mimetype.startsWith('image/') && 
        ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'].includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Only JPG, PNG, and WebP images are allowed'), false);
    }
  }
});

export const uploadVenueImagesMiddleware = upload.array("photos", 10); // Max 10 images

// =================== HOME ROUTE - Get Approved Venues ===================
export const getHomeVenues = asyncHandler(async (req, res) => {
  try {
    // Fetch only approved venues, sorted by newest first
    const venues = await Venue.find({ status: "approved" })
      .populate("owner", "fullName email")
      .sort({ createdAt: -1 })
      .select("name sports_supported price_per_hour location photos rating reviewCount createdAt");

    // Transform data to match frontend requirements
    const transformedVenues = venues.map(venue => ({
      id: venue._id,
      name: venue.name,
      sports_supported: venue.sports_supported,
      price_per_hour: venue.price_per_hour,
      location: venue.location,
      first_photo: venue.photos[0] || null,
      rating: venue.rating,
      reviewCount: venue.reviewCount,
      createdAt: venue.createdAt
    }));

    return res.status(200).json({
      success: true,
      count: transformedVenues.length,
      data: transformedVenues
    });
  } catch (error) {
    console.error("Error fetching home venues:", error);
    throw new ApiError(500, "Failed to fetch venues");
  }
});

// =================== GET VENUES (Public) ===================
export const getVenues = asyncHandler(async (req, res) => {
  const {
    page = 1,
    limit = 10,
    search = "",
    sports = "",
    location = "",
    minPrice = "",
    maxPrice = "",
    status = "approved"
  } = req.query;

  // Build filter object
  const filter = { status: status === "approved" ? "approved" : { $in: ["approved", "pending"] } };
  
  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: "i" } },
      { description: { $regex: search, $options: "i" } }
    ];
  }
  
  if (sports) {
    const sportsArray = sports.split(",").map(s => s.trim());
    filter.sports_supported = { $in: sportsArray };
  }
  
  if (location) filter.location = { $regex: location, $options: "i" };
  
  if (minPrice || maxPrice) {
    filter.price_per_hour = {};
    if (minPrice) filter.price_per_hour.$gte = parseFloat(minPrice);
    if (maxPrice) filter.price_per_hour.$lte = parseFloat(maxPrice);
  }

  // Calculate pagination
  const skip = (parseInt(page) - 1) * parseInt(limit);
  
  // Execute query with population
  const venues = await Venue.find(filter)
    .populate("owner", "fullName email")
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(parseInt(limit));

  // Get total count for pagination
  const total = await Venue.countDocuments(filter);

  // Calculate total pages
  const totalPages = Math.ceil(total / parseInt(limit));

  return res.status(200).json({
    success: true,
    count: venues.length,
    data: venues,
    pagination: {
      currentPage: parseInt(page),
      totalPages,
      total,
      hasNext: parseInt(page) < totalPages,
      hasPrev: parseInt(page) > 1
    }
  });
});

// =================== GET VENUE BY ID (Public) ===================
export const getVenueById = asyncHandler(async (req, res) => {
  const { venueId } = req.params;

  if (!venueId) {
    throw new ApiError(400, "Venue ID is required");
  }

  // Get venue with owner details
  const venue = await Venue.findById(venueId)
    .populate("owner", "fullName email");

  if (!venue) {
    throw new ApiError(404, "Venue not found");
  }

  return res.status(200).json({
    success: true,
    data: venue
  });
});

// =================== CREATE VENUE (Facility Owner Only) ===================
export const createVenue = asyncHandler(async (req, res) => {
  console.log("=== VENUE CREATION DEBUG ===");
  console.log("User:", req.user);
  console.log("User role:", req.user.role);
  console.log("Request body:", req.body);
  console.log("Files:", req.files);
  
  const {
    name,
    description,
    location,
    sports_supported,
    price_per_hour,
    amenities = []
  } = req.body;
  
  console.log("Raw sports_supported:", sports_supported);
  console.log("Raw amenities:", amenities);

  // Handle FormData array fields properly
  let sportsArray = [];
  let amenitiesArray = [];

  // Process sports_supported field
  console.log("Processing sports_supported field:", sports_supported);
  console.log("Type of sports_supported:", typeof sports_supported);
  
  if (sports_supported) {
    if (Array.isArray(sports_supported)) {
      sportsArray = sports_supported;
      console.log("Sports is already an array:", sportsArray);
    } else if (typeof sports_supported === 'string') {
      try {
        // Try to parse as JSON first
        const parsed = JSON.parse(sports_supported);
        sportsArray = Array.isArray(parsed) ? parsed : [parsed];
        console.log("Parsed sports from JSON:", sportsArray);
      } catch (e) {
        // If not JSON, treat as comma-separated or single value
        sportsArray = sports_supported.includes(',') 
          ? sports_supported.split(',').map(s => s.trim()).filter(s => s)
          : [sports_supported.trim()];
        console.log("Parsed sports from string:", sportsArray);
      }
    }
  } else {
    console.log("No sports_supported field found in request body");
  }

  // Process amenities field
  console.log("Processing amenities field:", amenities);
  console.log("Type of amenities:", typeof amenities);
  
  if (amenities) {
    if (Array.isArray(amenities)) {
      amenitiesArray = amenities;
      console.log("Amenities is already an array:", amenitiesArray);
    } else if (typeof amenities === 'string') {
      try {
        const parsed = JSON.parse(amenities);
        amenitiesArray = Array.isArray(parsed) ? parsed : [parsed];
        console.log("Parsed amenities from JSON:", amenitiesArray);
      } catch (e) {
        amenitiesArray = amenities.includes(',') 
          ? amenities.split(',').map(a => a.trim()).filter(a => a)
          : [amenities.trim()];
        console.log("Parsed amenities from string:", amenitiesArray);
      }
    }
  } else {
    console.log("No amenities field found in request body");
  }

  // Filter out empty strings and ensure uniqueness
  sportsArray = [...new Set(sportsArray.filter(sport => sport && sport.trim()))];
  amenitiesArray = [...new Set(amenitiesArray.filter(amenity => amenity && amenity.trim()))];

  console.log("Processed sports_supported:", sportsArray);
  console.log("Processed amenities:", amenitiesArray);
  console.log("Final sports array length:", sportsArray.length);
  console.log("Final amenities array length:", amenitiesArray.length);

  // Check if user has the right role - accept any owner-related role
  console.log("Checking user role:", req.user.role);
  console.log("Allowed roles:", ["owner", "Facility Owner", "admin"]);
  
  if (!["owner", "Facility Owner", "admin"].includes(req.user.role)) {
    console.log("Access denied for role:", req.user.role);
    throw new ApiError(403, "Only owners, facility owners, and admins can create venues");
  }
  
  console.log("Role check passed for:", req.user.role);

  // Validate required fields
  if (!name || !description || !location || !price_per_hour) {
    throw new ApiError(400, "All required fields must be provided");
  }

  // Validate sports_supported is an array with at least one item
  if (!sportsArray || sportsArray.length === 0) {
    console.log("Sports validation failed - array is empty or undefined");
    console.log("sportsArray:", sportsArray);
    console.log("sportsArray type:", typeof sportsArray);
    console.log("sportsArray length:", sportsArray ? sportsArray.length : 'undefined');
    throw new ApiError(400, "At least one sport must be supported");
  }

  // Validate that all sports are from the allowed enum values
  const validSports = [
    "basketball", "tennis", "badminton", "volleyball", "soccer",
    "cricket", "baseball", "football", "rugby", "hockey", "other"
  ];
  
  const invalidSports = sportsArray.filter(sport => !validSports.includes(sport));
  if (invalidSports.length > 0) {
    console.log("Invalid sports detected:", invalidSports);
    throw new ApiError(400, `Invalid sports: ${invalidSports.join(', ')}. Allowed sports: ${validSports.join(', ')}`);
  }

  console.log("Sports validation passed successfully");

  // Validate price_per_hour is a positive number
  if (isNaN(price_per_hour) || parseFloat(price_per_hour) <= 0) {
    throw new ApiError(400, "Price per hour must be a positive number");
  }

  // Handle photo uploads if files are present
  let photoUrls = [];
  if (req.files && req.files.length > 0) {
    try {
      // Upload each photo to Cloudinary
      const uploadPromises = req.files.map(file => uploadOnCloudinary(file.path));
      const uploadResults = await Promise.all(uploadPromises);
      
      // Extract secure URLs
      photoUrls = uploadResults
        .filter(result => result !== null)
        .map(result => result.secure_url);

      if (photoUrls.length === 0) {
        throw new ApiError(400, "Failed to upload photos");
      }
    } catch (uploadError) {
      console.error("Photo upload error:", uploadError);
      throw new ApiError(500, "Failed to upload photos");
    }
  } else {
    // For testing, allow venues without photos temporarily
    photoUrls = ["https://source.unsplash.com/400x300/?stadium,sports"];
    console.log("No photos provided, using placeholder image");
  }

  try {
    // Create venue with enhanced error handling
    const venueData = {
      owner: req.user._id,
      name: name.trim(),
      description: description.trim(),
      location: location.trim(),
      sports_supported: sportsArray,
      price_per_hour: parseFloat(price_per_hour),
      amenities: amenitiesArray,
      photos: photoUrls,
      status: "approved" // Auto-approve all venues for now
    };
    
    console.log("Creating venue with data:", venueData);
    
    // Validate the data one more time before creation
    if (!venueData.sports_supported || venueData.sports_supported.length === 0) {
      throw new ApiError(400, "Sports array is empty after processing");
    }
    
    const venue = await Venue.create(venueData);

    console.log("Venue created successfully:", venue._id);

    // Populate owner details
    const populatedVenue = await Venue.findById(venue._id)
      .populate("owner", "fullName email");

    console.log("Venue creation completed successfully");

    return res.status(201).json({
      success: true,
      data: populatedVenue,
      message: "Venue created successfully"
    });
  } catch (error) {
    // If venue creation fails, try to delete uploaded photos
    if (photoUrls.length > 0) {
      console.log("Venue creation failed, cleaning up uploaded photos");
      // Note: In production, you might want to implement Cloudinary deletion here
    }
    throw error;
  }
});

// =================== UPDATE VENUE ===================
export const updateVenue = asyncHandler(async (req, res) => {
  const { venueId } = req.params;
  const updateData = req.body;

  // Check if venue exists and user owns it
  const venue = await Venue.findById(venueId);
  if (!venue) {
    throw new ApiError(404, "Venue not found");
  }

  if (venue.owner.toString() !== req.user._id.toString() && req.user.role !== "admin") {
    throw new ApiError(403, "You can only update your own venues");
  }

  // Handle photo updates if new files are uploaded
  if (req.files && req.files.length > 0) {
    try {
      const uploadPromises = req.files.map(file => uploadOnCloudinary(file.path));
      const uploadResults = await Promise.all(uploadPromises);
      
      const newPhotoUrls = uploadResults
        .filter(result => result !== null)
        .map(result => result.secure_url);

      if (newPhotoUrls.length > 0) {
        updateData.photos = newPhotoUrls;
      }
    } catch (uploadError) {
      console.error("Photo upload error:", uploadError);
      throw new ApiError(500, "Failed to upload new photos");
    }
  }

  const updatedVenue = await Venue.findByIdAndUpdate(
    venueId,
    updateData,
    { new: true, runValidators: true }
  ).populate("owner", "fullName email");

  return res.status(200).json({
    success: true,
    data: updatedVenue,
    message: "Venue updated successfully"
  });
});

// =================== UPLOAD VENUE IMAGES ===================
export const uploadVenueImages = asyncHandler(async (req, res) => {
  const { venueId } = req.params;

  if (!req.files || req.files.length === 0) {
    throw new ApiError(400, "No images provided");
  }

  try {
    // Upload images to Cloudinary
    const uploadPromises = req.files.map(file => uploadOnCloudinary(file.path));
    const uploadResults = await Promise.all(uploadPromises);
    
    const photoUrls = uploadResults
      .filter(result => result !== null)
      .map(result => result.secure_url);

    if (photoUrls.length === 0) {
      throw new ApiError(400, "Failed to upload any images");
    }

    // Update venue with new photos
    const venue = await Venue.findByIdAndUpdate(
      venueId,
      { $push: { photos: { $each: photoUrls } } },
      { new: true }
    ).populate("owner", "fullName email");

    if (!venue) {
      throw new ApiError(404, "Venue not found");
    }

    return res.status(200).json({
      success: true,
      data: venue,
      message: "Images uploaded successfully"
    });
  } catch (error) {
    console.error("Image upload error:", error);
    throw new ApiError(500, "Failed to upload images");
  }
});

// =================== ADMIN FUNCTIONS ===================
export const approveVenue = asyncHandler(async (req, res) => {
  const { venueId } = req.params;

  const venue = await Venue.findByIdAndUpdate(
    venueId,
    { status: "approved" },
    { new: true }
  ).populate("owner", "fullName email");

  if (!venue) {
    throw new ApiError(404, "Venue not found");
  }

  return res.status(200).json({
    success: true,
    data: venue,
    message: "Venue approved successfully"
  });
});

export const rejectVenue = asyncHandler(async (req, res) => {
  const { venueId } = req.params;

  const venue = await Venue.findByIdAndUpdate(
    venueId,
    { status: "rejected" },
    { new: true }
  ).populate("owner", "fullName email");

  if (!venue) {
    throw new ApiError(404, "Venue not found");
  }

  return res.status(200).json({
    success: true,
    data: venue,
    message: "Venue rejected successfully"
  });
});

export const getPendingVenues = asyncHandler(async (req, res) => {
  const venues = await Venue.find({ status: "pending" })
    .populate("owner", "fullName email")
    .sort({ createdAt: -1 });

  return res.status(200).json({
    success: true,
    count: venues.length,
    data: venues
  });
}); 