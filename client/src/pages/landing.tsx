import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Leaf, Shield, MapPin, QrCode, Users, BarChart3 } from "lucide-react";
import LoginForm from "@/components/login-form";

export default function Landing() {
  const [showLogin, setShowLogin] = useState(false);

  const handleLogin = () => {
    setShowLogin(true);
  };

  if (showLogin) {
    return <LoginForm onSuccess={() => setShowLogin(false)} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-2">
              <Leaf className="text-primary text-2xl" />
              <h1 className="text-xl font-bold text-foreground">AyuTrace</h1>
            </div>
            <Button onClick={handleLogin} data-testid="button-login">
              Sign In
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl md:text-6xl font-bold text-foreground mb-6">
            Blockchain-Based Botanical
            <span className="text-primary block">Traceability System</span>
          </h1>
          <p className="text-xl text-muted-foreground mb-8 max-w-3xl mx-auto">
            Ensuring authenticity, quality, and sustainability of Ayurvedic herbs from collection to consumer 
            through immutable blockchain records and geo-tagged verification.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" onClick={handleLogin} data-testid="button-get-started">
              Get Started
            </Button>
            <Button variant="outline" size="lg" data-testid="button-learn-more">
              Learn More
            </Button>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-20 bg-white/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-foreground mb-4">
              Complete Supply Chain Traceability
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              From the botanical gardens of Odisha to the consumer's hands, 
              every step is recorded with precision and transparency.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <Card data-testid="card-geo-tracking">
              <CardHeader>
                <MapPin className="w-8 h-8 text-primary mb-2" />
                <CardTitle>Geo-Tagged Collection</CardTitle>
                <CardDescription>
                  GPS-verified collection with real-time location validation within authorized zones
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• Odisha Botanical Garden coordinates</li>
                  <li>• Geo-fence compliance monitoring</li>
                  <li>• Collection timestamp verification</li>
                </ul>
              </CardContent>
            </Card>

            <Card data-testid="card-blockchain">
              <CardHeader>
                <Shield className="w-8 h-8 text-primary mb-2" />
                <CardTitle>Blockchain Security</CardTitle>
                <CardDescription>
                  Immutable records ensure data integrity and prevent tampering
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• Smart contract validation</li>
                  <li>• Cryptographic proof of authenticity</li>
                  <li>• Distributed consensus mechanism</li>
                </ul>
              </CardContent>
            </Card>

            <Card data-testid="card-qr-traceability">
              <CardHeader>
                <QrCode className="w-8 h-8 text-primary mb-2" />
                <CardTitle>QR Code Traceability</CardTitle>
                <CardDescription>
                  Instant access to complete product journey for consumers
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• Scan for full supply chain history</li>
                  <li>• Quality certificates and lab reports</li>
                  <li>• Collection location mapping</li>
                </ul>
              </CardContent>
            </Card>

            <Card data-testid="card-role-management">
              <CardHeader>
                <Users className="w-8 h-8 text-primary mb-2" />
                <CardTitle>Role-Based Access</CardTitle>
                <CardDescription>
                  Secure access control for all supply chain stakeholders
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• Collectors and processors</li>
                  <li>• Lab technicians and manufacturers</li>
                  <li>• Consumer portal access</li>
                </ul>
              </CardContent>
            </Card>

            <Card data-testid="card-quality-assurance">
              <CardHeader>
                <Shield className="w-8 h-8 text-secondary mb-2" />
                <CardTitle>Quality Assurance</CardTitle>
                <CardDescription>
                  Comprehensive testing and compliance monitoring
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• Lab test result recording</li>
                  <li>• AYUSH compliance verification</li>
                  <li>• Quality grade classification</li>
                </ul>
              </CardContent>
            </Card>

            <Card data-testid="card-analytics">
              <CardHeader>
                <BarChart3 className="w-8 h-8 text-accent mb-2" />
                <CardTitle>Analytics & Reporting</CardTitle>
                <CardDescription>
                  Real-time insights and compliance reporting
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• Dashboard with key metrics</li>
                  <li>• Compliance rate monitoring</li>
                  <li>• Export capabilities</li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-primary">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-primary-foreground mb-4">
            Ready to Transform Your Supply Chain?
          </h2>
          <p className="text-primary-foreground/90 mb-8 text-lg">
            Join the future of Ayurvedic herb traceability with blockchain technology
          </p>
          <Button 
            size="lg" 
            variant="secondary" 
            onClick={handleLogin}
            data-testid="button-start-journey"
          >
            Start Your Traceability Journey
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-secondary text-secondary-foreground py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="flex items-center space-x-2 mb-4 md:mb-0">
              <Leaf className="text-primary text-2xl" />
              <span className="text-xl font-bold">AyuTrace</span>
            </div>
            <div className="text-center md:text-right">
              <p className="text-secondary-foreground/80">
                Blockchain-Based Botanical Traceability System
              </p>
              <p className="text-sm text-secondary-foreground/60 mt-1">
                Powered by AYUSH initiative for sustainable herb sourcing
              </p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
