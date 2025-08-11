import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { User, Venue, Booking, Court, Review } from "../models/index.js";

// =================== GET DASHBOARD STATS (Admin) ===================
export const getDashboardStats = asyncHandler(async (req, res) => {
  // Check if user is admin
  if (req.user.role !== "admin") {
    throw new ApiError(403, "Only admins can access dashboard stats");
  }

  // Get total counts
  const totalUsers = await User.countDocuments({ role: "user" });
  const totalOwners = await User.countDocuments({ role: "owner" });
  const totalAdmins = await User.countDocuments({ role: "admin" });
  const totalVenues = await Venue.countDocuments();
  const totalApprovedVenues = await Venue.countDocuments({ isApproved: true });
  const totalPendingVenues = await Venue.countDocuments({ isApproved: false });
  const totalCourts = await Court.countDocuments();
  const totalActiveCourts = await Court.countDocuments({ isActive: true });
  const totalBookings = await Booking.countDocuments();
  const totalReviews = await Review.countDocuments();

  // Get recent activity (last 30 days)
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const recentUsers = await User.countDocuments({ createdAt: { $gte: thirtyDaysAgo } });
  const recentVenues = await Venue.countDocuments({ createdAt: { $gte: thirtyDaysAgo } });
  const recentBookings = await Booking.countDocuments({ createdAt: { $gte: thirtyDaysAgo } });
  const recentReviews = await Review.countDocuments({ createdAt: { $gte: thirtyDaysAgo } });

  // Get booking statistics
  const pendingBookings = await Booking.countDocuments({ status: "booked" });
  const completedBookings = await Booking.countDocuments({ status: "completed" });
  const cancelledBookings = await Booking.countDocuments({ status: "cancelled" });
  const pendingPayments = await Booking.countDocuments({ paymentStatus: "pending" });

  // Get revenue data (last 30 days)
  const recentRevenue = await Booking.aggregate([
    {
      $match: {
        createdAt: { $gte: thirtyDaysAgo },
        status: { $in: ["booked", "completed"] },
        paymentStatus: "paid"
      }
    },
    {
      $group: {
        _id: null,
        totalRevenue: { $sum: "$priceTotal" }
      }
    }
  ]);

  const totalRevenue = recentRevenue.length > 0 ? recentRevenue[0].totalRevenue : 0;

  return res.status(200).json(
    new ApiResponse(200, {
      userStats: {
        total: totalUsers + totalOwners + totalAdmins,
        users: totalUsers,
        owners: totalOwners,
        admins: totalAdmins,
        recent: recentUsers
      },
      venueStats: {
        total: totalVenues,
        approved: totalApprovedVenues,
        pending: totalPendingVenues,
        recent: recentVenues
      },
      courtStats: {
        total: totalCourts,
        active: totalActiveCourts
      },
      bookingStats: {
        total: totalBookings,
        pending: pendingBookings,
        completed: completedBookings,
        cancelled: cancelledBookings,
        pendingPayments,
        recent: recentBookings
      },
      reviewStats: {
        total: totalReviews,
        recent: recentReviews
      },
      revenueStats: {
        recent: totalRevenue,
        period: "30 days"
      }
    }, "Dashboard stats fetched successfully")
  );
});

// =================== GET USER LIST (Admin) ===================
export const getUserList = asyncHandler(async (req, res) => {
  // Check if user is admin
  if (req.user.role !== "admin") {
    throw new ApiError(403, "Only admins can view user list");
  }

  const { page = 1, limit = 20, role = "", search = "", isVerified = "" } = req.query;

  // Build filter
  const filter = {};
  if (role) {
    filter.role = role;
  }
  if (search) {
    filter.$or = [
      { fullName: { $regex: search, $options: "i" } },
      { email: { $regex: search, $options: "i" } }
    ];
  }
  if (isVerified !== "") {
    filter.isVerified = isVerified === "true";
  }

  // Calculate pagination
  const skip = (parseInt(page) - 1) * parseInt(limit);

  // Get users
  const users = await User.find(filter)
    .select("-password -refreshToken")
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(parseInt(limit));

  // Get total count
  const total = await User.countDocuments(filter);

  // Calculate total pages
  const totalPages = Math.ceil(total / parseInt(limit));

  return res.status(200).json(
    new ApiResponse(200, {
      users,
      pagination: {
        currentPage: parseInt(page),
        totalPages,
        total,
        hasNext: parseInt(page) < totalPages,
        hasPrev: parseInt(page) > 1
      }
    }, "User list fetched successfully")
  );
});

// =================== GET OWNER LIST (Admin) ===================
export const getOwnerList = asyncHandler(async (req, res) => {
  // Check if user is admin
  if (req.user.role !== "admin") {
    throw new ApiError(403, "Only admins can view owner list");
  }

  const { page = 1, limit = 20, search = "", isVerified = "" } = req.query;

  // Build filter for owners only
  const filter = { role: "owner" };
  if (search) {
    filter.$or = [
      { fullName: { $regex: search, $options: "i" } },
      { email: { $regex: search, $options: "i" } }
    ];
  }
  if (isVerified !== "") {
    filter.isVerified = isVerified === "true";
  }

  // Calculate pagination
  const skip = (parseInt(page) - 1) * parseInt(limit);

  // Get owners with venue count
  const owners = await User.find(filter)
    .select("-password -refreshToken")
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(parseInt(limit));

  // Get venue count for each owner
  const ownersWithVenueCount = await Promise.all(
    owners.map(async (owner) => {
      const venueCount = await Venue.countDocuments({ owner: owner._id });
      const approvedVenueCount = await Venue.countDocuments({ 
        owner: owner._id, 
        isApproved: true 
      });
      const pendingVenueCount = await Venue.countDocuments({ 
        owner: owner._id, 
        isApproved: false 
      });

      return {
        ...owner.toObject(),
        venueStats: {
          total: venueCount,
          approved: approvedVenueCount,
          pending: pendingVenueCount
        }
      };
    })
  );

  // Get total count
  const total = await User.countDocuments(filter);

  // Calculate total pages
  const totalPages = Math.ceil(total / parseInt(limit));

  return res.status(200).json(
    new ApiResponse(200, {
      owners: ownersWithVenueCount,
      pagination: {
        currentPage: parseInt(page),
        totalPages,
        total,
        hasNext: parseInt(page) < totalPages,
        hasPrev: parseInt(page) > 1
      }
    }, "Owner list fetched successfully")
  );
});

// =================== GET REPORTS (Admin) ===================
export const getReports = asyncHandler(async (req, res) => {
  // Check if user is admin
  if (req.user.role !== "admin") {
    throw new ApiError(403, "Only admins can view reports");
  }

  const { page = 1, limit = 20, type = "", status = "" } = req.query;

  // Build filter for different report types
  let filter = {};
  let reports = [];

  switch (type) {
    case "reviews":
      // Get flagged or low-rated reviews
      filter = { rating: { $lte: 2 } };
      if (status === "flagged") {
        // You can add a flagged field to reviews if needed
        filter.flagged = true;
      }
      reports = await Review.find(filter)
        .populate("user", "fullName email")
        .populate("venue", "name")
        .sort({ createdAt: -1 });
      break;

    case "bookings":
      // Get cancelled or disputed bookings
      filter = { status: { $in: ["cancelled"] } };
      if (status === "disputed") {
        // You can add a disputed field to bookings if needed
        filter.disputed = true;
      }
      reports = await Booking.find(filter)
        .populate("user", "fullName email")
        .populate("court", "name")
        .populate({
          path: "court",
          populate: { path: "venue", select: "name" }
        })
        .sort({ createdAt: -1 });
      break;

    case "venues":
      // Get rejected venues or venues with issues
      filter = { isApproved: false };
      reports = await Venue.find(filter)
        .populate("owner", "fullName email")
        .sort({ createdAt: -1 });
      break;

    default:
      // Get all types of reports
      const [reviewReports, bookingReports, venueReports] = await Promise.all([
        Review.find({ rating: { $lte: 2 } }).populate("user", "fullName").populate("venue", "name"),
        Booking.find({ status: "cancelled" }).populate("user", "fullName").populate("court", "name"),
        Venue.find({ isApproved: false }).populate("owner", "fullName")
      ]);

      reports = [
        ...reviewReports.map(r => ({ ...r.toObject(), type: "review" })),
        ...bookingReports.map(b => ({ ...b.toObject(), type: "booking" })),
        ...venueReports.map(v => ({ ...v.toObject(), type: "venue" }))
      ].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  // Apply pagination
  const total = reports.length;
  const startIndex = (parseInt(page) - 1) * parseInt(limit);
  const endIndex = startIndex + parseInt(limit);
  const paginatedReports = reports.slice(startIndex, endIndex);

  // Calculate total pages
  const totalPages = Math.ceil(total / parseInt(limit));

  return res.status(200).json(
    new ApiResponse(200, {
      reports: paginatedReports,
      pagination: {
        currentPage: parseInt(page),
        totalPages,
        total,
        hasNext: parseInt(page) < totalPages,
        hasPrev: parseInt(page) > 1
      }
    }, "Reports fetched successfully")
  );
});

// =================== GET MOST ACTIVE SPORTS (Admin) ===================
export const getMostActiveSports = asyncHandler(async (req, res) => {
  // Check if user is admin
  if (req.user.role !== "admin") {
    throw new ApiError(403, "Only admins can view sports analytics");
  }

  const { period = "30" } = req.query; // days

  // Calculate date range
  const endDate = new Date();
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - parseInt(period));

  // Get sport type statistics
  const sportStats = await Venue.aggregate([
    {
      $match: {
        createdAt: { $gte: startDate, $lte: endDate },
        isApproved: true
      }
    },
    {
      $group: {
        _id: "$sportType",
        venueCount: { $sum: 1 },
        totalBookings: { $sum: 1 } // This will be updated with actual booking data
      }
    },
    {
      $sort: { venueCount: -1 }
    }
  ]);

  // Get booking data for each sport type
  const sportTypes = sportStats.map(sport => sport._id);
  const bookingStats = await Booking.aggregate([
    {
      $lookup: {
        from: "courts",
        localField: "court",
        foreignField: "_id",
        as: "courtData"
      }
    },
    {
      $unwind: "$courtData"
    },
    {
      $lookup: {
        from: "venues",
        localField: "courtData.venue",
        foreignField: "_id",
        as: "venueData"
      }
    },
    {
      $unwind: "$venueData"
    },
    {
      $match: {
        createdAt: { $gte: startDate, $lte: endDate },
        "venueData.sportType": { $in: sportTypes }
      }
    },
    {
      $group: {
        _id: "$venueData.sportType",
        totalBookings: { $sum: 1 },
        totalRevenue: { $sum: "$priceTotal" },
        avgRating: { $avg: 5 } // Placeholder - you can link this to reviews
      }
    }
  ]);

  // Merge venue and booking stats
  const combinedStats = sportStats.map(sport => {
    const bookingData = bookingStats.find(b => b._id === sport._id) || {
      totalBookings: 0,
      totalRevenue: 0,
      avgRating: 0
    };

    return {
      sportType: sport._id,
      venueCount: sport.venueCount,
      totalBookings: bookingData.totalBookings,
      totalRevenue: Math.round(bookingData.totalRevenue * 100) / 100,
      avgRating: Math.round(bookingData.avgRating * 10) / 10
    };
  });

  // Get top performing sports
  const topSports = combinedStats.slice(0, 5);

  // Get growth data (compare with previous period)
  const previousStartDate = new Date(startDate);
  previousStartDate.setDate(previousStartDate.getDate() - parseInt(period));

  const previousPeriodStats = await Venue.aggregate([
    {
      $match: {
        createdAt: { $gte: previousStartDate, $lt: startDate },
        isApproved: true
      }
    },
    {
      $group: {
        _id: "$sportType",
        previousVenueCount: { $sum: 1 }
      }
    }
  ]);

  // Calculate growth percentages
  const statsWithGrowth = combinedStats.map(sport => {
    const previous = previousPeriodStats.find(p => p._id === sport.sportType);
    const previousCount = previous ? previous.previousVenueCount : 0;
    const growth = previousCount > 0 
      ? ((sport.venueCount - previousCount) / previousCount) * 100 
      : 0;

    return {
      ...sport,
      growth: Math.round(growth * 100) / 100
    };
  });

  return res.status(200).json(
    new ApiResponse(200, {
      period: `${period} days`,
      topSports,
      allSports: statsWithGrowth,
      summary: {
        totalSports: combinedStats.length,
        mostPopular: topSports[0]?.sportType || "N/A",
        fastestGrowing: statsWithGrowth.reduce((max, sport) => 
          sport.growth > max.growth ? sport : max
        )?.sportType || "N/A"
      }
    }, "Sports analytics fetched successfully")
  );
}); 