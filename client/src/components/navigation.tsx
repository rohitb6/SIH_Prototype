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
  X,
  Check,
  AlertCircle,
  CheckCircle,
  Info,
  Clock,
  HelpCircle,
  Wifi,
  WifiOff,
  RefreshCw,
  Upload,
  Download,
  Cloud,
  CloudOff
} from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { cn } from "@/lib/utils";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { useOfflineSync } from "@/hooks/useOfflineSync";
import type { Notification } from "@shared/schema";

export default function Navigation() {
  const { user } = useAuth();
  const [location] = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [isSyncDropdownOpen, setIsSyncDropdownOpen] = useState(false);
  const notificationRef = useRef<HTMLDivElement>(null);
  const syncDropdownRef = useRef<HTMLDivElement>(null);

  // Offline sync functionality
  const {
    isOnline,
    syncStatus,
    syncProgress,
    pendingCount,
    lastSyncTime,
    hasError,
    errorMessage,
    manualSync,
    isSyncing,
    canSync,
    hasPendingData
  } = useOfflineSync({
    autoSync: true,
    enableNotifications: true
  });

  // Fetch notifications
  const { data: notifications = [], refetch: refetchNotifications } = useQuery({
    queryKey: ['/api/notifications'],
    enabled: !!user,
    refetchInterval: 30000, // Refetch every 30 seconds
  });

  // Fetch unread notification count
  const { data: unreadCount = { count: 0 }, refetch: refetchCount } = useQuery({
    queryKey: ['/api/notifications/count'],
    enabled: !!user,
    refetchInterval: 15000, // Refetch every 15 seconds
  });

  // Mark notification as read mutation
  const markAsReadMutation = useMutation({
    mutationFn: (notificationId: string) => 
      apiRequest('POST', `/api/notifications/${notificationId}/read`, {}),
    onSuccess: () => {
      refetchNotifications();
      refetchCount();
    },
  });

  // Mark all notifications as read mutation
  const markAllAsReadMutation = useMutation({
    mutationFn: () => 
      apiRequest('POST', '/api/notifications/read-all', {}),
    onSuccess: () => {
      refetchNotifications();
      refetchCount();
    },
  });

  // Close dropdowns when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (notificationRef.current && !notificationRef.current.contains(event.target as Node)) {
        setIsNotificationOpen(false);
      }
      if (syncDropdownRef.current && !syncDropdownRef.current.contains(event.target as Node)) {
        setIsSyncDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = async () => {
    try {
      await apiRequest('POST', '/api/auth/logout', {});
      // Clear auth cache and redirect to home page
      queryClient.invalidateQueries({ queryKey: ['/api/auth/user'] });
      window.location.href = "/";
    } catch (error) {
      console.error('Logout error:', error);
      // Even if logout API fails, clear cache and redirect
      queryClient.invalidateQueries({ queryKey: ['/api/auth/user'] });
      window.location.href = "/";
    }
  };

  const navItems = [
    { href: "/", label: "Dashboard", icon: Home },
    { href: "/collection", label: "Collection", icon: Package },
    { href: "/processing", label: "Processing", icon: FlaskConical },
    { href: "/consumer", label: "Consumer Portal", icon: QrCode },
    { href: "/reports", label: "Reports", icon: BarChart3 },
    { href: "/how-to", label: "How-To Guide", icon: HelpCircle },
  ];

  // Helper function to get notification icon based on type
  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'collection':
        return <Package className="w-4 h-4 text-green-500" />;
      case 'processing':
        return <FlaskConical className="w-4 h-4 text-blue-500" />;
      case 'testing':
        return <CheckCircle className="w-4 h-4 text-yellow-500" />;
      case 'manufacturing':
        return <AlertCircle className="w-4 h-4 text-purple-500" />;
      case 'qr_scan':
        return <QrCode className="w-4 h-4 text-orange-500" />;
      case 'blockchain':
        return <Check className="w-4 h-4 text-teal-500" />;
      default:
        return <Info className="w-4 h-4 text-gray-500" />;
    }
  };

  // Helper function to format notification timestamp
  const formatNotificationTime = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    return date.toLocaleDateString();
  };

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
            {/* Sync Status and Controls */}
            <TooltipProvider>
              <div className="relative" ref={syncDropdownRef}>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="sm"
                      className={cn(
                        "p-2 relative transition-colors",
                        isOnline 
                          ? "text-green-600 hover:text-green-700 dark:text-green-400 dark:hover:text-green-300" 
                          : "text-orange-500 hover:text-orange-600 dark:text-orange-400"
                      )}
                      onClick={() => setIsSyncDropdownOpen(!isSyncDropdownOpen)}
                      data-testid="button-sync-status"
                    >
                      {isOnline ? (
                        isSyncing ? (
                          <RefreshCw className="w-4 h-4 animate-spin" />
                        ) : (
                          <Cloud className="w-4 h-4" />
                        )
                      ) : (
                        <CloudOff className="w-4 h-4" />
                      )}
                      {hasPendingData && (
                        <Badge 
                          variant={isOnline ? "secondary" : "destructive"}
                          className="absolute -top-1 -right-1 h-5 w-5 text-xs p-0 flex items-center justify-center"
                          data-testid="badge-pending-count"
                        >
                          {pendingCount > 99 ? '99+' : pendingCount}
                        </Badge>
                      )}
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>{isOnline ? 'Online' : 'Offline'}</p>
                    {hasPendingData && <p>{pendingCount} pending items</p>}
                  </TooltipContent>
                </Tooltip>

                {/* Sync Status Dropdown */}
                {isSyncDropdownOpen && (
                  <Card className="absolute right-0 mt-2 w-80 shadow-lg border z-50">
                    <CardContent className="p-4">
                      {/* Status Header */}
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center space-x-2">
                          {isOnline ? (
                            <Wifi className="w-4 h-4 text-green-500" />
                          ) : (
                            <WifiOff className="w-4 h-4 text-orange-500" />
                          )}
                          <span className="font-semibold text-sm">
                            {isOnline ? 'Online' : 'Working Offline'}
                          </span>
                        </div>
                        {isOnline && canSync && hasPendingData && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={manualSync}
                            disabled={isSyncing}
                            className="h-6 px-2 text-xs"
                            data-testid="button-manual-sync"
                          >
                            {isSyncing ? (
                              <RefreshCw className="w-3 h-3 animate-spin mr-1" />
                            ) : (
                              <Upload className="w-3 h-3 mr-1" />
                            )}
                            Sync Now
                          </Button>
                        )}
                      </div>

                      {/* Sync Progress */}
                      {isSyncing && (
                        <div className="mb-3">
                          <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
                            <span>Syncing data...</span>
                            <span>{syncProgress.completed}/{syncProgress.total}</span>
                          </div>
                          <Progress 
                            value={syncProgress.total > 0 ? (syncProgress.completed / syncProgress.total) * 100 : 0} 
                            className="h-2"
                            data-testid="progress-sync"
                          />
                          {syncProgress.current && (
                            <p className="text-xs text-muted-foreground mt-1 truncate">
                              {syncProgress.current}
                            </p>
                          )}
                        </div>
                      )}

                      {/* Pending Items Count */}
                      <div className="space-y-2">
                        {hasPendingData ? (
                          <>
                            <div className="flex items-center justify-between text-sm">
                              <span className="text-muted-foreground">Pending Items:</span>
                              <span className="font-medium" data-testid="text-pending-count">
                                {pendingCount}
                              </span>
                            </div>
                            {!isOnline && (
                              <p className="text-xs text-orange-600 dark:text-orange-400">
                                Items will sync automatically when connection returns
                              </p>
                            )}
                          </>
                        ) : (
                          <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                            <CheckCircle className="w-4 h-4 text-green-500" />
                            <span>All data synced</span>
                          </div>
                        )}
                      </div>

                      {/* Error State */}
                      {hasError && errorMessage && (
                        <div className="mt-3 p-2 bg-destructive/10 border border-destructive/20 rounded text-xs">
                          <div className="flex items-center space-x-1 text-destructive mb-1">
                            <AlertCircle className="w-3 h-3" />
                            <span className="font-medium">Sync Error</span>
                          </div>
                          <p className="text-muted-foreground">{errorMessage}</p>
                        </div>
                      )}

                      {/* Last Sync Time */}
                      {lastSyncTime && (
                        <div className="mt-3 pt-2 border-t border-border text-xs text-muted-foreground">
                          Last sync: {lastSyncTime.toLocaleTimeString()}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                )}
              </div>
            </TooltipProvider>

            <div className="relative" ref={notificationRef}>
              <Button
                variant="ghost"
                size="sm"
                className="p-2 text-muted-foreground hover:text-foreground relative"
                onClick={() => setIsNotificationOpen(!isNotificationOpen)}
                data-testid="button-notifications"
              >
                <Bell className="w-4 h-4" />
                {unreadCount.count > 0 && (
                  <Badge 
                    variant="destructive" 
                    className="absolute -top-1 -right-1 h-5 w-5 text-xs p-0 flex items-center justify-center"
                    data-testid="badge-notification-count"
                  >
                    {unreadCount.count > 99 ? '99+' : unreadCount.count}
                  </Badge>
                )}
              </Button>

              {/* Notification Dropdown */}
              {isNotificationOpen && (
                <Card className="absolute right-0 mt-2 w-80 max-h-96 overflow-y-auto shadow-lg border z-50">
                  <CardContent className="p-0">
                    {/* Header */}
                    <div className="p-4 border-b border-border flex items-center justify-between">
                      <h3 className="font-semibold text-sm" data-testid="text-notifications-header">Notifications</h3>
                      {notifications.length > 0 && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-xs h-6 px-2"
                          onClick={() => markAllAsReadMutation.mutate()}
                          disabled={markAllAsReadMutation.isPending}
                          data-testid="button-mark-all-read"
                        >
                          Mark all read
                        </Button>
                      )}
                    </div>

                    {/* Notification List */}
                    {notifications.length === 0 ? (
                      <div className="p-6 text-center text-muted-foreground" data-testid="text-no-notifications">
                        <Bell className="w-8 h-8 mx-auto mb-2 opacity-50" />
                        <p className="text-sm">No notifications yet</p>
                      </div>
                    ) : (
                      <div className="max-h-80 overflow-y-auto">
                        {notifications.map((notification: Notification) => (
                          <div
                            key={notification.id}
                            className={cn(
                              "p-4 border-b border-border last:border-b-0 cursor-pointer hover:bg-muted/50 transition-colors",
                              !notification.isRead && "bg-blue-50/50 dark:bg-blue-950/20"
                            )}
                            onClick={() => !notification.isRead && markAsReadMutation.mutate(notification.id)}
                            data-testid={`notification-${notification.id}`}
                          >
                            <div className="flex items-start space-x-3">
                              <div className="flex-shrink-0 mt-0.5">
                                {getNotificationIcon(notification.type)}
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between">
                                  <h4 className={cn(
                                    "text-sm font-medium truncate",
                                    !notification.isRead && "font-semibold"
                                  )}>
                                    {notification.title}
                                  </h4>
                                  {!notification.isRead && (
                                    <div className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0 ml-2" />
                                  )}
                                </div>
                                <p className="text-xs text-muted-foreground mt-1">
                                  {notification.message}
                                </p>
                                <p className="text-xs text-muted-foreground mt-2">
                                  {formatNotificationTime(notification.createdAt)}
                                </p>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}
            </div>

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
