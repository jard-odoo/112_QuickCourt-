import React from "react";
import { useParams, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContex";
import { ArrowLeft, Settings, UserCircle2 } from "lucide-react";

// --- Avatar Component (Refined for true black background) ---
function Avatar({ src, alt, name, size = "large" }) {
  const [error, setError] = React.useState(false);
  
  const getInitial = (name) => {
    if (!name) return "U";
    return name.trim().charAt(0).toUpperCase();
  };

  const sizeClasses = {
    small: "w-10 h-10 text-lg",
    medium: "w-16 h-16 text-xl",
    large: "w-24 h-24 text-2xl",
    xlarge: "w-32 h-32 text-4xl md:w-40 md:h-40"
  };

  return src && !error ? (
    <img
      src={src}
      alt={alt}
      className={`${sizeClasses[size]} rounded-full object-cover border-2 border-gray-800 shadow-xl transition-transform hover:scale-105`}
      onError={() => setError(true)}
      draggable="false"
    />
  ) : (
    <div
      className={`${sizeClasses[size]} rounded-full bg-gray-900 flex items-center justify-center text-gray-500 border-2 border-gray-800 shadow-xl font-bold transition-transform hover:scale-105`}
      aria-label={alt}
    >
      {getInitial(name)}
    </div>
  );
}

// --- Profile Page Component (New "True Black" Design) ---
export default function Profile() {
  const { userId } = useParams();
  const { currentUser } = useAuth();
  const [user, setUser] = React.useState(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    const fetchUser = async () => {
      try {
        if (userId === currentUser?._id || !userId) {
          setUser(currentUser);
        } else {
          // TODO: Fetch user data from API if viewing other user's profile
          setUser(null);
        }
      } catch (error) {
        console.error("Error fetching user:", error);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, [userId, currentUser]);

  const renderContent = () => {
    if (loading) {
      return (
        <div className="flex-1 flex items-center justify-center">
          <div className="bg-gray-950 rounded-lg p-10 w-full max-w-2xl border border-gray-800 shadow-2xl">
            <div className="animate-pulse flex flex-col items-center space-y-6">
              <div className="w-32 h-32 bg-gray-900 rounded-full"></div>
              <div className="h-6 bg-gray-900 rounded w-48"></div>
              <div className="h-4 bg-gray-900 rounded w-32"></div>
            </div>
          </div>
        </div>
      );
    }

    if (!user) {
      return (
        <div className="flex-1 flex items-center justify-center text-center">
          <div className="bg-gray-950 rounded-lg p-10 w-full max-w-xl border border-gray-800 shadow-2xl">
            <UserCircle2 className="w-20 h-20 text-gray-700 mx-auto mb-6" />
            <h1 className="text-2xl md:text-3xl font-bold mb-4">User Not Found</h1>
            <p className="text-gray-500 mb-8 max-w-sm mx-auto">
              The user you're looking for doesn't exist.
            </p>
            <Link
              to="/home"
              className="inline-flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors font-semibold"
            >
              <ArrowLeft className="w-5 h-5" />
              Back to Home
            </Link>
          </div>
        </div>
      );
    }

    return (
      <div className="flex-1 flex flex-col items-center justify-center p-6">
        <div className="bg-black rounded-lg p-8 md:p-12 w-full max-w-3xl border border-gray-800 shadow-2xl">
          {/* Main Profile Section */}
          <div className="flex flex-col md:flex-row items-center md:items-start gap-8 border-b border-gray-900 pb-8 mb-8">
            <div className="flex-shrink-0 mb-6 md:mb-0"> 
              <Avatar
                src={user.profilePic}
                alt={user.fullName || "User"}
                name={user.fullName}
                size="xlarge"
              />
            </div>
            
            <div className="flex-1 text-center md:text-left">
              <h2 className="text-3xl md:text-4xl font-extrabold text-white tracking-tight leading-tight mb-1">
                {user.fullName || "User"}
              </h2>
              {user.email && (
                <p className="text-lg text-gray-400 font-medium">{user.email}</p>
              )}
            </div>
          </div>

          {/* Action Buttons */}
          {userId === currentUser?._id && (
            <div className="mt-8 pt-8 border-t border-gray-900">
              <Link
                to="/settings"
                className="inline-flex items-center justify-center w-full md:w-auto gap-2 bg-black text-white px-8 py-3 rounded-lg hover:bg-gray-950 transition-colors font-semibold shadow-md"
              >
                <Settings className="w-5 h-5" />
                Edit Profile Settings
              </Link>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-yellow-50  text-black font-sans antialiased flex flex-col">
      <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 flex flex-col h-full">
        {/* Header */}
        <div className="flex items-center justify-between mt-7 mb-8">
          <div className="flex items-center gap-4">
            <Link
              to="/home"
              className="p-2 rounded-md  bg-neutral-800 text-white hover:bg-gray-900 transition-colors border border-gray-800"
              aria-label="Back to Home"
            >
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-neutral-800">Profile</h1>
              <p className="text-neutral-700 text-sm">
                {userId === currentUser?._id ? "Your personal profile" : "User information"}
              </p>
            </div>
          </div>
        </div>
        
        {renderContent()}
      </div>
    </div>
  );
}