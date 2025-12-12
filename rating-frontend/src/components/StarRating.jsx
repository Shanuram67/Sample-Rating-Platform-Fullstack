// src/components/StarRating.jsx
import React from 'react';

/**
 * StarRating
 * props:
 *  - value: number (average rating or user's rating)
 *  - size: number (pixel size, default 18)
 *  - readOnly: bool (if true, clicking disabled)
 *  - onChange: function(newRating) (optional, when interactive)
 *  - showCount: optional number/text to show beside stars
 */
export default function StarRating({ value = 0, size = 18, readOnly = true, onChange, showCount }) {
  const full = Math.floor(value || 0);
  const decimal = (value || 0) - full;

  const getStarType = (index) => {
    if (index <= full) return 'full';
    if (index === full + 1 && decimal >= 0.25) {
      if (decimal >= 0.75) return 'full';
      return 'half';
    }
    return 'empty';
  };

  const handleClick = (n) => {
    if (readOnly) return;
    if (typeof onChange === 'function') onChange(n);
  };

  const starEls = [1,2,3,4,5].map(i => {
    const t = getStarType(i);
    // SVG fill handling: full = yellow fill, half = gradient fill, empty = none
    return (
      <button
        key={i}
        type="button"
        onClick={() => handleClick(i)}
        className={`p-0 m-0 border-0 bg-transparent ${!readOnly ? 'cursor-pointer' : ''}`}
        aria-label={`${i} star`}
        title={`${i} star`}
      >
        <svg width={size} height={size} viewBox="0 0 24 24" fill={t === 'full' ? '#F59E0B' : 'none'} stroke="#F59E0B" strokeWidth="1" xmlns="http://www.w3.org/2000/svg">
          {t === 'half' ? (
            <>
              <defs>
                <linearGradient id={`halfGrad${i}`} x1="0" x2="1">
                  <stop offset="50%" stopColor="#F59E0B" />
                  <stop offset="50%" stopColor="transparent" />
                </linearGradient>
              </defs>
              <path fill={`url(#halfGrad${i})`} d="M12 .587l3.668 7.431 8.2 1.193-5.934 5.787 1.402 8.17L12 18.896l-7.336 3.879 1.402-8.17L.132 9.211l8.2-1.193z" />
            </>
          ) : (
            <path d="M12 .587l3.668 7.431 8.2 1.193-5.934 5.787 1.402 8.17L12 18.896l-7.336 3.879 1.402-8.17L.132 9.211l8.2-1.193z" />
          )}
        </svg>
      </button>
    );
  });

  return (
    <div className="inline-flex items-center gap-2">
      <div className="inline-flex items-center gap-1">{starEls}</div>
      {showCount !== undefined && (
        <span className="text-sm text-gray-600 ml-1">({showCount})</span>
      )}
    </div>
  );
}
