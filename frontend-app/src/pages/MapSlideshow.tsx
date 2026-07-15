import { Link } from 'react-router-dom';
import { Globe, Settings, ChevronLeft, ChevronRight, Play, Pause, Maximize, Minimize, Edit2, MapPin, Layers, Info, Check } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import Sidebar from '../components/Sidebar';

const MapSlideshow = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showInfoPanel, setShowInfoPanel] = useState(true);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const mapRef = useRef<HTMLDivElement>(null);

  // Mock slides for the slideshow mode
  const slides = [
    {
      id: 1,
      title: 'World Continents Overview',
      region: 'Global View',
      description: 'Interactive 3D globe showing all 7 continents with country boundaries and major geographic features.',
      coordinates: { lat: 20, lng: 0, zoom: 1.5 },
      color: 'bg-emerald-400',
      icon: '🌍',
    },
    {
      id: 2,
      title: 'Africa - Countries & Capitals',
      region: 'Africa',
      description: 'Detailed view of African continent with 54 countries, capital cities, and major geographic landmarks.',
      coordinates: { lat: 8.7832, lng: 34.5085, zoom: 3 },
      color: 'bg-amber-500',
      icon: '🌍',
    },
    {
      id: 3,
      title: '5 Oceans Deep Dive',
      region: 'Global Oceans',
      description: 'Explore the Pacific, Atlantic, Indian, Southern, and Arctic Oceans with depth visualization and current patterns.',
      coordinates: { lat: 0, lng: -160, zoom: 2 },
      color: 'bg-blue-500',
      icon: '🌊',
    },
    {
      id: 4,
      title: 'Asia - Largest Continent',
      region: 'Asia',
      description: 'Comprehensive view of Asia covering 48 countries, diverse climates from tundra to tropical, and major mountain ranges.',
      coordinates: { lat: 34.0479, lng: 100.6197, zoom: 2.5 },
      color: 'bg-red-500',
      icon: '🏮',
    },
    {
      id: 5,
      title: 'Europe Political Map',
      region: 'Europe',
      description: 'European countries with EU membership indicators, Schengen area, and major transportation corridors.',
      coordinates: { lat: 54.5260, lng: 15.2551, zoom: 3.5 },
      color: 'bg-blue-600',
      icon: '🏰',
    },
    {
      id: 6,
      title: 'Americas - North & South',
      region: 'Americas',
      description: 'From Alaska to Tierra del Fuego: 35 countries, diverse ecosystems, and the Panama Canal connection.',
      coordinates: { lat: 15.5994, lng: -90.1500, zoom: 2.5 },
      color: 'bg-green-600',
      icon: '🦅',
    },
  ];

  const currentSlideData = slides[currentSlide];

  // Auto-play functionality
  useEffect(() => {
    if (isPlaying) {
      intervalRef.current = setInterval(() => {
        setCurrentSlide((prev) => (prev + 1) % slides.length);
      }, 5000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    }
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isPlaying]);

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const toggleFullscreen = () => {
    if (!isFullscreen) {
      mapRef.current?.requestFullscreen();
    } else {
      document.exitFullscreen();
    }
    setIsFullscreen(!isFullscreen);
  };

  return (
    <div className="flex min-h-screen bg-[#F1F2FA] font-sans text-slate-800">
      {/* Sidebar */}
      <Sidebar />

      {/* Main Content */}
      <main className="flex-1 ml-[395px] flex flex-col min-h-screen">
        <div className="flex-1 p-10 max-w-7xl w-full mx-auto">
          {/* Header */}
          <header className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h1 className="text-4xl font-bold text-[#1A1A4E] mb-2 tracking-tight flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-purple-100 flex items-center justify-center">
                    <Globe className="w-6 h-6 text-purple-600" />
                  </div>
                  Resource – Slideshow Mode
                </h1>
                <p className="text-slate-500 font-medium">Interactive geography lessons with guided 3D globe presentations</p>
              </div>
              <div className="flex items-center gap-2">
                <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm font-medium flex items-center gap-1">
                  <MapPin className="w-3 h-3" />
                  Class ID Map
                </span>
                <Link to="/class-management" className="px-4 py-2 bg-purple-600 text-white rounded-full font-medium hover:bg-purple-700 transition-colors flex items-center gap-2">
                  <ChevronLeft className="w-4 h-4" />
                  Back to Classes
                </Link>
              </div>
            </div>
          </header>

          {/* Main Map Viewer */}
          <div className="relative mb-8" ref={mapRef}>
            {/* 3D Globe/Map Container */}
            <div
              className="w-full aspect-[16/9] rounded-2xl overflow-hidden shadow-2xl bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 relative"
              style={{ backgroundImage: 'radial-gradient(ellipse at center, #1a1a4e 0%, #0f1235 70%, #000 100%)' }}
            >
              {/* Simulated 3D Globe View */}
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="relative z-10">
                  {/* Globe visualization using CSS */}
                  <div className="relative w-[60%] max-w-[500px] aspect-square">
                    {/* Outer glow */}
                    <div className="absolute inset-0 rounded-full bg-gradient-to-r from-purple-500/30 to-blue-500/30 blur-3xl animate-pulse" />
                    {/* Globe sphere */}
                      <div className="relative w-full h-full rounded-full bg-gradient-to-br from-slate-800 via-blue-900/50 to-slate-900 shadow-[0_0_60px_rgba(108,92,231,0.3),inset_0_-20px_40px_rgba(0,0,0,0.5)] overflow-hidden border border-slate-700/50">
                        {/* Continents overlay simulation */}
                        <div className="absolute inset-0 opacity-60" style={{
                          backgroundImage: 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 400 400\'%3E%3Cpath fill=\'%2334d399\' d=\'M180 80 Q220 60 260 90 Q290 110 270 160 Q250 180 200 170 Q160 160 150 120 Q140 90 180 80Z\'/%3E%3Cpath fill=\'%2334d399\' d=\'M100 160 Q140 140 180 170 Q190 200 160 230 Q120 210 90 180 Q70 160 100 160Z\'/%3E%3Cpath fill=\'%2334d399\' d=\'M280 160 Q320 140 360 170 Q370 200 340 230 Q300 210 270 180 Q250 160 280 160Z\'/%3E%3Cpath fill=\'%2334d399\' d=\'M150 240 Q190 220 230 250 Q240 280 210 310 Q170 290 130 260 Q110 240 150 240Z\'/%3E%3C/svg%3E")',
                          backgroundSize: 'cover',
                          backgroundPosition: 'center',
                        }} />
                        {/* Grid lines */}
                        <div className="absolute inset-0 opacity-10" style={{
                          backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 20px, rgba(255,255,255,0.05) 20px, rgba(255,255,255,0.05) 21px), repeating-linear-gradient(90deg, transparent, transparent 20px, rgba(255,255,255,0.05) 20px, rgba(255,255,255,0.05) 21px)'
                        }} />
                      </div>
                  </div>

                  {/* Slide indicator overlay */}
                  <div className="absolute -bottom-10 left-1/2 -translate-x-1/2 flex items-center gap-2">
                    {slides.map((_, index) => (
                      <button
                        key={index}
                        onClick={() => setCurrentSlide(index)}
                        className={`w-2.5 h-2.5 rounded-full transition-all ${
                          index === currentSlide ? 'bg-white w-8' : 'bg-white/40 hover:bg-white/60'
                        }`}
                        aria-label={`Go to slide ${index + 1}`}
                      />
                    ))}
                  </div>
                </div>
              </div>

              {/* Slide info badge */}
              <div className="absolute top-6 left-6 z-20">
                <div className={`flex items-center gap-3 px-4 py-2 rounded-full bg-black/60 backdrop-blur-sm border border-white/10 ${currentSlideData.color}`}>
                  <span className="text-2xl">{currentSlideData.icon}</span>
                  <span className="text-white font-medium text-sm hidden sm:block">{currentSlideData.region}</span>
                </div>
              </div>

              {/* Navigation arrows */}
              <button
                onClick={prevSlide}
                className="absolute left-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-black/50 backdrop-blur-sm border border-white/10 text-white flex items-center justify-center hover:bg-black/70 transition-colors z-20 hidden md:flex"
                aria-label="Previous slide"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <button
                onClick={nextSlide}
                className="absolute right-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-black/50 backdrop-blur-sm border border-white/10 text-white flex items-center justify-center hover:bg-black/70 transition-colors z-20 hidden md:flex"
                aria-label="Next slide"
              >
                <ChevronRight className="w-6 h-6" />
              </button>

              {/* Play/Pause button */}
              <button
                onClick={() => setIsPlaying(!isPlaying)}
                className="absolute bottom-6 left-1/2 -translate-x-1/2 w-14 h-14 rounded-full bg-purple-600 text-white flex items-center justify-center shadow-lg hover:bg-purple-700 transition-colors z-20"
                aria-label={isPlaying ? 'Pause slideshow' : 'Play slideshow'}
              >
                {isPlaying ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6" />}
              </button>

              {/* Fullscreen toggle */}
              <button
                onClick={toggleFullscreen}
                className="absolute bottom-6 right-6 w-10 h-10 rounded-full bg-black/50 backdrop-blur-sm border border-white/10 text-white flex items-center justify-center hover:bg-black/70 transition-colors z-20"
                aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
              >
                {isFullscreen ? <Minimize className="w-5 h-5" /> : <Maximize className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {/* Info Panel */}
          <div className={`transition-all duration-300 ${showInfoPanel ? 'opacity-100 max-h-96' : 'opacity-0 max-h-0 overflow-hidden'}`}>
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
              <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl ${currentSlideData.color}`}>
                    {currentSlideData.icon}
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-slate-800">{currentSlideData.title}</h3>
                    <p className="text-sm text-slate-500">{currentSlideData.region}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setShowInfoPanel(!showInfoPanel)}
                    className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                    aria-label={showInfoPanel ? 'Hide info panel' : 'Show info panel'}
                  >
                    <Info className="w-5 h-5" />
                  </button>
                  <button
                    className="px-4 py-2 bg-purple-600 text-white rounded-full font-medium hover:bg-purple-700 transition-colors flex items-center gap-2"
                  >
                    <Edit2 className="w-4 h-4" /> Edit Note
                  </button>
                </div>
              </div>
              <div className="p-6">
                <div className="flex items-center gap-2 text-sm text-slate-500 mb-4">
                  <span className="px-2 py-1 bg-slate-100 rounded-full font-medium">{currentSlideData.coordinates.lat}°N, {Math.abs(currentSlideData.coordinates.lng)}°{currentSlideData.coordinates.lng < 0 ? 'W' : 'E'}</span>
                  <span className="px-2 py-1 bg-slate-100 rounded-full font-medium">Zoom: {currentSlideData.coordinates.zoom}x</span>
                  <span className="px-2 py-1 bg-slate-100 rounded-full font-medium">Slide {currentSlide + 1} of {slides.length}</span>
                </div>
                <p className="text-slate-700 leading-relaxed">{currentSlideData.description}</p>

                {/* Interactive features list */}
                <div className="mt-6 pt-6 border-t border-slate-100 grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="flex items-center gap-3 p-4 bg-slate-50 rounded-xl">
                    <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center">
                      <Layers className="w-5 h-5 text-purple-600" />
                    </div>
                    <div>
                      <p className="font-medium text-slate-800 text-sm">Map Layers</p>
                      <p className="text-xs text-slate-500">Satellite, Terrain, Political</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-4 bg-slate-50 rounded-xl">
                    <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
                      <MapPin className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="font-medium text-slate-800 text-sm">Location Markers</p>
                      <p className="text-xs text-slate-500">Capitals, Landmarks, Cities</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-4 bg-slate-50 rounded-xl">
                    <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center">
                      <Settings className="w-5 h-5 text-green-600" />
                    </div>
                    <div>
                      <p className="font-medium text-slate-800 text-sm">Display Options</p>
                      <p className="text-xs text-slate-500">Grid, Borders, Labels</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Slide Thumbnails Navigation */}
          <div className="mt-8">
            <h3 className="text-sm font-bold text-slate-800 mb-4">Presentation Slides</h3>
            <div className="flex gap-4 overflow-x-auto pb-4">
              {slides.map((slide, index) => (
                <button
                  key={slide.id}
                  onClick={() => setCurrentSlide(index)}
                  className={`flex-shrink-0 flex flex-col items-center gap-2 px-4 py-3 rounded-xl border-2 transition-all min-w-[180px] ${
                    index === currentSlide
                      ? 'border-purple-500 bg-white shadow-lg'
                      : 'border-slate-200 bg-slate-50 hover:border-purple-300 hover:bg-white'
                  }`}
                >
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl ${slide.color}`}>
                    {slide.icon}
                  </div>
                  <span className="font-medium text-sm text-slate-800 text-center">{slide.title}</span>
                  <span className="text-xs text-slate-500 text-center">{slide.region}</span>
                  {index === currentSlide && (
                    <div className="w-6 h-6 rounded-full bg-purple-500 flex items-center justify-center">
                      <Check className="w-4 h-4 text-white" />
                    </div>
                  )}
                </button>
              ))}
            </div>
          </div>

        </div>

        {/* Footer */}
        <footer className="bg-[#0F1235] text-center py-4 mt-auto">
          <p className="text-xs text-slate-400">© 2026 Paws-Path. All rights reserved.</p>
        </footer>
      </main>
    </div>
  );
};

export default MapSlideshow;
