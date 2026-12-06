/*
 * Final summary card slide with Save PNG, Share (if supported), Replay, Back, and music credit.
 * Course concept: Web Share capability check, Canvas card export trigger, music attribution.
 */
import { Download, Share2, RotateCcw, ArrowLeft } from 'lucide-react';
import { AUDIO_BPM } from '../../../utils/wrapConfig.js';
import Avatar from '../../Avatar.jsx';
import Logo from '../../Logo.jsx';
import Reveal from '../Reveal.jsx';
import '../../../styles/wrapOutro.css';

function stopEvt(event) {
  event.stopPropagation();
}

function OutroSlide({ data, canShare = false, isSaving = false, onSaveCard, onShareCard, onReplay, onExit }) {
  const scoreLabel = `${Number(data.nodusScore || 0).toFixed(1)}/10`;
  const metricLabel = data.mode === 'journey' ? 'CGPA' : 'SGPA';
  const metricVal = data.sgpa !== null && data.sgpa !== undefined ? Number(data.sgpa).toFixed(2) : 'Pending';

  return (
    <div className="wrap-slide">
      <Reveal delay={0}>
        <div className="wrap-outro-card">
          <div className="wrap-outro-head">
            <Avatar src={data.photo} name={data.name} size={48} />
            <div style={{ minWidth: 0, flex: 1 }}>
              <p className="wrap-outro-val wrap-truncate" title={data.name}>{data.name}</p>
              <span className="wrap-kicker">{data.semLabel}</span>
            </div>
            <Logo size={20} markOnly />
          </div>

          <div className="wrap-outro-grid">
            <div className="wrap-outro-item">
              <span className="wrap-outro-label">{metricLabel}</span>
              <span className="wrap-outro-val tabular-nums">{metricVal}</span>
            </div>
            <div className="wrap-outro-item">
              <span className="wrap-outro-label">Nodus score</span>
              <span className="wrap-outro-val tabular-nums">{scoreLabel}</span>
            </div>
            <div className="wrap-outro-item">
              <span className="wrap-outro-label">Best subject</span>
              <span className="wrap-outro-val wrap-truncate" title={data.bestSubject}>
                {data.bestSubject}
              </span>
            </div>
            <div className="wrap-outro-item">
              <span className="wrap-outro-label">Persona</span>
              <span className="wrap-outro-val wrap-truncate" title={data.personaTitle}>
                {data.personaTitle}
              </span>
            </div>
          </div>
        </div>
      </Reveal>

      <Reveal delay={140}>
        <div className="wrap-outro-actions">
          {onSaveCard && (
            <button
              type="button"
              className="wrap-action-btn wrap-action-btn-primary"
              disabled={isSaving}
              onPointerDown={stopEvt}
              onPointerUp={stopEvt}
              onClick={(e) => { stopEvt(e); onSaveCard(); }}
            >
              <Download size={15} aria-hidden="true" />
              <span>{isSaving ? 'Saving...' : 'Save card'}</span>
            </button>
          )}
          {canShare && onShareCard && (
            <button
              type="button"
              className="wrap-action-btn"
              disabled={isSaving}
              onPointerDown={stopEvt}
              onPointerUp={stopEvt}
              onClick={(e) => { stopEvt(e); onShareCard(); }}
            >
              <Share2 size={15} aria-hidden="true" />
              <span>Share</span>
            </button>
          )}
          <button
            type="button"
            className="wrap-action-btn"
            onPointerDown={stopEvt}
            onPointerUp={stopEvt}
            onClick={(e) => { stopEvt(e); if (onReplay) onReplay(); }}
          >
            <RotateCcw size={15} aria-hidden="true" />
            <span>Replay</span>
          </button>
          <button
            type="button"
            className="wrap-action-btn"
            onPointerDown={stopEvt}
            onPointerUp={stopEvt}
            onClick={(e) => { stopEvt(e); if (onExit) onExit(); }}
          >
            <ArrowLeft size={15} aria-hidden="true" />
            <span>Back</span>
          </button>
        </div>
      </Reveal>

      <Reveal delay={240}>
        <p className="wrap-credit">
          Music: {data.musicTitle} by {data.musicArtist}, {data.musicLicense} · {AUDIO_BPM} BPM
        </p>
      </Reveal>
    </div>
  );
}

export default OutroSlide;
