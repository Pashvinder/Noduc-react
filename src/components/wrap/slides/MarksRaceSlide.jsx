/*
 * Marks race slide animating horizontal subject bars sequentially from highest to lowest score.
 * Course concept: Staggered CSS animations, non-color-only labels, ellipsis truncation.
 */
import Reveal from '../Reveal.jsx';
import WrapDoodles from '../WrapDoodles.jsx';
import '../../../styles/wrapMetrics.css';

function MarksRaceSlide({ data }) {
  const items = Array.isArray(data.items) ? data.items.slice(0, 6) : [];

  return (
    <div className="wrap-slide">
      <WrapDoodles variant={0} />

      <Reveal delay={0}>
        <span className="wrap-kicker">Marks race</span>
        <h2 className="wrap-headline">Every subject</h2>
      </Reveal>

      <div className="wrap-bars-list">
        {items.map((item, idx) => {
          const widthPct = item.isPending ? 0 : Math.max(4, Math.min(100, Number(item.total) || 0));
          const scoreLabel = item.isPending ? 'Pending' : `${item.total}/100 (${item.grade})`;
          return (
            <div key={`${item.code}-${idx}`} className="wrap-bar-row">
              <div className="wrap-bar-head">
                <span className="wrap-truncate" title={item.name}>{item.name}</span>
                <span className="tabular-nums">{scoreLabel}</span>
              </div>
              <div className="wrap-bar-track">
                {!item.isPending && (
                  <div
                    className="wrap-bar-fill"
                    style={{ width: `${widthPct}%`, animationDelay: `${idx * 120}ms` }}
                  />
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default MarksRaceSlide;
