"use client"
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation"; 
import pb from "@/lib/pb";

interface PrivateRouteProps {
  children: React.ReactNode;
}

const PrivateRoute = ({ children }: PrivateRouteProps) => {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const checkAuth = () => {
      // Check PocketBase auth store instead of localStorage token
      if (pb.authStore.isValid && pb.authStore.model) {
        setIsAuthenticated(true);
        setLoading(false);
      } else {
        // Clear any invalid auth data
        pb.authStore.clear();
        setIsAuthenticated(false);
        setLoading(false);
        router.replace("/login");
      }
    };

    checkAuth();

    // Listen for auth changes
    const unsubscribe = pb.authStore.onChange((auth) => {
      if (!auth.model) {
        setIsAuthenticated(false);
        router.replace("/login");
      } else {
        setIsAuthenticated(true);
        setLoading(false);
      }
    });

    return unsubscribe;
  }, [router]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-paisabuddy-lavender via-white to-paisabuddy-lavender/50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-paisabuddy-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-paisabuddy-muted">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null; // Don't render anything while redirecting
  }

  return <>{children}</>;
};

// Component for redirecting authenticated users away from public pages (like login)
export const PublicRoute = ({ children }: PrivateRouteProps) => {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const checkAuth = () => {
      // Check PocketBase auth store
      if (pb.authStore.isValid && pb.authStore.model) {
        setIsAuthenticated(true);
        setLoading(false);
        // Redirect authenticated users to dashboard
        router.replace("/dashboard");
      } else {
        // Clear any invalid auth data
        pb.authStore.clear();
        setIsAuthenticated(false);
        setLoading(false);
      }
    };

    checkAuth();

    // Listen for auth changes
    const unsubscribe = pb.authStore.onChange((auth) => {
      if (auth.model) {
        setIsAuthenticated(true);
        router.replace("/dashboard");
      } else {
        setIsAuthenticated(false);
        setLoading(false);
      }
    });

    return unsubscribe;
  }, [router]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-paisabuddy-lavender via-white to-paisabuddy-lavender/50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-paisabuddy-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-paisabuddy-muted">Loading...</p>
        </div>
      </div>
    );
  }

  if (isAuthenticated) {
    return null; // Don't render anything while redirecting to dashboard
  }

  return <>{children}</>;
};

export default PrivateRoute;
