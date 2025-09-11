import { useEffect, useRef, useCallback, memo } from 'react';

const KeyboardListNav = ({ itemCount, onActivate, containerRef }) => {
  const activeIndexRef = useRef(0);

  const focusCurrent = useCallback(() => {
    const el = document.querySelector(
      `[data-kbd-index="${activeIndexRef.current}"] a`
    );
    if (el) el.focus();
  }, []);

  const handleKeyDown = useCallback(
    (e) => {
      if (!containerRef?.current?.contains(document.activeElement)) {
        return;
      }

      const currentFocusedElement = document.activeElement;
      const currentTicketItem =
        currentFocusedElement?.closest('[data-kbd-index]');

      if (currentTicketItem) {
        const currentIndex = parseInt(
          currentTicketItem.getAttribute('data-kbd-index')
        );
        if (!isNaN(currentIndex)) {
          activeIndexRef.current = currentIndex;
        }
      }

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        activeIndexRef.current = Math.min(
          itemCount - 1,
          activeIndexRef.current + 1
        );
        focusCurrent();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        activeIndexRef.current = Math.max(0, activeIndexRef.current - 1);
        focusCurrent();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        onActivate?.(activeIndexRef.current);
      }
    },
    [itemCount, onActivate, containerRef, focusCurrent]
  );

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  return null;
};

export default memo(KeyboardListNav);
