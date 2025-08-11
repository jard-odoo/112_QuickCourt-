import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContex";

export default function ProtectedRoute({ children }) {
  const { currentUser, authLoading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!authLoading && !currentUser) {
      navigate("/login", { replace: true });
    }
  }, [authLoading, currentUser, navigate]);

  // Show loading indicator while auth state is being determined
  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  // If not authenticated, don't render anything (useEffect will handle redirect)
  if (!currentUser) {
    return null;
  }

  // If authenticated, render children
  return children;
}
