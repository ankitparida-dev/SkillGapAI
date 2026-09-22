import React from 'react';

/**
 * Base skeleton block.
 * Props:
 *   - className: override width/height/rounding
 *   - circle: render as a circle
 */
export default function Skeleton({ className = '', circle = false }) {
  return (
    <div
      className={`skeleton ${circle ? 'rounded-full' : 'rounded-md'} ${className}`}
      aria-hidden="true"
    />
  );
}