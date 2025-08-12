"use client";
import {
  Navbar,
  NavBody,
  NavItems,
  MobileNav,
  NavbarLogo,
  NavbarButton,
  MobileNavHeader,
  MobileNavToggle,
  MobileNavMenu,
} from "../Ui/resizable-navbar";
import { useState } from "react";
import { useNavigate } from "react-router-dom"; // <-- import useNavigate

export default function LandingNavbar() {
  const navItems = [
    
    { name: "Documentation", link: "/Documentation" }
  ];

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const navigate = useNavigate(); // <-- get navigate function

  return (
    <div className="fixed top-0 left-0 w-full z-50">
      <Navbar>
        <NavBody>
          <NavbarLogo />
          <NavItems items={navItems} />
          <div className="flex items-center gap-4">
            {/* Added onClick handlers to navigate */}
            <NavbarButton
              variant="secondary"
              onClick={() => navigate("/login")}
            >
              Login
            </NavbarButton>
            <NavbarButton
              variant="primary"
              onClick={() => navigate("/signup")}
            >
              Signup
            </NavbarButton>
          </div>
        </NavBody>

        <MobileNav>
          <MobileNavHeader>
            <NavbarLogo />
            <MobileNavToggle
              isOpen={isMobileMenuOpen}
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            />
          </MobileNavHeader>

          <MobileNavMenu
            isOpen={isMobileMenuOpen}
            onClose={() => setIsMobileMenuOpen(false)}
          >
            {navItems.map((item, idx) => (
              <a
                key={`mobile-link-${idx}`}
                href={item.link}
                onClick={() => setIsMobileMenuOpen(false)}
                className="text-neutral-600 dark:text-neutral-300"
              >
                {item.name}
              </a>
            ))}
            <div className="flex flex-col gap-4 mt-4">
              <NavbarButton
                variant="primary"
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  navigate("/login");
                }}
                className="w-full"
              >
                Login
              </NavbarButton>
              <NavbarButton
                variant="primary"
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  navigate("/signup");
                }}
                className="w-full"
              >
                Sign up
              </NavbarButton>
            </div>
          </MobileNavMenu>
        </MobileNav>
      </Navbar>
    </div>
  );
}
