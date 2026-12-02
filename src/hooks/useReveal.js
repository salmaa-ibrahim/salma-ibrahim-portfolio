import { useEffect, useRef, useState } from 'react';

// Fades an element in the first time it scrolls into view.
// Usage: const ref = useReveal('up'); <div ref={ref}> ... </div>
export function useReveal(type = 'up') {
  const ref = useRef(null);

  useEffect(() => {
    const element = ref.current;
    element.dataset.reveal = type;

    // Very old browsers: just show the content.
    if (!('IntersectionObserver' in window)) {
      element.classList.add('is-visible');
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          element.classList.add('is-visible');
          observer.disconnect();
        }
      },
      { threshold: 0.12 },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [type]);

  return ref;
}

// Returns the id of the section that is currently in the middle of the screen (used to highlight the nav link).
export function useScrollSpy(sectionIds) {
  const [activeId, setActiveId] = useState('');
  const idsKey = sectionIds.join(',');

  useEffect(() => {
    if (!idsKey || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActiveId(entry.target.id);
        });
      },
      { rootMargin: '-45% 0px -50% 0px' },
    );
    idsKey.split(',').forEach((id) => {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    });
    return () => observer.disconnect();
  }, [idsKey]);

  return activeId;
}
