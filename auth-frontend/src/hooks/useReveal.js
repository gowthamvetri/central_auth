import { useEffect, useRef } from 'react';
import gsap from 'gsap';

/**
 * useReveal - GSAP animation hook for element entrance animations
 * 
 * Provides professional, subtle reveal animations for elements.
 * Respects prefers-reduced-motion for accessibility.
 * 
 * @param {Object} options - Animation configuration
 * @param {string} options.direction - Animation direction: 'up', 'down', 'left', 'right', 'fade'
 * @param {number} options.duration - Animation duration in seconds (default: 0.4)
 * @param {number} options.delay - Animation delay in seconds (default: 0)
 * @param {number} options.distance - Distance to move in pixels (default: 30)
 * @param {string} options.ease - GSAP easing function (default: 'power2.out')
 * @param {boolean} options.stagger - Enable stagger for children (default: false)
 * @param {number} options.staggerDelay - Delay between staggered elements (default: 0.1)
 * 
 * @returns {React.RefObject} - Ref to attach to the element
 * 
 * @example
 * const heroRef = useReveal({ direction: 'up', duration: 0.6 });
 * return <div ref={heroRef}>Content</div>;
 */
export function useReveal({
  direction = 'fade',
  duration = 0.4,
  delay = 0,
  distance = 30,
  ease = 'power2.out',
  stagger = false,
  staggerDelay = 0.1
} = {}) {
  const ref = useRef(null);

  useEffect(() => {
    if (!ref.current) return;

    // Check for reduced motion preference
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    
    if (prefersReducedMotion) {
      // Skip animations for accessibility
      gsap.set(ref.current, { opacity: 1, x: 0, y: 0 });
      return;
    }

    // Initial state based on direction
    const initial = { opacity: 0 };
    const animate = { opacity: 1, duration, delay, ease };

    switch (direction) {
      case 'up':
        initial.y = distance;
        animate.y = 0;
        break;
      case 'down':
        initial.y = -distance;
        animate.y = 0;
        break;
      case 'left':
        initial.x = distance;
        animate.x = 0;
        break;
      case 'right':
        initial.x = -distance;
        animate.x = 0;
        break;
      case 'fade':
      default:
        // Only opacity change
        break;
    }

    // Set initial state
    gsap.set(ref.current, initial);

    // Animate with stagger if enabled
    if (stagger && ref.current.children.length > 0) {
      gsap.to(ref.current.children, {
        ...animate,
        stagger: staggerDelay
      });
    } else {
      gsap.to(ref.current, animate);
    }
  }, [direction, duration, delay, distance, ease, stagger, staggerDelay]);

  return ref;
}

/**
 * useScaleIn - Scale-based entrance animation
 * Perfect for buttons, cards, or emphasizing elements
 */
export function useScaleIn({ duration = 0.3, delay = 0, from = 0.9 } = {}) {
  const ref = useRef(null);

  useEffect(() => {
    if (!ref.current) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    
    if (prefersReducedMotion) {
      gsap.set(ref.current, { opacity: 1, scale: 1 });
      return;
    }

    gsap.fromTo(
      ref.current,
      { opacity: 0, scale: from },
      { opacity: 1, scale: 1, duration, delay, ease: 'back.out(1.2)' }
    );
  }, [duration, delay, from]);

  return ref;
}

/**
 * usePulse - Subtle attention-grabbing pulse animation
 * Use sparingly for CTAs or status indicators
 */
export function usePulse({ scale = 1.05, duration = 1.5, repeat = -1 } = {}) {
  const ref = useRef(null);

  useEffect(() => {
    if (!ref.current) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    gsap.to(ref.current, {
      scale,
      duration,
      repeat,
      yoyo: true,
      ease: 'power1.inOut'
    });
  }, [scale, duration, repeat]);

  return ref;
}

/**
 * useSuccessFeedback - Green flash animation for success states
 * Perfect for copy-to-clipboard, save confirmations, etc.
 */
export function useSuccessFeedback() {
  const ref = useRef(null);

  const trigger = () => {
    if (!ref.current) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    
    if (prefersReducedMotion) {
      // Just change color briefly without animation
      ref.current.style.backgroundColor = 'rgb(34, 197, 94)';
      setTimeout(() => {
        ref.current.style.backgroundColor = '';
      }, 500);
      return;
    }

    // Subtle green flash
    gsap.fromTo(
      ref.current,
      { backgroundColor: 'rgb(34, 197, 94)', scale: 1 },
      { 
        backgroundColor: 'transparent', 
        scale: 1.02,
        duration: 0.3, 
        ease: 'power2.out',
        onComplete: () => {
          gsap.to(ref.current, { scale: 1, duration: 0.2 });
        }
      }
    );
  };

  return [ref, trigger];
}

/**
 * useErrorFeedback - Red flash animation for error states
 * For validation errors, failed actions, etc.
 */
export function useErrorFeedback() {
  const ref = useRef(null);

  const trigger = () => {
    if (!ref.current) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    
    if (prefersReducedMotion) {
      ref.current.style.backgroundColor = 'rgb(239, 68, 68)';
      setTimeout(() => {
        ref.current.style.backgroundColor = '';
      }, 500);
      return;
    }

    // Shake + red flash
    gsap.fromTo(
      ref.current,
      { x: -5, backgroundColor: 'rgb(239, 68, 68)' },
      {
        x: 5,
        repeat: 2,
        yoyo: true,
        duration: 0.1,
        ease: 'power2.inOut',
        onComplete: () => {
          gsap.to(ref.current, { 
            x: 0, 
            backgroundColor: 'transparent',
            duration: 0.3 
          });
        }
      }
    );
  };

  return [ref, trigger];
}
