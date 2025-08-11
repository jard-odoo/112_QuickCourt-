// Home.jsx
import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContex";
import { Link } from "react-router-dom";
import { 
  User, 
  Settings, 
  Shield,
  Clock
} from "lucide-react";

export default function Home() {
  const { currentUser } = useAuth();
  const [currentTime, setCurrentTime] = useState(new Date());
  const [greeting, setGreeting] = useState("");

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    const hour = currentTime.getHours();
    if (hour < 12) setGreeting("Good Morning");
    else if (hour < 17) setGreeting("Good Afternoon");
    else setGreeting("Good Evening");

    return () => clearInterval(timer);
  }, [currentTime]);

  

  return (
    <div className="min-h-screen bg-yellow-50 pt-20">
      <div className="max-w-6xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="mb-12">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-3xl font-semibold text-black mb-2">
                {greeting}, {currentUser?.fullName?.split(' ')[0] || 'User'}
              </h1>
              <p className="text-gray-800 text-sm">
                {currentTime.toLocaleDateString('en-US', { 
                  weekday: 'long', 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric' 
                })}
              </p>
            </div>
            
          </div>
        </div>

        {/* Quick Actions */}
       

        <button>
          <Link to="/profile" className="flex items-center gap-2 bg-neutral-800 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors">
            <User className="w-5 h-5" />
            View Profile
          </Link>


        </button>
      </div>
    </div>
  );
}
