import React, { useState, useEffect } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Leaf,
  Package,
  QrCode,
  Shield,
  Activity,
  MapPin,
  TrendingUp,
  Users,
  Eye,
} from "lucide-react";
import { Button } from "./ui/button";

const DashboardSlider = () => {
  const user = {
    firstName: "John",
    lastName: "Doe",
    role: "collector",
  };

  const stats = {
    totalCollections: 1247,
    activeBatches: 89,
    qrScansToday: 342,
    complianceRate: 98,
  };

  const complianceMetrics = {
    geoCompliance: {
      rate: 95,
    },
  };

  const [currentSlide, setCurrentSlide] = useState(0);

  const slides = [
    {
      id: "overview",
      title: "Supply Chain Overview",
      subtitle: `Welcome back, ${
        user?.firstName || "User"
      }! Real-time monitoring of Ayurvedic herb traceability`,
      icon: <Activity className="w-8 h-8" />,
      background: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
      stats: [
        {
          label: "Total Collections",
          value: stats?.totalCollections || 0,
          icon: <Leaf className="w-5 h-5" />,
          trend: "+12%",
          color: "text-emerald-600",
        },
        {
          label: "Active Batches",
          value: stats?.activeBatches || 0,
          icon: <Package className="w-5 h-5" />,
          trend: "Processing",
          color: "text-blue-600",
        },
      ],
    },
    {
      id: "quality",
      title: "Quality & Compliance",
      subtitle:
        "Maintaining highest standards with comprehensive quality tracking",
      icon: <Shield className="w-8 h-8" />,
      background: "linear-gradient(135deg, #059669 0%, #047857 100%)",
      stats: [
        {
          label: "Compliance Rate",
          value: `${stats?.complianceRate || 0}%`,
          icon: <Shield className="w-5 h-5" />,
          trend: "All passed",
          color: "text-green-600",
        },
        {
          label: "QR Scans Today",
          value: stats?.qrScansToday || 0,
          icon: <QrCode className="w-5 h-5" />,
          trend: "+8%",
          color: "text-indigo-600",
        },
      ],
    },
    {
      id: "location",
      title: "Location Intelligence",
      subtitle: "Geo-verified collections from Odisha Botanical Garden",
      icon: <MapPin className="w-8 h-8" />,
      background: "linear-gradient(135deg, #16a34a 0%, #15803d 100%)",
      stats: [
        {
          label: "Geo-compliance",
          value: `${complianceMetrics?.geoCompliance?.rate || 0}%`,
          icon: <MapPin className="w-5 h-5" />,
          trend: "Verified",
          color: "text-green-600",
        },
        {
          label: "Location",
          value: "20.25°N, 85.83°E",
          icon: <Eye className="w-5 h-5" />,
          trend: "Active",
          color: "text-emerald-600",
        },
      ],
    },
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [slides.length]);

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const goToSlide = (index:number) => {
    setCurrentSlide(index);
  };

  return (
    <div className="relative w-full h-80 overflow-hidden rounded-3xl shadow-2xl mb-8 bg-gradient-to-r from-emerald-50 to-green-50">
      {/* Background slides */}
      {slides.map((slide, index) => (
        <div
          key={slide.id}
          className={`absolute inset-0 transition-all duration-1000 ease-in-out ${
            index === currentSlide
              ? "opacity-100 scale-100"
              : "opacity-0 scale-105"
          }`}
          style={{
            background: slide.background,
          }}
        >
          {/* Decorative elements */}
          <div className="absolute inset-0 opacity-10">
            <div className="absolute top-8 right-12 transform rotate-12">
              <Leaf className="w-32 h-32 text-white" />
            </div>
            <div className="absolute bottom-12 left-8 transform -rotate-12">
              <Package className="w-24 h-24 text-white" />
            </div>
            <div className="absolute top-20 left-1/4 transform rotate-45">
              <QrCode className="w-16 h-16 text-white" />
            </div>
          </div>

          {/* Grid pattern overlay */}
          <div
            className="absolute inset-0 opacity-10"
            style={{
              backgroundImage: `radial-gradient(circle at 25% 25%, rgba(255,255,255,0.2) 0%, transparent 50%),
                               radial-gradient(circle at 75% 75%, rgba(255,255,255,0.2) 0%, transparent 50%)`,
            }}
          />
        </div>
      ))}

      {/* Content */}
      <div className="relative z-10 h-full flex items-center">
        <div className="w-full px-8 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
            {/* Left side - Main content */}
            <div className="text-white">
              <div className="flex items-center mb-4">
                <div className="bg-white/20 backdrop-blur-sm rounded-full p-3 border border-white/30 mr-4">
                  {slides[currentSlide].icon}
                </div>
                <div className="bg-white/10 backdrop-blur-sm px-3 py-1 rounded-full border border-white/20">
                  <span className="text-xs font-medium">Dashboard</span>
                </div>
              </div>

              <h1 className="text-3xl lg:text-4xl font-bold mb-3 leading-tight">
                {slides[currentSlide].title}
              </h1>

              <p className="text-lg text-white/90 leading-relaxed">
                {slides[currentSlide].subtitle}
              </p>
            </div>

            {/* Right side - Stats cards */}
            <div className="space-y-4">
              {slides[currentSlide].stats.map((stat, statIndex) => (
                <div
                  key={statIndex}
                  className="bg-white/15 backdrop-blur-sm rounded-2xl p-4 border border-white/20 hover:bg-white/20 transition-all duration-300"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="bg-white/20 rounded-lg p-2">
                        {stat.icon}
                      </div>
                      <div>
                        <p className="text-white/80 text-sm font-medium">
                          {stat.label}
                        </p>
                        <p className="text-white text-xl font-bold">
                          {stat.value}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="flex items-center space-x-1">
                        {stat.trend.includes("+") && (
                          <TrendingUp className="w-3 h-3 text-emerald-300" />
                        )}
                        <span className="text-emerald-200 text-xs font-medium">
                          {stat.trend}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Navigation arrows */}
      <Button
        onClick={prevSlide}
        className="absolute left-6 top-1/2 transform -translate-y-1/2 bg-white/20 backdrop-blur-sm hover:bg-white/30 rounded-full p-3 transition-all duration-300 border border-white/30 group z-20"
      >
        <ChevronLeft className="w-6 h-6 text-white group-hover:scale-110 transition-transform" />
      </Button>

      <Button
        onClick={nextSlide}
        className="absolute right-6 top-1/2 transform -translate-y-1/2 bg-white/20 backdrop-blur-sm hover:bg-white/30 rounded-full p-3 transition-all duration-300 border border-white/30 group z-20"
      >
        <ChevronRight className="w-6 h-6 text-white group-hover:scale-110 transition-transform" />
      </Button>

      {/* Slide indicators */}
      <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 flex space-x-3 z-20">
        {slides.map((_, index) => (
          <Button
            key={index}
            onClick={() => goToSlide(index)}
            className={`transition-all duration-300 ${
              index === currentSlide
                ? "w-2 h-1 bg-white rounded-full"
                : "w-3 h-3 bg-white/50 hover:bg-white/75 rounded-full"
            }`}
          />
        ))}
      </div>

      {/* Progress indicator */}
      <div className="absolute top-6 right-6 z-20">
        <div className="bg-white/20 backdrop-blur-sm rounded-full px-3 py-1 border border-white/30">
          <span className="text-white text-xs font-medium">
            {currentSlide + 1} / {slides.length}
          </span>
        </div>
      </div>
    </div>
  );
};


export default DashboardSlider;
