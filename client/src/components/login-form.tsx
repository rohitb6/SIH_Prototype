import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2, Leaf } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useLocation } from "wouter";

interface LoginFormProps {
  onSuccess?: () => void;
}

export default function LoginForm({ onSuccess }: LoginFormProps) {
  const [, setLocation] = useLocation();
  const [formData, setFormData] = useState({
    username: '',
    password: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const res = await apiRequest('POST', '/api/auth/login', formData);
      const response = await res.json();
      
      if (response.success) {
        // Invalidate auth cache to trigger refresh
        await queryClient.invalidateQueries({ queryKey: ['/api/auth/user'] });
        
        // Wait a moment for the cache to refresh
        setTimeout(() => {
          setLocation('/');
          if (onSuccess) {
            onSuccess();
          }
        }, 100);
      }
    } catch (error: any) {
      console.error('Login error:', error);
      setError(error.message || 'Login failed. Please check your credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  const quickLoginUser = async (username: string, role: string) => {
    setError('');
    setIsLoading(true);
    
    try {
      const res = await apiRequest('POST', '/api/auth/login', {
        username,
        password: 'password123'
      });
      const response = await res.json();
      
      if (response.success) {
        await queryClient.invalidateQueries({ queryKey: ['/api/auth/user'] });
        // Wait a moment for the cache to refresh
        setTimeout(() => {
          setLocation('/');
          if (onSuccess) {
            onSuccess();
          }
        }, 100);
      }
    } catch (error: any) {
      console.error('Quick login error:', error);
      setError(error.message || 'Quick login failed.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-6">
        {/* Logo */}
        <div className="text-center">
          <div className="flex items-center justify-center space-x-2 mb-4">
            <Leaf className="text-green-600 text-3xl" />
            <h1 className="text-2xl font-bold text-gray-900">AyuTrace</h1>
          </div>
          <p className="text-gray-600">Botanical Traceability System</p>
        </div>

        {/* Login Form */}
        <Card>
          <CardHeader>
            <CardTitle>Sign In</CardTitle>
            <CardDescription>
              Enter your credentials to access the system
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="username">Username</Label>
                <Input
                  id="username"
                  name="username"
                  type="text"
                  value={formData.username}
                  onChange={handleInputChange}
                  placeholder="Enter username"
                  required
                  data-testid="input-username"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  name="password"
                  type="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  placeholder="Enter password"
                  required
                  data-testid="input-password"
                />
              </div>

              {error && (
                <Alert variant="destructive">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <Button 
                type="submit" 
                className="w-full" 
                disabled={isLoading}
                data-testid="button-login"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Signing in...
                  </>
                ) : (
                  'Sign In'
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Quick Login Options for Demo */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Demo Users (Password: password123)</CardTitle>
            <CardDescription className="text-xs">
              Quick login options for testing different roles
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-2">
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => quickLoginUser('collector', 'Collector')}
                disabled={isLoading}
                data-testid="quick-login-collector"
              >
                Collector
              </Button>
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => quickLoginUser('processor', 'Processor')}
                disabled={isLoading}
                data-testid="quick-login-processor"
              >
                Processor
              </Button>
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => quickLoginUser('lab', 'Lab Tech')}
                disabled={isLoading}
                data-testid="quick-login-lab"
              >
                Lab Tech
              </Button>
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => quickLoginUser('manufacturer', 'Manufacturer')}
                disabled={isLoading}
                data-testid="quick-login-manufacturer"
              >
                Manufacturer
              </Button>
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => quickLoginUser('consumer', 'Consumer')}
                disabled={isLoading}
                className="col-span-2"
                data-testid="quick-login-consumer"
              >
                Consumer
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}