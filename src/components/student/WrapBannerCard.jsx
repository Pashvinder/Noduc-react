/*
 * Big Wrapped entry banner tile for Student Overview showing semester recap and Preview badge.
 * Course concept: Conditional badge, React Router Link with return location state.
 */
import { Link, useLocation } from 'react-router-dom';
import { Play, Sparkles } from 'lucide-react';
import '../../styles/WrapBanner.css';

function WrapBannerCard({ studentId, latestSem, hasPending = false, isSelf = false }) {
  const location = useLocation();
  if (!latestSem) return null;

  const semTo = isSelf ? `/me/wrapped/${latestSem}` : `/wrapped/${studentId}/${latestSem}`;
  const journeyTo = isSelf ? '/me/wrapped/all' : `/wrapped/${studentId}/all`;
  const returnState = { from: `${location.pathname}${location.search || ''}` };

  return (
    <section className="wrap-banner-tile" aria-label="Nodus Wrapped">
      <div className="wrap-banner-copy">
        <div className="wrap-banner-title-row">
          <Sparkles size={18} aria-hidden="true" />
          <h2 className="wrap-banner-title">Your Sem {latestSem} Wrapped</h2>
          {hasPending && <span className="wrap-banner-tag">Preview</span>}
        </div>
        <p className="wrap-banner-sub">
          Story recap of marks, attendance, top subjects, and your persona.
        </p>
      </div>

      <div className="wrap-banner-actions">
        <Link to={semTo} state={returnState} className="wrap-banner-cta">
          <Play size={15} aria-hidden="true" />
          <span>Play wrapped</span>
        </Link>
        <Link to={journeyTo} state={returnState} className="wrap-banner-secondary">
          <span>Full journey</span>
        </Link>
      </div>
    </section>
  );
}

export default WrapBannerCard;
