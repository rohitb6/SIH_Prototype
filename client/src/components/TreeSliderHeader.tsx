import React, { useState, useEffect } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Leaf,
  TreePine,
  Sprout,
} from "lucide-react";
import { Button } from "./ui/button";

interface Slide {
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  background: string;
  pattern: string;
}

const TreeSliderHeader: React.FC = () => {
  const [currentSlide, setCurrentSlide] = useState<number>(0);

  const slides: Slide[] = [
    {
      title: "Consumer Traceability Portal",
      subtitle:
        "Scan product QR codes to view complete herb provenance and quality information",
     icon: <Leaf className="w-8 h-8" />,
      background: "linear-gradient(135deg, #10b981 0%, #065f46 100%)",
      pattern: "opacity-20",
    },
    {
      title: "Sustainable Forest Management",
      subtitle:
        "Track the journey from seed to shelf with our comprehensive monitoring system",
      icon: <TreePine className="w-8 h-8" />,
      background: "linear-gradient(135deg, #059669 0%, #047857 100%)",
      pattern: "opacity-25",
    },
    {
      title: "Quality Assurance & Growth",
      subtitle:
        "Ensuring every product meets the highest standards of purity and sustainability",
      icon: <Sprout className="w-8 h-8" />,
      background: "linear-gradient(135deg, #16a34a 0%, #15803d 100%)",
      pattern: "opacity-30",
    },
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [slides.length]);

  const nextSlide = () => setCurrentSlide((prev) => (prev + 1) % slides.length);
  const prevSlide = () =>
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
  const goToSlide = (index: number) => setCurrentSlide(index);

  return (
    <div className="relative w-full h-96 overflow-hidden rounded-2xl shadow-2xl mb-8">
      {/* Background slides */}
      {slides.map((slide, index) => (
        <div
          key={index}
          className={`absolute inset-0 transition-all duration-1000 ease-in-out ${
            index === currentSlide
              ? "opacity-100 scale-100"
              : "opacity-0 scale-105"
          }`}
          style={{ background: slide.background }}
        >
          {/* Decorative pattern overlay */}
          <div
            className={`absolute inset-0 ${slide.pattern}`}
            style={{
              backgroundImage: `radial-gradient(circle at 20% 50%, rgba(255,255,255,0.1) 0%, transparent 50%),
                               radial-gradient(circle at 80% 20%, rgba(255,255,255,0.1) 0%, transparent 50%),
                               radial-gradient(circle at 40% 80%, rgba(255,255,255,0.1) 0%, transparent 50%)`,
            }}
          />

          {/* Leaf pattern decoration */}
          <div className="absolute inset-0 opacity-10">
            <div className="absolute top-10 right-20 transform rotate-12">
              <Leaf className="w-24 h-24 text-white" />
            </div>
            <div className="absolute bottom-20 left-16 transform -rotate-45">
              <TreePine className="w-32 h-32 text-white" />
            </div>
            <div className="absolute top-32 left-1/3 transform rotate-45">
              <Sprout className="w-16 h-16 text-white" />
            </div>
          </div>
        </div>
      ))}

      {/* Content */}
      <div className="relative z-10 h-full flex items-center justify-center">
        <div className="text-center text-white px-8 max-w-4xl">
          <div className="flex justify-center mb-6">
            <div className="bg-white/20 backdrop-blur-sm rounded-full p-4 border border-white/30">
              {slides[currentSlide].icon}
            </div>
          </div>

          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 leading-tight animate-fade-in">
            {slides[currentSlide].title}
          </h1>

          <p className="text-lg md:text-xl text-white/90 max-w-2xl mx-auto leading-relaxed animate-fade-in-delay">
            {slides[currentSlide].subtitle}
          </p>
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
            className={`w-3 h-3 rounded-full transition-all duration-300 ${
              index === currentSlide
                ? "bg-white scale-125"
                : "bg-white/50 hover:bg-white/75"
            }`}
          />
        ))}
      </div>

      {/* Progress bar */}
      <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/20 z-20">
        <div
          className="h-full bg-white transition-all duration-300 ease-linear"
          style={{
            width: `${((currentSlide + 1) / slides.length) * 100}%`,
          }}
        />
      </div>
    </div>
  );
};

export default TreeSliderHeader;
