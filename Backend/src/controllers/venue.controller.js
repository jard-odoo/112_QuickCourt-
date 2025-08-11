import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { Venue, Court, Review, AdminAction, VenueImage } from "../models/index.js";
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
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'), false);
    }
  }
});

export const uploadVenueImagesMiddleware = upload.array("images", 10); // Max 10 images

// =================== GET VENUES (Public) ===================
export const getVenues = asyncHandler(async (req, res) => {
  const {
    page = 1,
    limit = 10,
    search = "",
    sportType = "",
    city = "",
    state = "",
    minPrice = "",
    maxPrice = "",
    isApproved = true
  } = req.query;

  // Build filter object
  const filter = { isApproved: isApproved === "true" };
  
  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: "i" } },
      { description: { $regex: search, $options: "i" } }
    ];
  }
  
  if (sportType) filter.sportType = sportType;
  if (city) filter.city = { $regex: city, $options: "i" };
  if (state) filter.state = { $regex: state, $options: "i" };
  
  if (minPrice || maxPrice) {
    filter.pricePerHour = {};
    if (minPrice) filter.pricePerHour.$gte = parseFloat(minPrice);
    if (maxPrice) filter.pricePerHour.$lte = parseFloat(maxPrice);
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

  return res.status(200).json(
    new ApiResponse(200, {
      venues,
      pagination: {
        currentPage: parseInt(page),
        totalPages,
        total,
        hasNext: parseInt(page) < totalPages,
        hasPrev: parseInt(page) > 1
      }
    }, "Venues fetched successfully")
  );
});

// =================== GET VENUE BY ID (Public) ===================
export const getVenueById = asyncHandler(async (req, res) => {
  const { venueId } = req.params;

  if (!venueId) {
    throw new ApiError(400, "Venue ID is required");
  }

  // Get venue with owner details
  const venue = await Venue.findById(venueId)
    .populate("owner", "fullName email")
    .populate({
      path: "courts",
      match: { isActive: true },
      select: "name pricePerHour"
    });

  if (!venue) {
    throw new ApiError(404, "Venue not found");
  }

  // Get reviews for the venue
  const reviews = await Review.find({ venue: venueId })
    .populate("user", "fullName")
    .sort({ createdAt: -1 })
    .limit(10);

  // Get venue images
  const images = await VenueImage.find({ venue: venueId })
    .sort({ uploadedAt: -1 });

  // Calculate average rating
  const avgRating = reviews.length > 0 
    ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length 
    : 0;

  const venueData = {
    ...venue.toObject(),
    reviews,
    images,
    avgRating: Math.round(avgRating * 10) / 10,
    reviewCount: reviews.length
  };

  return res.status(200).json(
    new ApiResponse(200, venueData, "Venue details fetched successfully")
  );
});

// =================== CREATE VENUE (Owner) ===================
export const createVenue = asyncHandler(async (req, res) => {
  const {
    name,
    sportType,
    description,
    address,
    city,
    state,
    lat,
    lng,
    pricePerHour,
    imageUrl
  } = req.body;

  // Check if user is owner or admin
  if (!["owner", "admin"].includes(req.user.role)) {
    throw new ApiError(403, "Only owners and admins can create venues");
  }

  // Validate required fields
  if (!name || !sportType || !description || !address || !city || !state || !lat || !lng || !pricePerHour) {
    throw new ApiError(400, "All required fields must be provided");
  }

  // Create venue
  const venue = await Venue.create({
    owner: req.user._id,
    name,
    sportType,
    description,
    address,
    city,
    state,
    lat: parseFloat(lat),
    lng: parseFloat(lng),
    pricePerHour: parseFloat(pricePerHour),
    imageUrl: imageUrl || "",
    isApproved: req.user.role === "admin" // Auto-approve if admin creates
  });

  // Populate owner details
  const populatedVenue = await Venue.findById(venue._id)
    .populate("owner", "fullName email");

  return res.status(201).json(
    new ApiResponse(201, populatedVenue, "Venue created successfully")
  );
});

// =================== UPDATE VENUE (Owner) ===================
export const updateVenue = asyncHandler(async (req, res) => {
  const { venueId } = req.params;
  const updateData = req.body;

  if (!venueId) {
    throw new ApiError(400, "Venue ID is required");
  }

  // Find venue and check ownership
  const venue = await Venue.findById(venueId);
  if (!venue) {
    throw new ApiError(404, "Venue not found");
  }

  // Check if user is owner or admin
  if (venue.owner.toString() !== req.user._id.toString() && req.user.role !== "admin") {
    throw new ApiError(403, "You can only edit your own venues");
  }

  // Remove fields that shouldn't be updated
  delete updateData.owner;
  delete updateData.isApproved;
  delete updateData.createdAt;
  delete updateData.updatedAt;

  // Update venue
  const updatedVenue = await Venue.findByIdAndUpdate(
    venueId,
    updateData,
    { new: true, runValidators: true }
  ).populate("owner", "fullName email");

  return res.status(200).json(
    new ApiResponse(200, updatedVenue, "Venue updated successfully")
  );
});

// =================== UPLOAD VENUE IMAGES (Owner) ===================
export const uploadVenueImages = asyncHandler(async (req, res) => {
  const { venueId } = req.params;

  if (!venueId) {
    throw new ApiError(400, "Venue ID is required");
  }

  if (!req.files || req.files.length === 0) {
    throw new ApiError(400, "No images uploaded");
  }

  // Check venue ownership
  const venue = await Venue.findById(venueId);
  if (!venue) {
    throw new ApiError(404, "Venue not found");
  }

  if (venue.owner.toString() !== req.user._id.toString() && req.user.role !== "admin") {
    throw new ApiError(403, "You can only upload images to your own venues");
  }

  const uploadedImages = [];

  // Upload each image to Cloudinary
  for (const file of req.files) {
    try {
      const result = await uploadOnCloudinary(file.path, { folder: "venues" });
      
      if (result && result.secure_url) {
        // Save image reference to database
        const venueImage = await VenueImage.create({
          venue: venueId,
          imageUrl: result.secure_url
        });
        
        uploadedImages.push(venueImage);
      }

      // Clean up local file
      fs.unlinkSync(file.path);
    } catch (error) {
      console.error("Image upload error:", error);
      // Clean up local file even if upload fails
      if (fs.existsSync(file.path)) {
        fs.unlinkSync(file.path);
      }
    }
  }

  if (uploadedImages.length === 0) {
    throw new ApiError(500, "Failed to upload any images");
  }

  return res.status(200).json(
    new ApiResponse(200, { images: uploadedImages }, `${uploadedImages.length} images uploaded successfully`)
  );
});

// =================== APPROVE VENUE (Admin) ===================
export const approveVenue = asyncHandler(async (req, res) => {
  const { venueId } = req.params;
  const { note } = req.body;

  if (!venueId) {
    throw new ApiError(400, "Venue ID is required");
  }

  // Check if user is admin
  if (req.user.role !== "admin") {
    throw new ApiError(403, "Only admins can approve venues");
  }

  // Find venue
  const venue = await Venue.findById(venueId);
  if (!venue) {
    throw new ApiError(404, "Venue not found");
  }

  if (venue.isApproved) {
    throw new ApiError(400, "Venue is already approved");
  }

  // Update venue status
  venue.isApproved = true;
  await venue.save();

  // Record admin action
  await AdminAction.create({
    admin: req.user._id,
    venue: venueId,
    action: "approve",
    note: note || "Venue approved"
  });

  return res.status(200).json(
    new ApiResponse(200, venue, "Venue approved successfully")
  );
});

// =================== REJECT VENUE (Admin) ===================
export const rejectVenue = asyncHandler(async (req, res) => {
  const { venueId } = req.params;
  const { note } = req.body;

  if (!venueId) {
    throw new ApiError(400, "Venue ID is required");
  }

  if (!note) {
    throw new ApiError(400, "Rejection note is required");
  }

  // Check if user is admin
  if (req.user.role !== "admin") {
    throw new ApiError(403, "Only admins can reject venues");
  }

  // Find venue
  const venue = await Venue.findById(venueId);
  if (!venue) {
    throw new ApiError(404, "Venue not found");
  }

  if (venue.isApproved) {
    throw new ApiError(400, "Cannot reject an already approved venue");
  }

  // Record admin action
  await AdminAction.create({
    admin: req.user._id,
    venue: venueId,
    action: "reject",
    note
  });

  return res.status(200).json(
    new ApiResponse(200, {}, "Venue rejected successfully")
  );
});

// =================== GET PENDING VENUES (Admin) ===================
export const getPendingVenues = asyncHandler(async (req, res) => {
  const {
    page = 1,
    limit = 10
  } = req.query;

  // Check if user is admin
  if (req.user.role !== "admin") {
    throw new ApiError(403, "Only admins can view pending venues");
  }

  // Calculate pagination
  const skip = (parseInt(page) - 1) * parseInt(limit);

  // Get pending venues
  const pendingVenues = await Venue.find({ isApproved: false })
    .populate("owner", "fullName email")
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(parseInt(limit));

  // Get total count
  const total = await Venue.countDocuments({ isApproved: false });

  // Calculate total pages
  const totalPages = Math.ceil(total / parseInt(limit));

  return res.status(200).json(
    new ApiResponse(200, {
      venues: pendingVenues,
      pagination: {
        currentPage: parseInt(page),
        totalPages,
        total,
        hasNext: parseInt(page) < totalPages,
        hasPrev: parseInt(page) > 1
      }
    }, "Pending venues fetched successfully")
  );
}); 