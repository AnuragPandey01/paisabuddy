"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import {
  Home,
  Shield,
  GraduationCap,
  Gamepad2,
  IndianRupee,
  User,
  MoreHorizontal,
  X,
} from "lucide-react";

export function BottomNav() {
  const pathname = usePathname();
  const [isMoreOpen, setIsMoreOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  const allNavItems = [
    { href: "/dashboard", label: "Dashboard", icon: Home },
    { href: "/fraud", label: "Fraud", icon: Shield },
    { href: "/learn", label: "Learn", icon: GraduationCap },
    { href: "/expense", label: "Expense", icon: IndianRupee },
    { href: "/simulator", label: "Simulator", icon: Gamepad2 },
    { href: "/profile", label: "Profile", icon: User },
  ];

  // Check if device is mobile
  useEffect(() => {
    const checkIsMobile = () => {
      setIsMobile(window.innerWidth < 768); // md breakpoint
    };

    checkIsMobile();
    window.addEventListener("resize", checkIsMobile);

    return () => window.removeEventListener("resize", checkIsMobile);
  }, []);

  // Main navigation items (first 4 for mobile, all for desktop)
  const mainNavItems = isMobile ? allNavItems.slice(0, 4) : allNavItems;
  // Additional items for "More" menu (only on mobile)
  const moreNavItems = isMobile ? allNavItems.slice(4) : [];

  // Only show navigation on specific pages
  const allowedPaths = [
    "/dashboard",
    "/fraud",
    "/learn",
    "/expense",
    "/simulator",
    "/profile",
  ];
  const shouldShowNav = allowedPaths.some(
    (path) => pathname === path || pathname.startsWith(path + "/")
  );

  // Don't render if not on allowed pages
  if (!shouldShowNav) {
    return null;
  }

  const isActive = (href: string) => {
    return pathname === href || pathname.startsWith(href + "/");
  };

  // Check if any more menu items are active
  const isMoreActive =
    isMobile && moreNavItems.some((item) => isActive(item.href));

  const NavItem = ({
    href,
    label,
    icon: Icon,
    onClick,
  }: {
    href: string;
    label: string;
    icon: any;
    onClick?: () => void;
  }) => {
    const active = isActive(href);
    return (
      <Link
        href={href}
        onClick={onClick}
        className={`flex flex-col items-center justify-center py-2 px-3 rounded-full transition-all duration-200 min-w-0 group ${
          active
            ? "bg-paisabuddy-primary/20 text-paisabuddy-primary shadow-lg border border-paisabuddy-primary/30"
            : "hover:bg-white/20"
        }`}
      >
        <Icon
          className={`w-5 h-5 transition-colors duration-200 ${
            active
              ? "text-paisabuddy-primary"
              : "text-gray-700 group-hover:text-paisabuddy-primary"
          }`}
        />
        <span
          className={`text-xs font-medium truncate transition-colors duration-200 ${
            active
              ? "text-paisabuddy-primary"
              : "text-gray-700 group-hover:text-paisabuddy-primary"
          }`}
        >
          {label}
        </span>
      </Link>
    );
  };

  return (
    <>
      <div className="fixed bottom-4 left-1/2 transform -translate-x-1/2 z-50">
        <nav className="bg-white/20 backdrop-blur-md border border-white/30 rounded-full shadow-2xl px-4 py-2">
          <div className="flex items-center space-x-1">
            {/* Main navigation items */}
            {mainNavItems.map(({ href, label, icon }) => (
              <NavItem key={href} href={href} label={label} icon={icon} />
            ))}

            {/* More button - only show on mobile */}
            {isMobile && moreNavItems.length > 0 && (
              <button
                onClick={() => setIsMoreOpen(!isMoreOpen)}
                className={`flex flex-col items-center justify-center py-2 px-3 rounded-full transition-all duration-200 min-w-0 group ${
                  isMoreOpen || isMoreActive
                    ? "bg-paisabuddy-primary/20 text-paisabuddy-primary shadow-lg border border-paisabuddy-primary/30"
                    : "hover:bg-white/20"
                }`}
              >
                <MoreHorizontal
                  className={`w-5 h-5 transition-colors duration-200 ${
                    isMoreOpen || isMoreActive
                      ? "text-paisabuddy-primary"
                      : "text-gray-700 group-hover:text-paisabuddy-primary"
                  }`}
                />
                <span
                  className={`text-xs font-medium truncate transition-colors duration-200 ${
                    isMoreOpen || isMoreActive
                      ? "text-paisabuddy-primary"
                      : "text-gray-700 group-hover:text-paisabuddy-primary"
                  }`}
                >
                  More
                </span>
              </button>
            )}
          </div>
        </nav>
      </div>

      {/* More menu overlay - only show on mobile */}
      {isMobile && isMoreOpen && (
        <div
          className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40"
          onClick={() => setIsMoreOpen(false)}
        />
      )}

      {/* More menu - only show on mobile */}
      {isMobile && moreNavItems.length > 0 && (
        <div
          className={`fixed bottom-20 left-1/2 transform -translate-x-1/2 z-50 transition-all duration-300 ${
            isMoreOpen
              ? "opacity-100 translate-y-0 scale-100"
              : "opacity-0 translate-y-4 scale-95 pointer-events-none"
          }`}
        >
          <div className="bg-white/20 backdrop-blur-md border border-white/30 rounded-2xl shadow-2xl p-4 min-w-[200px]">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-gray-800">
                More Options
              </h3>
              <button
                onClick={() => setIsMoreOpen(false)}
                className="p-1 rounded-full hover:bg-white/20 transition-colors"
              >
                <X className="w-4 h-4 text-gray-600" />
              </button>
            </div>
            <div className="space-y-2">
              {moreNavItems.map(({ href, label, icon: Icon }) => (
                <Link
                  key={href}
                  href={href}
                  onClick={() => setIsMoreOpen(false)}
                  className={`flex items-center space-x-3 px-3 py-2 rounded-lg transition-all duration-200 ${
                    isActive(href)
                      ? "bg-paisabuddy-primary/20 text-paisabuddy-primary"
                      : "hover:bg-white/20 text-gray-700"
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span className="text-sm font-medium">{label}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
