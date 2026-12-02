// import { useReveal } from '../hooks/useReveal.js';

// // Wraps anything that should fade/slide/clip in when it scrolls into view. type: up | fade | img
// export function Reveal({ as = 'div', type = 'up', className = '', children, ...rest }) {
//   const ref = useReveal(type);
//   const Tag = as;
//   return <Tag ref={ref} className={`reveal ${className}`} {...rest}>{children}</Tag>;
// }

// // title = ['My', 'Skills'] renders the italic serif lead word followed by the bold word.
// export default function Section({ id, title, tone = 'cream', children, className = '' }) {
//   const [lead, word] = title;
//   return (
//     <section id={id} className={`section tone-${tone} ${className}`} aria-labelledby={`${id}-h`}>
//       <div className="wrap">
//         <Reveal className="sec-head">
//           <h2 id={`${id}-h`}>
//             <i>{lead}</i> 
//             {word}</h2>
//           {/* <span className="sec-rule" aria-hidden="true" /> */}
//         </Reveal>
//         {children}
//       </div>
//     </section>
//   );
// }

// export const Loading = () => <div className="wrap state" role="status">Loading…</div>;
// export const ErrorState = ({ message }) => <div className="wrap state" role="alert">The portfolio could not be loaded. {message}</div>;






import { useReveal } from '../hooks/useReveal.js';

// Wraps anything that should fade/slide/clip in when it scrolls into view. type: up | fade | img
export function Reveal({ as = 'div', type = 'up', className = '', children, ...rest }) {
  const ref = useReveal(type);
  const Tag = as;
  return <Tag ref={ref} className={`reveal ${className}`} {...rest}>{children}</Tag>;
}

// title = ['My', 'Skills'] renders the italic serif lead word followed by the bold word.
export default function Section({ id, title, tone = 'cream', children, className = '' }) {
  const [lead, word] = title;
  return (
    <section id={id} className={`section tone-${tone} ${className}`} aria-labelledby={`${id}-h`}>
      <div className="wrap">
        <Reveal className="sec-head">
          <h2 id={`${id}-h`}>
            <i>{lead}</i>{' '}
            {word}
          </h2>
          {/* <span className="sec-rule" aria-hidden="true" /> */}
        </Reveal>
        {children}
      </div>
    </section>
  );
}

export const Loading = () => <div className="wrap state" role="status">Loading…</div>;
export const ErrorState = ({ message }) => <div className="wrap state" role="alert">The portfolio could not be loaded. {message}</div>;
