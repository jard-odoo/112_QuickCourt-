import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

// Middleware to check if user has required role(s)
export const requireRole = (allowedRoles) => {
  return asyncHandler(async (req, res, next) => {
    if (!req.user) {
      throw new ApiError(401, "Authentication required");
    }

    if (!allowedRoles.includes(req.user.role)) {
      throw new ApiError(403, `Access denied. Required role: ${allowedRoles.join(" or ")}`);
    }

    next();
  });
};

// Middleware to check if user is owner of venue or admin
export const requireVenueOwnership = asyncHandler(async (req, res, next) => {
  if (!req.user) {
    throw new ApiError(401, "Authentication required");
  }

  const { venueId } = req.params;
  if (!venueId) {
    throw new ApiError(400, "Venue ID is required");
  }

  // Import Venue model here to avoid circular dependency
  const { Venue } = await import("../models/index.js");
  
  const venue = await Venue.findById(venueId);
  if (!venue) {
    throw new ApiError(404, "Venue not found");
  }

  // Allow if user is admin or owner of the venue
  if (req.user.role === "admin" || venue.owner.toString() === req.user._id.toString()) {
    next();
  } else {
    throw new ApiError(403, "Access denied. You can only modify your own venues.");
  }
});

// Middleware to check if user is admin
export const requireAdmin = requireRole(["admin"]);

// Middleware to check if user is owner or admin
export const requireOwnerOrAdmin = requireRole(["owner", "admin", "Facility Owner"]);

// Middleware to check if user is owner
export const requireOwner = requireRole(["owner"]); 