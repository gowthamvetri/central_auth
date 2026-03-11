import { NavLink } from 'react-router-dom';
import { useEffect, useRef } from 'react';
import { createMagneticEffect } from '../motion/orchestrator';

/**
 * EXPERIMENTAL NAV SYSTEM
 * 
 * Floating, minimal, motion-responsive.
 * Navigation is spatial, not hierarchical.
 * 
 * UX Philosophy:
 * - Appears when needed (scroll-aware)
 * - Magnetic interaction on hover
 * - Portal-style labeling (not "menu items")
 */
export default function Navbar() {
  const navRef = useRef();
  const linksRef = useRef([]);

  // Magnetic effect on nav links
  useEffect(() => {
    const cleanupFunctions = linksRef.current
      .filter(Boolean)
      .map(link => createMagneticEffect(link, 0.15));

    return () => cleanupFunctions.forEach(fn => fn?.());
  }, []);

  return (
    <nav
      ref={navRef}
      className="fixed top-6 left-1/2 -translate-x-1/2 z-[1000] glass px-8 py-4 backdrop-blur-xl"
      style={{
        background: 'rgba(19, 0, 90, 0.7)',
        border: '1px solid rgba(28, 130, 173, 0.3)',
        boxShadow: '0 0 30px rgba(28, 130, 173, 0.2)',
      }}
    >
      <div className="flex items-center gap-8">
        
        {/* Logo mark - minimal */}
        <NavLink to="/" className="flex items-center gap-2 group">
          <div className="w-8 h-8 bg-gradient-to-br from-[#1C82AD] to-[#03C988] flex items-center justify-center font-bold text-white text-sm">
            A
          </div>
          <div className="text-white font-bold text-sm tracking-wider">
            AUTH<span className="text-[#03C988]">.</span>
          </div>
        </NavLink>

        {/* Portal links */}
        <div className="flex items-center gap-6">
          
          <NavLink
            to="/"
            ref={el => linksRef.current[0] = el}
            className={({ isActive }) =>
              `text-sm font-semibold transition-all ${
                isActive
                  ? 'text-[#03C988]'
                  : 'text-white/60 hover:text-white'
              }`
            }
          >
            INDEX
          </NavLink>

          <NavLink
            to="/register-client"
            ref={el => linksRef.current[1] = el}
            className={({ isActive }) =>
              `text-sm font-semibold transition-all ${
                isActive
                  ? 'text-[#03C988]'
                  : 'text-white/60 hover:text-white'
              }`
            }
          >
            REGISTER
          </NavLink>

          <NavLink
            to="/client-login"
            ref={el => linksRef.current[2] = el}
            className={({ isActive }) =>
              `text-sm font-semibold transition-all ${
                isActive
                  ? 'text-[#03C988]'
                  : 'text-white/60 hover:text-white'
              }`
            }
          >
            CLIENT LOGIN
          </NavLink>

          <NavLink
            to="/integration-guide"
            ref={el => linksRef.current[3] = el}
            className={({ isActive }) =>
              `text-sm font-semibold transition-all ${
                isActive
                  ? 'text-[#03C988]'
                  : 'text-white/60 hover:text-white'
              }`
            }
          >
            API
          </NavLink>

          <NavLink
            to="/token-playground"
            ref={el => linksRef.current[4] = el}
            className={({ isActive }) =>
              `text-sm font-semibold transition-all ${
                isActive
                  ? 'text-[#03C988]'
                  : 'text-white/60 hover:text-white'
              }`
            }
          >
            JWT LAB
          </NavLink>

        </div>

        {/* Status indicator - live system */}
        <div className="flex items-center gap-2 ml-4 pl-4 border-l border-[#1C82AD]/30">
          <div className="w-2 h-2 bg-[#03C988] rounded-full animate-pulse" />
          <span className="text-[#03C988] text-xs font-mono">ONLINE</span>
        </div>

      </div>
    </nav>
  );
}
