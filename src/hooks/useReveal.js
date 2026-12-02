// import { useEffect, useRef, useState } from 'react';

// let revealObserver;

// function getObserver() {
//   if (revealObserver || typeof window === 'undefined' || !('IntersectionObserver' in window)) return revealObserver;
//   revealObserver = new IntersectionObserver((entries) => {
//     entries.forEach((entry) => {
//       if (!entry.isIntersecting) return;
//       entry.target.classList.add('is-visible');
//       revealObserver?.unobserve(entry.target);
//     });
//   }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
//   return revealObserver;
// }

// export function useReveal(type = 'up') {
//   const ref = useRef(null);
//   useEffect(() => {
//     const el = ref.current;
//     if (!el) return;
//     el.dataset.reveal = type;
//     if (!('IntersectionObserver' in window)) {
//       el.classList.add('is-visible');
//       return undefined;
//     }
//     const observer = getObserver();
//     observer?.observe(el);
//     return () => observer?.unobserve(el);
//   }, [type]);
//   return ref;
// }

// export function useScrollSpy(ids) {
//   const [active, setActive] = useState('');
//   const key = ids.join(',');
//   useEffect(() => {
//     const els = key.split(',').map((id) => document.getElementById(id)).filter(Boolean);
//     if (!els.length || !('IntersectionObserver' in window)) return undefined;
//     const io = new IntersectionObserver((entries) => {
//       const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio);
//       if (visible[0]) setActive(visible[0].target.id);
//     }, { rootMargin: '-38% 0px -52% 0px', threshold: [0.1, 0.25, 0.5] });
//     els.forEach((el) => io.observe(el));
//     return () => io.disconnect();
//   }, [key]);
//   return active;
// }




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
