"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Shield, GraduationCap, Gamepad2, IndianRupee, User } from "lucide-react";

export function BottomNav() {
  const pathname = usePathname();

  // Debug: log the pathname to see what we're getting
  console.log("Current pathname:", pathname);

  const navItems = [
    { href: "/dashboard", label: "Dashboard", icon: Home },
    { href: "/fraud", label: "Fraud", icon: Shield },
    { href: "/learn", label: "Learn", icon: GraduationCap },
    { href: "/expense", label: "Expense", icon: IndianRupee  },
    { href: "/simulator", label: "Simulator", icon: Gamepad2 },
    { href: "/profile", label: "Profile", icon: User },
  ];

  return (
    <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 z-50">
      <nav className="bg-white/20 backdrop-blur-md border border-white/30 rounded-full shadow-2xl px-6 py-3">
        <div className="flex items-center space-x-1">
          {navItems.map(({ href, label, icon: Icon }) => {
            const isActive = (() => {
              // For dashboard, check if we're on root or dashboard
              if (href === "/dashboard") {
                return (
                  pathname === "/dashboard" ||
                  pathname === "/" ||
                  pathname === ""
                );
              }
              // For other routes, check exact match or starts with
              return pathname === href || pathname.startsWith(href + "/");
            })();

            return (
              <Link
                key={href}
                href={href}
                className={`flex flex-col items-center justify-center py-2 px-4 rounded-full transition-all duration-200 min-w-0 group ${
                  isActive
                    ? "bg-paisabuddy-primary/20 text-paisabuddy-primary shadow-lg border border-paisabuddy-primary/30"
                    : "hover:bg-white/20"
                }`}
              >
                <Icon
                  className={`w-5 h-5 transition-colors duration-200 ${
                    isActive
                      ? "text-paisabuddy-primary"
                      : "text-gray-700 group-hover:text-paisabuddy-primary"
                  }`}
                />
                <span
                  className={`text-xs font-medium truncate transition-colors duration-200 ${
                    isActive
                      ? "text-paisabuddy-primary"
                      : "text-gray-700 group-hover:text-paisabuddy-primary"
                  }`}
                >
                  {label}
                </span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
