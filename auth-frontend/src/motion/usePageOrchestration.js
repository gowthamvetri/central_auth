import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * usePageOrchestration Hook
 * 
 * Manages complex page-level animation sequences.
 * Handles entrance, scroll-driven reveals, and cleanup.
 * 
 * Returns refs for different animation zones.
 */

export const usePageOrchestration = (config = {}) => {
  const contextRef = useRef();
  const timelineRef = useRef();

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Store context for cleanup
    });

    contextRef.current = ctx;

    return () => {
      ctx.revert();
      ScrollTrigger.getAll().forEach(st => st.kill());
    };
  }, []);

  return {
    context: contextRef.current,
    timeline: timelineRef.current,
  };
};

/**
 * useScrollOrchestration
 * 
 * Creates scroll-driven animation sequences.
 * Returns controller for manual triggering if needed.
 */
export const useScrollOrchestration = (triggerRef, animations) => {
  const scrollTriggerRef = useRef();

  useEffect(() => {
    if (!triggerRef.current) return;

    const ctx = gsap.context(() => {
      scrollTriggerRef.current = ScrollTrigger.create({
        trigger: triggerRef.current,
        start: 'top center',
        end: 'bottom center',
        onEnter: () => animations.onEnter?.(),
        onLeave: () => animations.onLeave?.(),
        onEnterBack: () => animations.onEnterBack?.(),
        onLeaveBack: () => animations.onLeaveBack?.(),
      });
    });

    return () => {
      ctx.revert();
      scrollTriggerRef.current?.kill();
    };
  }, [triggerRef, animations]);

  return scrollTriggerRef;
};

/**
 * useParallax
 * 
 * Simple parallax hook for individual elements
 */
export const useParallax = (speed = 0.5) => {
  const elementRef = useRef();

  useEffect(() => {
    if (!elementRef.current) return;

    const ctx = gsap.context(() => {
      gsap.to(elementRef.current, {
        yPercent: -50 * speed,
        ease: 'none',
        scrollTrigger: {
          trigger: elementRef.current,
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
        },
      });
    });

    return () => ctx.revert();
  }, [speed]);

  return elementRef;
};
