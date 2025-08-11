// Home.jsx
import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContex";
import { Link } from "react-router-dom";
import { 
  User, 
 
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
        
        

      </div>
    </div>
  );
}
