import { useEffect, useRef } from 'react';

export default function KeyboardListNav({ itemCount, onActivate }) {
  const activeIndexRef = useRef(0);

  useEffect(() => {
    function onKey(e) {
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
    }
    function focusCurrent() {
      const el = document.querySelector(
        `[data-kbd-index="${activeIndexRef.current}"] a`
      );
      if (el) el.focus();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [itemCount, onActivate]);

  return null;
}
