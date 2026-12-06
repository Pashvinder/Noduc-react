/*
 * Interactive node board with 6 draggable student nodes and live SVG connecting lines.
 * Course concept: Pointer events, useState coordinates, keyboard accessibility, Avatar reuse.
 */
import { useState, useRef, useMemo } from 'react';
import { useStudents } from '../../context/StudentContext.jsx';
import sampleStudents from '../../utils/sampleStudents.js';
import Avatar from '../Avatar.jsx';
import '../../styles/HomeNodeBoard.css';

const INITIAL_POSITIONS = [
  { x: 20, y: 26 },
  { x: 52, y: 20 },
  { x: 82, y: 32 },
  { x: 74, y: 74 },
  { x: 44, y: 78 },
  { x: 18, y: 70 },
];

const EDGES = [
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 4],
  [4, 5],
  [5, 0],
  [1, 4],
];

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

function buildWobblyPath(a, b, idx) {
  const ax = a.x * 4;
  const ay = a.y * 2.8;
  const bx = b.x * 4;
  const by = b.y * 2.8;
  const bend = idx % 2 === 0 ? 14 : -14;
  const mx = (ax + bx) / 2 + bend;
  const my = (ay + by) / 2 - bend;
  return `M ${ax} ${ay} Q ${mx} ${my} ${bx} ${by}`;
}

function HomeNodeBoard() {
  const { students } = useStudents();
  const [positions, setPositions] = useState(INITIAL_POSITIONS);
  const [dragIndex, setDragIndex] = useState(null);
  const boardRef = useRef(null);

  const boardStudents = useMemo(() => {
    const combined = [...(students || [])];
    for (let i = 0; i < sampleStudents.length && combined.length < 6; i += 1) {
      if (!combined.some((s) => s.rollNo === sampleStudents[i].rollNo)) {
        combined.push(sampleStudents[i]);
      }
    }
    return combined.slice(0, 6);
  }, [students]);

  function moveNode(index, nextX, nextY) {
    setPositions((prev) =>
      prev.map((pos, idx) =>
        idx === index
          ? { x: clamp(nextX, 11, 89), y: clamp(nextY, 15, 84) }
          : pos
      )
    );
  }

  function handlePointerDown(event, index) {
    event.currentTarget.setPointerCapture(event.pointerId);
    setDragIndex(index);
  }

  function handlePointerMove(event, index) {
    if (dragIndex !== index || !boardRef.current) return;
    const rect = boardRef.current.getBoundingClientRect();
    const xPct = ((event.clientX - rect.left) / rect.width) * 100;
    const yPct = ((event.clientY - rect.top) / rect.height) * 100;
    moveNode(index, xPct, yPct);
  }

  function handleKeyDown(event, index) {
    const step = 4;
    const current = positions[index];
    if (event.key === 'ArrowLeft') { event.preventDefault(); moveNode(index, current.x - step, current.y); }
    else if (event.key === 'ArrowRight') { event.preventDefault(); moveNode(index, current.x + step, current.y); }
    else if (event.key === 'ArrowUp') { event.preventDefault(); moveNode(index, current.x, current.y - step); }
    else if (event.key === 'ArrowDown') { event.preventDefault(); moveNode(index, current.x, current.y + step); }
  }

  return (
    <div className="node-board-wrap">
      <div ref={boardRef} className="node-board-canvas">
        <svg className="node-board-lines" viewBox="0 0 400 280" preserveAspectRatio="none" aria-hidden="true">
          {EDGES.map(([fromIdx, toIdx], idx) => (
            <path
              key={`${fromIdx}-${toIdx}`}
              d={buildWobblyPath(positions[fromIdx], positions[toIdx], idx)}
              fill="none"
              stroke="var(--border-strong)"
              strokeWidth="2"
              strokeLinecap="round"
              strokeDasharray="5 5"
            />
          ))}
        </svg>

        {boardStudents.map((student, index) => {
          const pos = positions[index];
          const firstName = String(student.name || '').split(' ')[0];
          const isDragging = dragIndex === index;
          return (
            <div
              key={student.id || index}
              role="button"
              tabIndex={0}
              aria-label={`Drag ${student.name} node, use arrow keys to move`}
              className={isDragging ? 'node-board-item node-board-dragging' : 'node-board-item'}
              style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
              onPointerDown={(e) => handlePointerDown(e, index)}
              onPointerMove={(e) => handlePointerMove(e, index)}
              onPointerUp={() => setDragIndex(null)}
              onPointerCancel={() => setDragIndex(null)}
              onKeyDown={(e) => handleKeyDown(e, index)}
            >
              <Avatar src={student.photo} name={student.name} size={42} />
              <span className="node-board-label">{firstName}</span>
            </div>
          );
        })}
      </div>
      <p className="node-board-hint">drag me</p>
    </div>
  );
}

export default HomeNodeBoard;
