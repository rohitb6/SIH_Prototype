import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { Link, useLocation } from "wouter";
import { 
  Leaf, 
  Bell, 
  Home, 
  Package, 
  FlaskConical, 
  QrCode, 
  BarChart3,
  Menu,
  X
} from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { apiRequest, queryClient } from "@/lib/queryClient";

export default function Navigation() {
  const { user } = useAuth();
  const [location] = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await apiRequest('POST', '/api/auth/logout', {});
      // Clear auth cache and redirect to landing page
      queryClient.invalidateQueries({ queryKey: ['/api/auth/user'] });
      window.location.href = "/landing";
    } catch (error) {
      console.error('Logout error:', error);
      // Even if logout API fails, clear cache and redirect
      queryClient.invalidateQueries({ queryKey: ['/api/auth/user'] });
      window.location.href = "/landing";
    }
  };

  const navItems = [
    { href: "/", label: "Dashboard", icon: Home },
    { href: "/collection", label: "Collection", icon: Package },
    { href: "/processing", label: "Processing", icon: FlaskConical },
    { href: "/consumer", label: "Consumer Portal", icon: QrCode },
    { href: "/reports", label: "Reports", icon: BarChart3 },
  ];

  return (
    <header className="bg-card border-b border-border sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-4">
            <Link href="/" className="flex items-center space-x-2" data-testid="link-home">
              <Leaf className="text-primary text-2xl" />
              <h1 className="text-xl font-bold text-foreground">AyuTrace</h1>
            </Link>
            <span className="text-sm text-muted-foreground hidden sm:block">
              Botanical Traceability System
            </span>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-6">
            {navItems.map((item) => (
              <Link key={item.href} href={item.href}>
                <button
                  className={cn(
                    "text-sm font-medium transition-colors hover:text-foreground",
                    location === item.href ? "text-primary" : "text-muted-foreground"
                  )}
                  data-testid={`nav-${item.label.toLowerCase().replace(' ', '-')}`}
                >
                  {item.label}
                </button>
              </Link>
            ))}
          </nav>

          {/* User Menu */}
          <div className="flex items-center space-x-4">
            <Button
              variant="ghost"
              size="sm"
              className="p-2 text-muted-foreground hover:text-foreground"
              data-testid="button-notifications"
            >
              <Bell className="w-4 h-4" />
            </Button>

            <div className="hidden sm:flex items-center space-x-2">
              {user?.profileImageUrl ? (
                <img
                  src={user.profileImageUrl}
                  alt="User Avatar"
                  className="w-8 h-8 rounded-full object-cover"
                  data-testid="img-user-avatar"
                />
              ) : (
                <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                  <span className="text-xs font-medium text-primary">
                    {user?.firstName?.[0] || 'U'}
                  </span>
                </div>
              )}
              <div className="hidden lg:block">
                <span className="text-sm font-medium" data-testid="text-user-name">
                  {user?.firstName || 'User'} {user?.lastName || ''}
                </span>
                <p className="text-xs text-muted-foreground capitalize" data-testid="text-user-role">
                  {user?.role?.replace('_', ' ') || 'User'}
                </p>
              </div>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={handleLogout}
              className="hidden sm:inline-flex"
              data-testid="button-logout"
            >
              Sign Out
            </Button>

            {/* Mobile Menu Button */}
            <Button
              variant="ghost"
              size="sm"
              className="md:hidden p-2"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              data-testid="button-mobile-menu"
            >
              {isMobileMenuOpen ? (
                <X className="w-4 h-4" />
              ) : (
                <Menu className="w-4 h-4" />
              )}
            </Button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMobileMenuOpen && (
          <div className="md:hidden border-t border-border py-4" data-testid="nav-mobile-menu">
            <nav className="space-y-2">
              {navItems.map((item) => (
                <Link key={item.href} href={item.href}>
                  <button
                    className={cn(
                      "flex items-center space-x-3 w-full px-3 py-2 text-sm font-medium rounded-md transition-colors",
                      location === item.href
                        ? "bg-primary/10 text-primary"
                        : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                    )}
                    onClick={() => setIsMobileMenuOpen(false)}
                    data-testid={`nav-mobile-${item.label.toLowerCase().replace(' ', '-')}`}
                  >
                    <item.icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </button>
                </Link>
              ))}
              <div className="border-t border-border pt-2 mt-4">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleLogout}
                  className="w-full"
                  data-testid="button-mobile-logout"
                >
                  Sign Out
                </Button>
              </div>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}
