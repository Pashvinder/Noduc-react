/*
 * Staggered reveal wrapper applying CSS rise animation with configurable delay.
 * Course concept: Wrapper component composition, CSS animation-delay staggering.
 */
function Reveal({ children, delay = 0, className = '' }) {
  return (
    <div
      className={`wrap-reveal ${className}`.trim()}
      style={{ animationDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

export default Reveal;
