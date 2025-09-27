import React, { useState, useEffect, useRef } from 'react';
import { PageLoader } from './PageLoader';
import { ErrorDisplay } from './ErrorDisplay';
import type { SwipeDirection, Riwayah } from '../types';

const getDistance = (touches: TouchList | React.TouchList) => {
    return Math.sqrt(
        Math.pow(touches[0].clientX - touches[1].clientX, 2) +
        Math.pow(touches[0].clientY - touches[1].clientY, 2)
    );
};

const getMidpoint = (touches: TouchList | React.TouchList) => {
    return {
        x: (touches[0].clientX + touches[1].clientX) / 2,
        y: (touches[0].clientY + touches[1].clientY) / 2,
    };
};

export const ZoomableImage: React.FC<{
    imageUrl: string;
    prevPageUrl: string;
    nextPageUrl: string;
    altText: string;
    isLoading: boolean;
    hasError: boolean;
    onLoad: () => void;
    onError: () => void;
    onSwipeLeft: () => void;
    onSwipeRight: () => void;
    onSwipeUp: () => void;
    onSwipeDown: () => void;
    isPageEven: boolean;
    swipeDirection: SwipeDirection;
    currentPage: number;
    riwayah: Riwayah;
    isFullScreenEnabled: boolean;
    onLongPress: () => void; // Replaces onToggleFullScreen
    onLongPressInFocusMode: () => void; // New prop for focus mode
    onRetry: () => void;
    onToggleFocusMode: () => void;
    isFocusModeActive: boolean;
    onScrollChange?: (scrollTop: number) => void;
    initialScrollTop?: number;
}> = ({
    imageUrl, prevPageUrl, nextPageUrl, altText, isLoading, hasError, onLoad, onError,
    onSwipeLeft, onSwipeRight, onSwipeUp, onSwipeDown,
    isPageEven, swipeDirection, currentPage, riwayah,
    isFullScreenEnabled, onLongPress, onLongPressInFocusMode, onRetry, onToggleFocusMode, isFocusModeActive,
    onScrollChange, initialScrollTop
}) => {
    const baseScale = 1;
    
    const [transform, setTransform] = useState({ scale: baseScale, x: 0, y: 0 });
    const containerRef = useRef<HTMLDivElement>(null);
    const [isSpacePressed, setIsSpacePressed] = useState(false);

    const [isDesktop, setIsDesktop] = useState(window.innerWidth >= 900);

    useEffect(() => {
        const handleResize = () => setIsDesktop(window.innerWidth >= 900);
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    const isScrollMode = isFocusModeActive;
    
    const interactionState = useRef({
        isInteracting: false,
        isPanning: false,
        lastTap: 0,
        touchStartPos: { x: 0, y: 0 },
        mouseStartPos: { x: 0, y: 0 },
        startDistance: 0,
        startMidpoint: { x: 0, y: 0 },
        startTransform: { scale: 1, x: 0, y: 0 },
        longPressTimeout: null as number | null,
        isLongPress: false,
    }).current;
    
    // Reset states on page change or when entering/exiting scroll mode
    useEffect(() => {
        if (isScrollMode) {
            setTransform({ scale: 1, x: 0, y: 0 });
            if (containerRef.current) {
                if (initialScrollTop != null) {
                    containerRef.current.scrollTop = initialScrollTop;
                } else {
                    containerRef.current.scrollTop = 0;
                }
            }
        } else {
            setTransform({ scale: baseScale, x: 0, y: 0 });
        }
        interactionState.isInteracting = false;
        interactionState.isPanning = false;
    }, [imageUrl, currentPage, riwayah, isScrollMode, initialScrollTop]);
    
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.code === 'Space') {
                const target = e.target as HTMLElement;
                if (
                    target.tagName !== 'INPUT' &&
                    target.tagName !== 'TEXTAREA' &&
                    !target.isContentEditable
                ) {
                    e.preventDefault();
                }
                setIsSpacePressed(true);
            }
        };
        const handleKeyUp = (e: KeyboardEvent) => {
            if (e.code === 'Space') {
                setIsSpacePressed(false);
            }
        };
        
        window.addEventListener('keydown', handleKeyDown);
        window.addEventListener('keyup', handleKeyUp);
        
        return () => {
            window.removeEventListener('keydown', handleKeyDown);
            window.removeEventListener('keyup', handleKeyUp);
        };
    }, []);

    const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
        if (isScrollMode) return;
    
        e.preventDefault();
    
        const container = containerRef.current;
        if (!container) return;
        const rect = container.getBoundingClientRect();
        const zoomIntensity = 0.1;
        const delta = e.deltaY > 0 ? -1 : 1; // wheel up: zoom in, wheel down: zoom out
    
        setTransform(prev => {
            const newScale = Math.max(baseScale, prev.scale + delta * zoomIntensity * prev.scale);
            
            if (Math.abs(newScale - prev.scale) < 0.001) return prev; // No significant change
    
            if (newScale <= baseScale) {
                return { scale: baseScale, x: 0, y: 0 };
            }
    
            const mouseX = e.clientX - rect.left;
            const mouseY = e.clientY - rect.top;
    
            // Calculate the point on the image under the mouse cursor before zoom
            const imagePointX = (mouseX - prev.x) / prev.scale;
            const imagePointY = (mouseY - prev.y) / prev.scale;
    
            // Calculate the new translation to keep the same point under the cursor after zoom
            const newX = mouseX - imagePointX * newScale;
            const newY = mouseY - imagePointY * newScale;
    
            // Snap to bounds to prevent over-panning
            const overpanX = (rect.width * newScale - rect.width) / 2;
            const overpanY = (rect.height * newScale - rect.height) / 2;
            
            const boundedX = Math.max(-overpanX, Math.min(overpanX, newX));
            const boundedY = Math.max(-overpanY, Math.min(overpanY, newY));
    
            return { scale: newScale, x: boundedX, y: boundedY };
        });
    };

    const snapToBounds = () => {
        setTransform(prev => {
            if (prev.scale <= baseScale) {
              return { scale: baseScale, x: 0, y: 0 };
            }
            const container = containerRef.current;
            if (container) {
              const rect = container.getBoundingClientRect();
              const overpanX = (rect.width * prev.scale - rect.width) / 2;
              const overpanY = (rect.height * prev.scale - rect.height) / 2;
    
              return {
                ...prev,
                x: Math.max(-overpanX, Math.min(overpanX, prev.x)),
                y: Math.max(-overpanY, Math.min(overpanY, prev.y)),
              };
            }
            return prev;
        });
    };

    const handleInteractionStart = (clientX: number, clientY: number, touchCount: number) => {
        interactionState.isInteracting = true;
        interactionState.startTransform = { ...transform };
        interactionState.mouseStartPos = { x: clientX, y: clientY };
        
        if (touchCount !== 2 && transform.scale > baseScale) {
            interactionState.isPanning = true;
            if (containerRef.current) containerRef.current.style.cursor = 'grabbing';
        }
    };
    
    const handleInteractionMove = (clientX: number, clientY: number) => {
        if (!interactionState.isInteracting) return;
        
        if (interactionState.longPressTimeout) {
            const dx = clientX - interactionState.mouseStartPos.x;
            const dy = clientY - interactionState.mouseStartPos.y;
            if (Math.hypot(dx, dy) > 10) {
                clearTimeout(interactionState.longPressTimeout);
                interactionState.longPressTimeout = null;
            }
        }

        if (interactionState.isPanning) {
            const dx = clientX - interactionState.mouseStartPos.x;
            const dy = clientY - interactionState.mouseStartPos.y;
            setTransform({
                scale: transform.scale,
                x: interactionState.startTransform.x + dx,
                y: interactionState.startTransform.y + dy,
            });
        }
    };

    const handleInteractionEnd = (clientX: number, clientY: number) => {
        const wasPanning = interactionState.isPanning;
        interactionState.isInteracting = false;
        interactionState.isPanning = false;

        if (wasPanning) {
            if (containerRef.current) containerRef.current.style.cursor = 'grab';
            snapToBounds();
        }

        if (transform.scale === baseScale && !wasPanning) {
            const dx = clientX - interactionState.mouseStartPos.x;
            const dy = clientY - interactionState.mouseStartPos.y;
            const isHorizontalSwipe = Math.abs(dx) > Math.abs(dy);

            if (swipeDirection === 'horizontal' && isHorizontalSwipe && Math.abs(dx) > 50) {
                if (dx > 0) onSwipeLeft(); else onSwipeRight();
            } else if (swipeDirection === 'vertical' && !isHorizontalSwipe && Math.abs(dy) > 50) {
                if (dy > 0) onSwipeDown();
                else onSwipeUp();
            } else if (Math.hypot(dx, dy) < 10 && !interactionState.isLongPress) {
                // Single tap action - previously toggled focus mode on.
                // Now it does nothing regarding focus mode to prevent accidental entry.
            }
        }
    };

    const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
        if (e.touches.length === 1) {
            interactionState.isInteracting = true;
            interactionState.touchStartPos = { x: e.touches[0].clientX, y: e.touches[0].clientY };
            
            interactionState.isLongPress = false;
            interactionState.longPressTimeout = window.setTimeout(() => {
                interactionState.isLongPress = true;
                if (isFocusModeActive) {
                    onLongPressInFocusMode();
                } else {
                    onLongPress();
                }
            }, 500);

            // Double-tap logic has been removed and replaced by the hot corners gesture.
            const currentTime = new Date().getTime();
            interactionState.lastTap = currentTime;

            if (!isScrollMode) {
                handleInteractionStart(e.touches[0].clientX, e.touches[0].clientY, 1);
            }
        } else if (e.touches.length === 2 && !isScrollMode) {
            if(interactionState.longPressTimeout) clearTimeout(interactionState.longPressTimeout);
            e.preventDefault();
            interactionState.startDistance = getDistance(e.touches);
            interactionState.startMidpoint = getMidpoint(e.touches);
        }
    };

    const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
        if (interactionState.longPressTimeout) {
            const dx = e.touches[0].clientX - interactionState.touchStartPos.x;
            const dy = e.touches[0].clientY - interactionState.touchStartPos.y;
            if (Math.hypot(dx, dy) > 10) {
                clearTimeout(interactionState.longPressTimeout);
                interactionState.longPressTimeout = null;
            }
        }
        
        if (isScrollMode) {
            return;
        }

        if (!interactionState.isInteracting) return;
        e.preventDefault();
        
        handleInteractionMove(e.touches[0].clientX, e.touches[0].clientY);
        
        if (e.touches.length === 2) {
             const newDistance = getDistance(e.touches);
            const scale = Math.max(baseScale, interactionState.startTransform.scale * (newDistance / interactionState.startDistance));
            const newMidpoint = getMidpoint(e.touches);
            const dx = newMidpoint.x - interactionState.startMidpoint.x;
            const dy = newMidpoint.y - interactionState.startMidpoint.y;
            setTransform({ scale, x: interactionState.startTransform.x + dx, y: interactionState.startTransform.y + dy });
        }
    };
    
    const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
        if (interactionState.longPressTimeout) {
            clearTimeout(interactionState.longPressTimeout);
        }
        
        if (e.touches.length > 0) return;

        if (isScrollMode) {
            const dx = e.changedTouches[0].clientX - interactionState.touchStartPos.x;
            const dy = e.changedTouches[0].clientY - interactionState.touchStartPos.y;
            const isHorizontalSwipe = Math.abs(dx) > Math.abs(dy);
            const container = containerRef.current;

            if (isHorizontalSwipe && Math.abs(dx) > 50) {
                if (dx > 0) onSwipeLeft(); else onSwipeRight();
            } else if (!isHorizontalSwipe && Math.abs(dy) > 50 && container) {
                const isAtTop = container.scrollTop === 0;
                const isAtBottom = Math.abs(container.scrollHeight - container.clientHeight - container.scrollTop) < 5;
                if (swipeDirection === 'vertical') {
                    if (dy > 0 && isAtTop) onSwipeDown();
                    else if (dy < 0 && isAtBottom) onSwipeUp();
                }
            }
            interactionState.isInteracting = false;
            return;
        }
        
        handleInteractionEnd(e.changedTouches[0].clientX, e.changedTouches[0].clientY);
    };
    
    const onMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
        interactionState.isInteracting = true;
        interactionState.mouseStartPos = { x: e.clientX, y: e.clientY };

        interactionState.isLongPress = false;
        interactionState.longPressTimeout = window.setTimeout(() => {
            interactionState.isLongPress = true;
            if (isFocusModeActive) {
                onLongPressInFocusMode();
            } else {
                onLongPress();
            }
        }, 500);

        if (!isScrollMode) {
            handleInteractionStart(e.clientX, e.clientY, 0);
        }
    }
    
    const onMouseUp = (e: React.MouseEvent<HTMLDivElement>) => {
        if (interactionState.longPressTimeout) {
            clearTimeout(interactionState.longPressTimeout);
        }

        if (isScrollMode) {
            if (interactionState.isInteracting) {
                const dx = e.clientX - interactionState.mouseStartPos.x;
                // FIX: Use e.clientY from the event object.
                const dy = e.clientY - interactionState.mouseStartPos.y;
                const isHorizontalSwipe = Math.abs(dx) > Math.abs(dy);
                if (isHorizontalSwipe && Math.abs(dx) > 50) {
                     if (dx > 0) onSwipeLeft(); else onSwipeRight();
                }
            }
        } else {
            handleInteractionEnd(e.clientX, e.clientY);
        }
        interactionState.isInteracting = false;
    }

    const onMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
        if (interactionState.longPressTimeout) {
            const dx = e.clientX - interactionState.mouseStartPos.x;
            // FIX: Use e.clientY from the event object.
            const dy = e.clientY - interactionState.mouseStartPos.y;
            if (Math.hypot(dx, dy) > 10) {
                clearTimeout(interactionState.longPressTimeout);
                interactionState.longPressTimeout = null;
            }
        }
        if (!isScrollMode) {
            handleInteractionMove(e.clientX, e.clientY);
        }
    }

    const onMouseLeave = (e: React.MouseEvent<HTMLDivElement>) => {
        if (interactionState.isInteracting) {
            if (isScrollMode) {
                 interactionState.isInteracting = false;
            } else {
                 if (interactionState.longPressTimeout) clearTimeout(interactionState.longPressTimeout);
                 handleInteractionEnd(e.clientX, e.clientY);
            }
        }
    }
    
    const shadowClass = isPageEven ? 'quran-page-shadow-even' : 'quran-page-shadow-odd';
    const transitionClass = (!interactionState.isInteracting && !interactionState.isPanning) ? 'transition-transform duration-300 ease-out' : '';

    return (
        <div
            ref={containerRef}
            className={`h-full w-full select-none relative ${isScrollMode ? 'overflow-y-auto custom-scrollbar flex' : 'touch-none flex items-center justify-center overflow-hidden'}`}
            style={{ 
                cursor: !isScrollMode && transform.scale > 1 ? (interactionState.isPanning ? 'grabbing' : 'grab') : 'auto'
            }}
            onScroll={isScrollMode && onScrollChange ? (e) => onScrollChange(e.currentTarget.scrollTop) : undefined}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            onWheel={handleWheel}
            onMouseDown={onMouseDown}
            onMouseMove={onMouseMove}
            onMouseUp={onMouseUp}
            onMouseLeave={onMouseLeave}
            onDoubleClick={isDesktop ? onToggleFocusMode : undefined}
        >
            <div className={`w-full ${shadowClass} quran-page-img-container ${isScrollMode ? 'relative h-auto m-auto' : 'absolute inset-0 h-full'}`}>
              {(isLoading || hasError) && (
                  <div className="absolute inset-0 flex items-center justify-center bg-white dark:bg-black z-30">
                      {isLoading && <PageLoader />}
                      {hasError && !isLoading && <ErrorDisplay page={currentPage} onRetry={onRetry} />}
                  </div>
              )}
              <img
                  key={imageUrl}
                  src={imageUrl}
                  alt={altText}
                  className={`block dark:invert dark:hue-rotate-180 ${isScrollMode ? 'w-full h-auto' : `object-contain h-full w-auto mx-auto ${transitionClass}`} ${isLoading || hasError ? 'opacity-0' : 'opacity-100'}`}
                  style={{
                      transform: isScrollMode ? 'none' : `translate3d(${transform.x}px, ${transform.y}px, 0) scale(${transform.scale})`,
                  }}
                  onLoad={(e) => {
                      if (e.currentTarget.src === imageUrl) {
                          onLoad();
                      }
                  }}
                  onError={(e) => {
                      if (e.currentTarget.src === imageUrl) {
                          onError();
                      }
                  }}
                  draggable="false"
              />
            </div>
        </div>
    );
};
