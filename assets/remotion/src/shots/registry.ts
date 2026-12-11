import React from 'react';
import { BlurSlide } from './BlurSlide';
import { TypeFlyin } from './TypeFlyin';
import { CardStack } from './CardStack';
import { ReticleLock } from './ReticleLock';
import { SpotlightSweep } from './SpotlightSweep';
import { BrandFrameSnap } from './BrandFrameSnap';

// Map library slugs (references/shot-library.md) to components.
// To use a new recipe: add a component and register its slug here.
export const REGISTRY: Record<string, React.FC<any>> = {
  'blur-slide': BlurSlide,
  'assemble-then-type-flyin': TypeFlyin,
  'card-stack': CardStack,
  'fui-hud-moves': ReticleLock,
  'spotlight-sweep': SpotlightSweep,
  'brand-frame-snap': BrandFrameSnap,
};
