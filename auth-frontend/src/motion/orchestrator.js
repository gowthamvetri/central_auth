import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * MOTION ORCHESTRATOR
 * 
 * Central nervous system for all page-level animations.
 * Manages timelines, scroll-driven sequences, and spatial transitions.
 * 
 * Philosophy:
 * - Motion reveals intent
 * - Physics creates believability
 * - Choreography beats decoration
 */

// Detect reduced motion preference
const prefersReducedMotion = () => {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
};

/**
 * Create entrance timeline with staggered orchestration
 * Used for page load sequences
 */
export const createEntranceTimeline = (elements, options = {}) => {
  if (prefersReducedMotion()) {
    return gsap.timeline();
  }

  const defaults = {
    stagger: 0.08,
    duration: 0.8,
    ease: 'power3.out',
    clearProps: 'all',
  };

  const config = { ...defaults, ...options };

  const tl = gsap.timeline({
    defaults: {
      duration: config.duration,
      ease: config.ease,
    },
  });

  return tl.fromTo(
    elements,
    {
      opacity: 0,
      y: 60,
      scale: 0.95,
    },
    {
      opacity: 1,
      y: 0,
      scale: 1,
      stagger: config.stagger,
      clearProps: config.clearProps,
    }
  );
};

/**
 * Parallax depth system
 * Creates z-axis illusion through differential scroll speeds
 */
export const createParallaxLayer = (element, speed = 0.5) => {
  if (prefersReducedMotion()) return;

  return ScrollTrigger.create({
    trigger: element,
    start: 'top bottom',
    end: 'bottom top',
    scrub: true,
    onUpdate: (self) => {
      const yPos = -(self.progress - 0.5) * 100 * speed;
      gsap.set(element, { y: yPos });
    },
  });
};

/**
 * Floating animation system
 * Continuous subtle motion for ambient life
 */
export const createFloatingAnimation = (element, options = {}) => {
  if (prefersReducedMotion()) return;

  const defaults = {
    duration: 3,
    yoyo: true,
    repeat: -1,
    ease: 'sine.inOut',
    y: -15,
    x: 10,
    rotation: 2,
  };

  const config = { ...defaults, ...options };

  return gsap.to(element, {
    y: config.y,
    x: config.x,
    rotation: config.rotation,
    duration: config.duration,
    yoyo: config.yoyo,
    repeat: config.repeat,
    ease: config.ease,
  });
};

/**
 * Magnetic hover effect
 * Elements respond to cursor proximity
 */
export const createMagneticEffect = (element, strength = 0.3) => {
  if (prefersReducedMotion()) return;

  const handleMouseMove = (e) => {
    const rect = element.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    const deltaX = (e.clientX - centerX) * strength;
    const deltaY = (e.clientY - centerY) * strength;

    gsap.to(element, {
      x: deltaX,
      y: deltaY,
      duration: 0.3,
      ease: 'power2.out',
    });
  };

  const handleMouseLeave = () => {
    gsap.to(element, {
      x: 0,
      y: 0,
      duration: 0.5,
      ease: 'elastic.out(1, 0.5)',
    });
  };

  element.addEventListener('mousemove', handleMouseMove);
  element.addEventListener('mouseleave', handleMouseLeave);

  return () => {
    element.removeEventListener('mousemove', handleMouseMove);
    element.removeEventListener('mouseleave', handleMouseLeave);
  };
};

/**
 * Scroll reveal with pinning
 * Locks element in place while animating through stages
 */
export const createScrollReveal = (element, options = {}) => {
  if (prefersReducedMotion()) {
    return gsap.timeline();
  }

  const defaults = {
    start: 'top center',
    end: 'bottom center',
    scrub: 1,
    markers: false,
  };

  const config = { ...defaults, ...options };

  return ScrollTrigger.create({
    trigger: element,
    start: config.start,
    end: config.end,
    scrub: config.scrub,
    markers: config.markers,
    animation: gsap.fromTo(
      element,
      {
        opacity: 0,
        scale: 0.8,
        y: 100,
      },
      {
        opacity: 1,
        scale: 1,
        y: 0,
        ease: 'power2.out',
      }
    ),
  });
};

/**
 * Text split and stagger animation
 * Reveals text character by character or word by word
 */
export const animateTextReveal = (element, options = {}) => {
  if (prefersReducedMotion()) {
    return gsap.timeline();
  }

  const defaults = {
    splitBy: 'chars', // 'chars', 'words', or 'lines'
    stagger: 0.03,
    duration: 0.6,
    ease: 'power3.out',
  };

  const config = { ...defaults, ...options };

  // Simple split without SplitText plugin
  const text = element.textContent;
  element.innerHTML = '';

  const splitText = config.splitBy === 'chars' 
    ? text.split('')
    : text.split(' ');

  splitText.forEach((char, i) => {
    const span = document.createElement('span');
    span.textContent = char + (config.splitBy === 'words' && i < splitText.length - 1 ? ' ' : '');
    span.style.display = 'inline-block';
    element.appendChild(span);
  });

  const chars = element.querySelectorAll('span');

  return gsap.fromTo(
    chars,
    {
      opacity: 0,
      y: 20,
      rotationX: -90,
    },
    {
      opacity: 1,
      y: 0,
      rotationX: 0,
      stagger: config.stagger,
      duration: config.duration,
      ease: config.ease,
    }
  );
};

/**
 * Morph between states
 * Smooth state transitions for UI components
 */
export const createMorphTransition = (element, toState, options = {}) => {
  if (prefersReducedMotion()) {
    return gsap.to(element, toState);
  }

  const defaults = {
    duration: 0.6,
    ease: 'power2.inOut',
  };

  const config = { ...defaults, ...options };

  return gsap.to(element, {
    ...toState,
    duration: config.duration,
    ease: config.ease,
  });
};

/**
 * Kill all animations on element
 */
export const killAnimations = (element) => {
  gsap.killTweensOf(element);
  ScrollTrigger.getAll().forEach(st => {
    if (st.trigger === element) st.kill();
  });
};

/**
 * Global animation cleanup
 */
export const cleanupAllAnimations = () => {
  gsap.killTweensOf('*');
  ScrollTrigger.getAll().forEach(st => st.kill());
};
