import { Link } from 'react-router-dom';
import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { RiLockPasswordLine } from 'react-icons/ri';
import { IoFlashOutline } from 'react-icons/io5';
import { LuRefreshCw } from 'react-icons/lu';
import { MdOutlineShield } from 'react-icons/md';
import { HiArrowRight, HiArrowDown } from 'react-icons/hi';
import { 
  createEntranceTimeline, 
  createFloatingAnimation, 
  createMagneticEffect,
  createParallaxLayer,
  animateTextReveal,
} from '../motion/orchestrator';

gsap.registerPlugin(ScrollTrigger);

/**
 * LANDING EXPERIENCE
 * 
 * An experimental developer OS interface.
 * Motion-first, spatially unconventional, kinetically alive.
 * 
 * UX Philosophy:
 * - Information orbits in spatial layers
 * - Scroll is a navigation dimension
 * - Hover is physics-based interaction
 * - Authentication is treated as a *system*, not a service
 * 
 * This is NOT a marketing page.
 * This is a developer platform that respects your intelligence.
 */
export default function Landing() {
  const [cursorPosition, setCursorPosition] = useState({ x: 0, y: 0 });
  const containerRef = useRef();
  const heroModulesRef = useRef([]);
  const floatingCardsRef = useRef([]);
  const terminalRef = useRef();
  const orbRef = useRef();
  
  // Track mouse for cursor interactions
  useEffect(() => {
    const handleMouseMove = (e) => {
      setCursorPosition({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  // Main orchestration timeline
  useEffect(() => {
    const ctx = gsap.context(() => {
      // Entrance sequence - spatial reveal
      const masterTimeline = gsap.timeline({
        defaults: { ease: 'power3.out' }
      });

      // Hero modules enter from different axes
      masterTimeline
        .fromTo('.hero-title', 
          { opacity: 0, y: -100, rotationX: -45 },
          { opacity: 1, y: 0, rotationX: 0, duration: 1.2 },
          0.2
        )
        .fromTo('.hero-subtitle',
          { opacity: 0, x: -60, scale: 0.9 },
          { opacity: 1, x: 0, scale: 1, duration: 0.8 },
          0.5
        )
        .fromTo('.cta-primary',
          { opacity: 0, scale: 0, rotation: -180 },
          { opacity: 1, scale: 1, rotation: 0, duration: 1, ease: 'elastic.out(1, 0.7)' },
          0.8
        )
        .fromTo('.stats-module',
          { opacity: 0, y: 100 },
          { opacity: 1, y: 0, stagger: 0.1, duration: 0.6 },
          1
        );

      // Floating orb animation
      if (orbRef.current) {
        createFloatingAnimation(orbRef.current, {
          y: -30,
          x: 15,
          rotation: 360,
          duration: 8,
        });
      }

      // System-boot animation for stats modules
      // Intent: Calm, precise system initialization feel
      // Motion: Top-to-bottom staggered entrance, then minimal idle state
      const statsModules = gsap.utils.toArray('.stats-module');
      const accentLines = gsap.utils.toArray('.accent-line');
      
      // Scroll-in animation (system boot)
      ScrollTrigger.batch(statsModules, {
        onEnter: (elements) => {
          gsap.fromTo(elements,
            { 
              y: 24, 
              opacity: 0, 
              scale: 0.96 
            },
            { 
              y: 0,
              opacity: 1,
              scale: 1,
              duration: 0.8,
              stagger: 0.12,
              ease: 'power2.out'
            }
          );
          
          // Accent line height animation (synchronized with card entrance)
          gsap.fromTo(accentLines,
            { scaleY: 0, transformOrigin: 'top' },
            { 
              scaleY: 1,
              duration: 0.6,
              stagger: 0.12,
              ease: 'power2.out',
              delay: 0.2
            }
          );
        },
        start: 'top 85%',
        once: true
      });
      
      // Idle state: subtle glow pulse (only if motion not reduced)
      const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      
      if (!prefersReducedMotion) {
        statsModules.forEach((module) => {
          gsap.to(module, {
            boxShadow: '0 0 24px rgba(28, 130, 173, 0.15)',
            duration: 3.5,
            yoyo: true,
            repeat: -1,
            ease: 'sine.inOut'
          });
        });
      }
      
      // Hover state: micro lift + scale
      statsModules.forEach((module) => {
        module.addEventListener('mouseenter', () => {
          gsap.to(module, {
            y: -4,
            scale: 1.02,
            boxShadow: '0 8px 32px rgba(28, 130, 173, 0.25)',
            duration: 0.25,
            ease: 'power1.out'
          });
        });
        
        module.addEventListener('mouseleave', () => {
          gsap.to(module, {
            y: 0,
            scale: 1,
            boxShadow: '0 0 24px rgba(28, 130, 173, 0.08)',
            duration: 0.25,
            ease: 'power1.out'
          });
        });
      });

      // Feature cards: Auto-rotating carousel
      // Intent: Automatic slide transitions with smooth fade/slide animation
      // Behavior: Single card visible, auto-advance every 4s, pause on hover
      const featureCards = gsap.utils.toArray('.feature-card');
      const carouselDots = gsap.utils.toArray('.carousel-dot');
      let currentSlide = 0;
      let carouselInterval;
      let isHovered = false;
      
      if (featureCards.length > 0) {
        // Initial state: hide all except first
        gsap.set(featureCards, { opacity: 0, x: 100, display: 'none' });
        gsap.set(featureCards[0], { opacity: 1, x: 0, display: 'block' });
        
        // Update active dot
        const updateDots = (index) => {
          carouselDots.forEach((dot, i) => {
            if (i === index) {
              gsap.to(dot, { scale: 1, opacity: 1, backgroundColor: '#03C988', duration: 0.3 });
            } else {
              gsap.to(dot, { scale: 0.7, opacity: 0.4, backgroundColor: '#1C82AD', duration: 0.3 });
            }
          });
        };
        
        // Transition to next slide
        const nextSlide = () => {
          if (isHovered) return;
          
          const prevSlide = currentSlide;
          currentSlide = (currentSlide + 1) % featureCards.length;
          
          // Animate out current
          gsap.to(featureCards[prevSlide], {
            opacity: 0,
            x: -100,
            duration: 0.7,
            ease: 'power2.inOut',
            onComplete: () => {
              gsap.set(featureCards[prevSlide], { display: 'none', x: 100 });
            }
          });
          
          // Animate in next
          gsap.set(featureCards[currentSlide], { display: 'block', opacity: 0, x: 100 });
          gsap.to(featureCards[currentSlide], {
            opacity: 1,
            x: 0,
            duration: 0.7,
            ease: 'power2.inOut'
          });
          
          updateDots(currentSlide);
        };
        
        // Auto-advance carousel
        const startCarousel = () => {
          carouselInterval = setInterval(nextSlide, 6000);
        };
        
        const stopCarousel = () => {
          clearInterval(carouselInterval);
        };
        
        // Pause on hover
        const carouselContainer = document.querySelector('.carousel-container');
        if (carouselContainer) {
          carouselContainer.addEventListener('mouseenter', () => {
            isHovered = true;
            stopCarousel();
          });
          
          carouselContainer.addEventListener('mouseleave', () => {
            isHovered = false;
            startCarousel();
          });
        }
        
        // Dot click navigation
        carouselDots.forEach((dot, index) => {
          dot.addEventListener('click', () => {
            if (index === currentSlide) return;
            
            const prevSlide = currentSlide;
            currentSlide = index;
            
            gsap.to(featureCards[prevSlide], {
              opacity: 0,
              x: -100,
              duration: 0.7,
              ease: 'power2.inOut',
              onComplete: () => {
                gsap.set(featureCards[prevSlide], { display: 'none', x: 100 });
              }
            });
            
            gsap.set(featureCards[currentSlide], { display: 'block', opacity: 0, x: 100 });
            gsap.to(featureCards[currentSlide], {
              opacity: 1,
              x: 0,
              duration: 0.7,
              ease: 'power2.inOut'
            });
            
            updateDots(currentSlide);
            
            stopCarousel();
            startCarousel();
          });
        });
        
        // Initialize
        updateDots(0);
        startCarousel();
      }

      // Feature cards scroll reveal (disabled for carousel)
      // ScrollTrigger.batch('.feature-card', {
      //   onEnter: (elements) => {
      //     gsap.fromTo(elements,
      //       { opacity: 0, y: 80, rotationY: 45 },
      //       { 
      //         opacity: 1, 
      //         y: 0, 
      //         rotationY: 0,
      //         stagger: 0.15,
      //         duration: 0.8,
      //         ease: 'power3.out',
      //       }
      //     );
      //   },
      //   start: 'top 85%',
      // });

      // Terminal reveal with typewriter effect
      if (terminalRef.current) {
        ScrollTrigger.create({
          trigger: terminalRef.current,
          start: 'top 70%',
          onEnter: () => {
            gsap.fromTo(terminalRef.current,
              { opacity: 0, scale: 0.95, rotationX: -15 },
              { opacity: 1, scale: 1, rotationX: 0, duration: 0.8 }
            );
          },
          once: true,
        });
      }

    }, containerRef);

    return () => ctx.revert();
  }, []);

  // Magnetic effect on CTA buttons
  useEffect(() => {
    const ctaButtons = document.querySelectorAll('.magnetic-cta');
    const cleanupFunctions = [];
    
    ctaButtons.forEach(button => {
      const cleanup = createMagneticEffect(button, 0.2);
      if (cleanup) cleanupFunctions.push(cleanup);
    });

    return () => cleanupFunctions.forEach(fn => fn?.());
  }, []);

  return (
    <div ref={containerRef} className="relative min-h-screen overflow-hidden bg-[#13005A]">
      
      {/* Ambient background grid - subtle depth */}
      <div className="fixed inset-0 opacity-10">
        <div className="absolute inset-0" style={{
          backgroundImage: 'linear-gradient(#1C82AD 1px, transparent 1px), linear-gradient(90deg, #1C82AD 1px, transparent 1px)',
          backgroundSize: '50px 50px',
        }} />
      </div>

      {/* Floating orb - ambient motion */}
      <div 
        ref={orbRef}
        className="fixed top-1/4 right-1/4 w-96 h-96 bg-gradient-to-br from-[#1C82AD]/20 to-[#03C988]/20 rounded-full blur-3xl pointer-events-none"
      />

      {/* HERO ZONE - Asymmetric spatial layout */}
      <section className="relative min-h-screen flex items-center">
        <div className="container mx-auto px-6">
          
          {/* Left: Main messaging - unconventional positioning */}
          <div className="max-w-4xl ml-0 md:ml-12 pt-20">
            
            {/* Title - enters from top with 3D rotation */}
            <h1 className="hero-title text-7xl md:text-8xl font-black text-white leading-none mb-8">
              CENTRALIZED
              <br />
              <span className="bg-gradient-to-r from-[#1C82AD] via-[#03C988] to-[#1C82AD] bg-clip-text text-transparent animate-gradient">
                AUTH SYSTEM
              </span>
            </h1>

            {/* Subtitle - enters from left */}
            <div className="hero-subtitle max-w-2xl mb-12">
              <p className="text-2xl text-[#03C988]/80 font-light leading-relaxed">
                A spatial interface for multi-tenant JWT authentication.
                <br />
                <span className="text-white/60">Built for developers who think in systems, not services.</span>
              </p>
            </div>

            {/* CTA - elastic entrance */}
            <div className="flex flex-col sm:flex-row gap-6 items-start">
              <Link
                to="/register-client"
                className="cta-primary magnetic-cta group relative px-10 py-5 bg-gradient-to-r from-[#1C82AD] to-[#03C988] text-white text-xl font-bold overflow-hidden"
              >
                <span className="relative z-10 flex items-center gap-3">
                  <HiArrowRight className="text-2xl" />
                  INITIALIZE APP
                </span>
                <div className="absolute inset-0 bg-white/20 transform -skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
              </Link>

              <Link
                to="/client-login"
                className="magnetic-cta px-10 py-5 border-2 border-[#03C988] text-[#03C988] hover:bg-[#03C988]/10 text-xl font-semibold transition-all group flex items-center gap-3"
              >
                <RiLockPasswordLine className="text-2xl group-hover:rotate-12 transition-transform" />
                CLIENT PORTAL
              </Link>

              <Link
                to="/integration-guide"
                className="magnetic-cta px-10 py-5 border-2 border-[#1C82AD]/50 text-[#1C82AD] hover:bg-[#1C82AD]/10 text-xl font-semibold transition-all"
              >
                EXPLORE API
              </Link>
            </div>
          </div>

          {/* Right: System status modules */}
          <div className="absolute right-16 top-1/3 hidden lg:block space-y-6">
            
            {/* Module 1: System Status */}
            <div className="stats-module will-change-transform relative overflow-hidden bg-[#0a1628]/60 backdrop-blur-sm border border-[#1C82AD]/20 p-6 w-80 cursor-default group">
              {/* Accent line */}
              <div className="accent-line absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-[#1C82AD] via-[#03C988] to-[#1C82AD]" />
              
              {/* Subtle technical grid overlay */}
              <div className="absolute inset-0 opacity-5" style={{
                backgroundImage: 'linear-gradient(#1C82AD 1px, transparent 1px), linear-gradient(90deg, #1C82AD 1px, transparent 1px)',
                backgroundSize: '20px 20px'
              }} />
              
              <div className="relative z-10 pl-4">
                <div className="text-[#03C988]/80 text-[10px] font-mono uppercase tracking-widest mb-3 font-semibold">SYSTEM STATUS</div>
                <div className="text-white text-4xl font-black tracking-tight mb-1">OPERATIONAL</div>
                <div className="h-px bg-gradient-to-r from-[#03C988]/40 to-transparent w-24 mt-3" />
              </div>
            </div>

            {/* Module 2: Latency */}
            <div className="stats-module will-change-transform relative overflow-hidden bg-[#0a1628]/60 backdrop-blur-sm border border-[#1C82AD]/20 p-6 w-80 cursor-default group">
              <div className="accent-line absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-[#1C82AD] via-[#03C988] to-[#1C82AD]" />
              
              <div className="absolute inset-0 opacity-5" style={{
                backgroundImage: 'linear-gradient(#1C82AD 1px, transparent 1px), linear-gradient(90deg, #1C82AD 1px, transparent 1px)',
                backgroundSize: '20px 20px'
              }} />
              
              <div className="relative z-10 pl-4">
                <div className="text-[#03C988]/80 text-[10px] font-mono uppercase tracking-widest mb-3 font-semibold">LATENCY</div>
                <div className="text-white text-4xl font-black tracking-tight mb-1">&lt; 50ms</div>
                <div className="text-[#03C988]/60 text-xs mt-2 font-mono">p95 response time</div>
              </div>
            </div>

            {/* Module 3: Architecture */}
            <div className="stats-module will-change-transform relative overflow-hidden bg-[#0a1628]/60 backdrop-blur-sm border border-[#1C82AD]/20 p-6 w-80 cursor-default group">
              <div className="accent-line absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-[#1C82AD] via-[#03C988] to-[#1C82AD]" />
              
              <div className="absolute inset-0 opacity-5" style={{
                backgroundImage: 'linear-gradient(#1C82AD 1px, transparent 1px), linear-gradient(90deg, #1C82AD 1px, transparent 1px)',
                backgroundSize: '20px 20px'
              }} />
              
              <div className="relative z-10 pl-4">
                <div className="text-[#03C988]/80 text-[10px] font-mono uppercase tracking-widest mb-3 font-semibold">ARCHITECTURE</div>
                <div className="text-white text-3xl font-black tracking-tight mb-1">STATELESS</div>
                <div className="text-[#03C988]/60 text-xs mt-2 font-mono">Zero-trust JWT model</div>
              </div>
            </div>

          </div>

        </div>

        {/* Scroll indicator - animated */}
        <div className="absolute bottom-12 left-1/2 -translate-x-1/2 text-[#03C988]/50 animate-bounce">
          <div className="text-center">
            <div className="text-sm font-mono mb-2">SCROLL TO EXPLORE</div>
            <HiArrowDown className="text-2xl mx-auto" />
          </div>
        </div>

      </section>

      {/* FEATURES ZONE - Non-grid asymmetric layout */}
      <section className="relative py-32 px-6">
        
        <div className="container mx-auto">
          
          {/* Section marker */}
          <div className="mb-20 max-w-3xl">
            <div className="text-[#1C82AD] font-mono text-sm mb-3">[ CORE CAPABILITIES ]</div>
            <h2 className="text-5xl font-bold text-white">
              Four pillars.
              <br />
              <span className="text-[#03C988]">Infinite scale.</span>
            </h2>
          </div>

          {/* Auto-rotating carousel */}
          <div className="carousel-container relative max-w-3xl mx-auto">
            
            {/* Cards wrapper */}
            <div className="relative min-h-[400px]">
            
            {/* Card 1 - Multi-Tenant JWT */}
            <div className="feature-card will-change-transform absolute inset-0 overflow-hidden bg-[#0d1b2a]/40 border border-[#1C82AD]/20 p-10 backdrop-blur-md transition-colors duration-300 hover:border-[#1C82AD]/40">
              {/* Subtle grid texture */}
              <div className="absolute inset-0 opacity-[0.03]" style={{
                backgroundImage: 'linear-gradient(#1C82AD 1px, transparent 1px), linear-gradient(90deg, #1C82AD 1px, transparent 1px)',
                backgroundSize: '24px 24px'
              }} />
              
              <div className="relative z-10">
                <div className="text-5xl mb-5 text-[#03C988]">
                  <RiLockPasswordLine />
                </div>
                <h3 className="text-2xl font-bold text-white mb-4">Multi-Tenant JWT</h3>
                <p className="text-[#03C988]/60 leading-relaxed text-[15px]">
                  Isolated client namespaces. Each application gets cryptographically signed tokens with zero cross-contamination.
                </p>
                <div className="mt-8 pt-6 border-t border-[#1C82AD]/10">
                  <div className="text-[#03C988]/80 font-mono text-xs">HS256 • Refresh rotation • Revocation</div>
                </div>
              </div>
            </div>

            {/* Card 2 - Instant Registration */}
            <div className="feature-card will-change-transform absolute inset-0 overflow-hidden bg-[#0d1b2a]/40 border border-[#1C82AD]/20 p-10 backdrop-blur-md transition-colors duration-300 hover:border-[#1C82AD]/40">
              <div className="absolute inset-0 opacity-[0.03]" style={{
                backgroundImage: 'linear-gradient(#1C82AD 1px, transparent 1px), linear-gradient(90deg, #1C82AD 1px, transparent 1px)',
                backgroundSize: '24px 24px'
              }} />
              
              <div className="relative z-10">
                <div className="text-5xl mb-5 text-[#03C988]">
                  <IoFlashOutline />
                </div>
                <h3 className="text-2xl font-bold text-white mb-4">Instant Registration</h3>
                <p className="text-[#03C988]/60 leading-relaxed text-[15px]">
                  Zero-friction onboarding. Submit app details, receive credentials instantly. No approval queues.
                </p>
                <div className="mt-8 pt-6 border-t border-[#1C82AD]/10">
                  <div className="text-[#03C988]/80 font-mono text-xs">Client ID • Secret • Instant provisioning</div>
                </div>
              </div>
            </div>

            {/* Card 3 - Token Lifecycle */}
            <div className="feature-card will-change-transform absolute inset-0 overflow-hidden bg-[#0d1b2a]/40 border border-[#1C82AD]/20 p-10 backdrop-blur-md transition-colors duration-300 hover:border-[#1C82AD]/40">
              <div className="absolute inset-0 opacity-[0.03]" style={{
                backgroundImage: 'linear-gradient(#1C82AD 1px, transparent 1px), linear-gradient(90deg, #1C82AD 1px, transparent 1px)',
                backgroundSize: '24px 24px'
              }} />
              
              <div className="relative z-10">
                <div className="text-5xl mb-5 text-[#03C988]">
                  <LuRefreshCw />
                </div>
                <h3 className="text-2xl font-bold text-white mb-4">Token Lifecycle</h3>
                <p className="text-[#03C988]/60 leading-relaxed text-[15px]">
                  Access + refresh token choreography. Automatic rotation, revocation endpoints, expiry management.
                </p>
                <div className="mt-8 pt-6 border-t border-[#1C82AD]/10">
                  <div className="text-[#03C988]/80 font-mono text-xs">15min access • 7day refresh • Auto-rotate</div>
                </div>
              </div>
            </div>

            {/* Card 4 - Zero Trust Security */}
            <div className="feature-card will-change-transform absolute inset-0 overflow-hidden bg-[#0d1b2a]/40 border border-[#1C82AD]/20 p-10 backdrop-blur-md transition-colors duration-300 hover:border-[#1C82AD]/40">
              <div className="absolute inset-0 opacity-[0.03]" style={{
                backgroundImage: 'linear-gradient(#1C82AD 1px, transparent 1px), linear-gradient(90deg, #1C82AD 1px, transparent 1px)',
                backgroundSize: '24px 24px'
              }} />
              
              <div className="relative z-10">
                <div className="text-5xl mb-5 text-[#03C988]">
                  <MdOutlineShield />
                </div>
                <h3 className="text-2xl font-bold text-white mb-4">Zero Trust Security</h3>
                <p className="text-[#03C988]/60 leading-relaxed text-[15px]">
                  Spring Security hardened. Role-based access. Encrypted secrets. Production-grade from day one.
                </p>
                <div className="mt-8 pt-6 border-t border-[#1C82AD]/10">
                  <div className="text-[#03C988]/80 font-mono text-xs">BCrypt • RBAC • CORS configured</div>
                </div>
              </div>
            </div>
            
            </div>
            
            {/* Carousel indicators */}
            <div className="flex justify-center gap-3 mt-10">
              <button className="carousel-dot w-2.5 h-2.5 rounded-full transition-all duration-300 cursor-pointer border-none outline-none" aria-label="Slide 1" />
              <button className="carousel-dot w-2.5 h-2.5 rounded-full transition-all duration-300 cursor-pointer border-none outline-none" aria-label="Slide 2" />
              <button className="carousel-dot w-2.5 h-2.5 rounded-full transition-all duration-300 cursor-pointer border-none outline-none" aria-label="Slide 3" />
              <button className="carousel-dot w-2.5 h-2.5 rounded-full transition-all duration-300 cursor-pointer border-none outline-none" aria-label="Slide 4" />
            </div>

          </div>

        </div>
      </section>

      {/* INTEGRATION ZONE - Terminal aesthetic */}
      <section className="relative py-32 px-6 bg-gradient-to-b from-transparent via-[#00337C]/30 to-transparent">
        
        <div className="container mx-auto max-w-5xl">
          
          <div className="text-center mb-16">
            <div className="text-[#1C82AD] font-mono text-sm mb-3">[ INTEGRATION ]</div>
            <h2 className="text-5xl font-bold text-white">
              Four endpoints.
              <br />
              <span className="text-[#03C988]">Complete auth system.</span>
            </h2>
          </div>

          {/* Terminal-style code preview */}
          <div 
            ref={terminalRef}
            className="bg-[#0a0a0a] border-2 border-[#1C82AD]/40 shadow-2xl shadow-[#1C82AD]/20 overflow-hidden"
          >
            {/* Terminal header */}
            <div className="bg-[#1C82AD]/20 px-6 py-3 border-b border-[#1C82AD]/30 flex items-center justify-between">
              <div className="flex gap-2">
                <div className="w-3 h-3 rounded-full bg-red-500" />
                <div className="w-3 h-3 rounded-full bg-yellow-500" />
                <div className="w-3 h-3 rounded-full bg-green-500" />
              </div>
              <div className="text-[#03C988] font-mono text-sm">api-integration.sh</div>
            </div>

            {/* Terminal content */}
            <div className="p-8 font-mono text-sm">
              <div className="text-[#03C988] mb-6">$ curl -X POST https://auth-api.io/api/auth/login</div>
              
              <div className="space-y-3 text-[#1C82AD]">
                <div className="flex items-center gap-2"><span className="text-white/50">//</span> <HiArrowRight /> Login</div>
                <div className="flex items-center gap-2"><span className="text-white/50">//</span> <HiArrowRight /> Register</div>
                <div className="flex items-center gap-2"><span className="text-white/50">//</span> <HiArrowRight /> Refresh token</div>
                <div className="flex items-center gap-2"><span className="text-white/50">//</span> <HiArrowRight /> Logout (revoke)</div>
              </div>

              <div className="mt-8 pt-6 border-t border-[#1C82AD]/20">
                <div className="text-[#03C988] flex items-center gap-2">
                  <HiArrowRight /> Full documentation available in integration guide
                </div>
              </div>
            </div>
          </div>

          {/* Quick action */}
          <div className="mt-12 text-center">
            <Link
              to="/integration-guide"
              className="inline-block px-8 py-4 bg-[#00337C] hover:bg-[#1C82AD] border border-[#1C82AD]/50 text-white font-semibold transition-all flex items-center gap-2 justify-center"
            >
              VIEW COMPLETE API REFERENCE <HiArrowRight />
            </Link>
          </div>

        </div>
      </section>

      {/* FINAL CTA - Spatial emphasis */}
      <section className="relative py-40 px-6">
        
        <div className="container mx-auto max-w-4xl text-center">
          
          <div className="relative">
            
            {/* Background glow */}
            <div className="absolute inset-0 bg-gradient-to-r from-[#1C82AD]/20 to-[#03C988]/20 blur-3xl" />

            <div className="relative z-10">
              <h2 className="text-6xl md:text-7xl font-black text-white mb-8 leading-tight">
                READY TO
                <br />
                <span className="bg-gradient-to-r from-[#1C82AD] to-[#03C988] bg-clip-text text-transparent">
                  INTEGRATE?
                </span>
              </h2>

              <p className="text-xl text-[#03C988]/70 mb-12 max-w-2xl mx-auto">
                Register your application in under 60 seconds.
                <br />
                Start authenticating users immediately.
              </p>

              <Link
                to="/register-client"
                className="inline-block px-16 py-6 bg-gradient-to-r from-[#1C82AD] to-[#03C988] text-white text-2xl font-bold hover:scale-105 transition-transform shadow-2xl shadow-[#1C82AD]/30 flex items-center gap-2"
              >
                INITIALIZE NOW <HiArrowRight />
              </Link>
            </div>

          </div>

        </div>
      </section>

      {/* Footer marker */}
      <footer className="relative py-12 border-t border-[#1C82AD]/20">
        <div className="container mx-auto px-6">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6 text-[#03C988]/50 text-sm font-mono">
            <div>AUTHSERVICE © 2026</div>
            <div className="flex gap-8">
              <Link to="/integration-guide" className="hover:text-[#03C988] transition-colors">API DOCS</Link>
              <Link to="/token-playground" className="hover:text-[#03C988] transition-colors">JWT PLAYGROUND</Link>
            </div>
          </div>
        </div>
      </footer>

    </div>
  );
}
