import React from "react";

import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div>
      <h1>Page Not Found</h1>
      <p>Sorry, we couldn't find the page you're looking for.</p>
      <Link to="/">Go to Home</Link>
    </div>
  );
}
