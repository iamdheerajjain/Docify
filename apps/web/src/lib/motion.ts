import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { Flip } from 'gsap/Flip';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';

if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
  gsap.registerPlugin(ScrollTrigger, SplitText, Flip, useGSAP);
} else {
  gsap.registerPlugin(SplitText, Flip, useGSAP);
}

export const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

export const MOTION_EASE = {
  enter: 'power3.out',
  hero: 'power4.out',
  move: 'power2.inOut',
  pop: 'power3.out',
  scrub: 'none',
} as const;

export const MOTION_DURATION = {
  fast: 0.2,
  base: 0.45,
  hero: 0.72,
  reduced: 0.16,
} as const;

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

export function canRunScrollTrigger(): boolean {
  return typeof window !== 'undefined' && typeof window.matchMedia === 'function';
}

export { Flip, gsap, ScrollTrigger, SplitText, useGSAP };
