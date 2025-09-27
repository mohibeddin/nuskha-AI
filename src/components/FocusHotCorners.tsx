import React, { useEffect, useState } from 'react';

/**
 * @component FocusHotCorners
 * @description Renders invisible corner areas to toggle focus mode with a simultaneous tap gesture.
 * This is a more reliable alternative to double-tap on mobile devices.
 * @param {object} props
 * @param {() => void} props.onToggle - Function to call when the gesture is detected.
 * @param {boolean} [props.enabled=true] - Whether the component is active.
 */
export const FocusHotCorners: React.FC<{ onToggle: () => void; enabled?: boolean }> = ({ onToggle, enabled = true }) => {
  const [isTouchDevice, setIsTouchDevice] = useState(false);
  
  useEffect(() => {
    // This check ensures matchMedia is not called on the server side if this were ever to run there.
    setIsTouchDevice(typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches);
  }, []);
  
  useEffect(() => {
    if (!enabled || !isTouchDevice) return;

    const MAX_DELAY_MS = 240; // Maximum time difference between the two taps in milliseconds
    let leftTapTime = 0;
    let rightTapTime = 0;

    const handleTap = (side: 'left' | 'right') => {
      const now = performance.now();
      if (side === 'left') {
        leftTapTime = now;
      } else {
        rightTapTime = now;
      }

      // If both corners have been tapped within the allowed delay
      if (leftTapTime > 0 && rightTapTime > 0 && Math.abs(leftTapTime - rightTapTime) <= MAX_DELAY_MS) {
        // Reset timestamps immediately to prevent re-triggering from the same multi-touch gesture
        leftTapTime = 0;
        rightTapTime = 0;
        onToggle();
      }
    };

    const options: AddEventListenerOptions = { passive: false }; // passive: false to allow preventDefault
    const leftCorner = document.getElementById('focus-hot-corner-left');
    const rightCorner = document.getElementById('focus-hot-corner-right');

    const handleLeftTap = (e: Event) => { e.preventDefault(); handleTap('left'); };
    const handleRightTap = (e: Event) => { e.preventDefault(); handleTap('right'); };

    leftCorner?.addEventListener('pointerdown', handleLeftTap, options);
    rightCorner?.addEventListener('pointerdown', handleRightTap, options);

    return () => {
      leftCorner?.removeEventListener('pointerdown', handleLeftTap);
      rightCorner?.removeEventListener('pointerdown', handleRightTap);
    };
  }, [onToggle, enabled, isTouchDevice]);

  if (!enabled || !isTouchDevice) {
    return null;
  }

  return (
    // The container is fixed and covers the bottom of the screen, but doesn't capture pointer events.
    <div className="fixed bottom-0 inset-x-0 h-24 z-30 pointer-events-none select-none" aria-hidden="true">
      {/* The corners themselves capture pointer events. They are larger for easier tapping. */}
      <div id="focus-hot-corner-left" className="absolute left-0 bottom-0 w-24 h-24 pointer-events-auto hot-corner" />
      <div id="focus-hot-corner-right" className="absolute right-0 bottom-0 w-24 h-24 pointer-events-auto hot-corner" />
    </div>
  );
};
