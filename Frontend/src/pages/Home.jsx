import React from "react";
import { useTheme } from "../context/ThemeContext";
import ThemeToggle from "../Components/ThemeToggle";
import { useAuth } from "../context/AuthContex";

import AdminHome from "./UserHomePage/AdminHome";
import OwnerHome from "./UserHomePage/OwnerHome";
import UserHome from "./UserHomePage/UserHome";

export default function Home() {
  const { theme } = useTheme();
  const { currentUser, authLoading } = useAuth();

  if (authLoading) return <Spinner />;

  if (!currentUser) {
    return (
      <div
        className={`min-h-screen flex flex-col justify-center items-center ${
          theme === "dark" ? "bg-black text-white" : "bg-white text-black"
        }`}
      >
        <h1 className="text-3xl font-bold mb-4">Welcome to QuickCourt!</h1>
        <p>Please log in to access your dashboard.</p>
      </div>
    );
  }

  let dashboard;
  switch (currentUser.role) {
    case "admin":
      dashboard = <AdminHome />;
      break;
    case "owner":
      dashboard = <OwnerHome />;
      break;
    default:
      dashboard = <UserHome currentUser={currentUser} />;
  }

  return (
    <div
      className={`min-h-screen flex flex-col bg-gradient-to-tr ${
        theme === "dark"
          ? "from-gray-900 via-gray-800 to-gray-900 text-white"
          : "from-blue-100 via-white to-blue-100 text-gray-900"
      }`}
    >
      <header className="flex justify-end p-6 bg-transparent">
        <ThemeToggle />
      </header>
      <main className="flex-grow">{dashboard}</main>
      <footer className="py-6 text-center text-sm text-gray-500 dark:text-gray-400">
        &copy; {new Date().getFullYear()} QuickCourt. All rights reserved.
      </footer>
    </div>
  );
}
