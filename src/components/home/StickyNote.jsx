/*
 * Draggable handwritten sticky note component with pointer and arrow-key support.
 * Course concept: Pointer capture events, useState coordinates, keyboard accessibility.
 */
import { useState, useRef } from 'react';
import '../../styles/StickyNote.css';

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

function StickyNote({ text = 'roll no. is the key' }) {
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const startRef = useRef({ pointerX: 0, pointerY: 0, originX: 0, originY: 0 });

  function handlePointerDown(event) {
    event.currentTarget.setPointerCapture(event.pointerId);
    setIsDragging(true);
    startRef.current = {
      pointerX: event.clientX,
      pointerY: event.clientY,
      originX: offset.x,
      originY: offset.y,
    };
  }

  function handlePointerMove(event) {
    if (!isDragging) return;
    const dx = event.clientX - startRef.current.pointerX;
    const dy = event.clientY - startRef.current.pointerY;
    setOffset({
      x: clamp(startRef.current.originX + dx, -120, 120),
      y: clamp(startRef.current.originY + dy, -70, 70),
    });
  }

  function handleKeyDown(event) {
    const step = 10;
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      setOffset((p) => ({ ...p, x: clamp(p.x - step, -120, 120) }));
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      setOffset((p) => ({ ...p, x: clamp(p.x + step, -120, 120) }));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setOffset((p) => ({ ...p, y: clamp(p.y - step, -70, 70) }));
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      setOffset((p) => ({ ...p, y: clamp(p.y + step, -70, 70) }));
    }
  }

  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={`Sticky note: ${text}. Drag or use arrow keys to move.`}
      className={isDragging ? 'sticky-note sticky-note-dragging' : 'sticky-note'}
      style={{ transform: `translate(${offset.x}px, ${offset.y}px) rotate(-2.5deg)` }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={() => setIsDragging(false)}
      onPointerCancel={() => setIsDragging(false)}
      onKeyDown={handleKeyDown}
    >
      <span className="sticky-note-pin" aria-hidden="true" />
      <p className="sticky-note-text">{text}</p>
    </div>
  );
}

export default StickyNote;
