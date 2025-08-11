
import { Link } from "react-router-dom";

export default function UserHome({ currentUser }) {
  return (
    <section className="max-w-3xl mx-auto py-20 space-y-10">
      <h1 className="text-4xl font-extrabold mb-8 text-center">
        Welcome, {currentUser.fullName || "User"}!
      </h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { to: "/venues", label: "Browse Venues", bg: "bg-blue-600" },
          { to: "/mybookings", label: "My Bookings", bg: "bg-green-600" },
          { to: `/user/${currentUser._id}`, label: "My Profile", bg: "bg-gray-800" },
        ].map(({ to, label, bg }) => (
          <Link
            key={to}
            to={to}
            className={`${bg} text-white py-4 rounded-xl font-semibold text-center text-lg shadow-md hover:shadow-xl transition`}
          >
            {label}
          </Link>
        ))}
      </div>
    </section>
  );
}
