/*
 * Round student avatar showing photo with initials fallback on --surface-2.
 * Course concept: Reusable UI component, props, conditional rendering, error fallback.
 */
import { useState, useEffect } from 'react';
import '../styles/Avatar.css';

function getInitials(name) {
  if (!name || !String(name).trim()) {
    return '?';
  }
  const parts = String(name).trim().split(/\s+/);
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

function Avatar({ src = '', name = '', size = 40, className = '' }) {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [src]);

  const showImage = Boolean(src) && !hasError;
  const fontSize = Math.max(11, Math.round(size * 0.36));
  const boxStyle = {
    width: `${size}px`,
    height: `${size}px`,
    fontSize: `${fontSize}px`,
  };

  return (
    <span
      className={`avatar-circle ${className}`.trim()}
      style={boxStyle}
      aria-hidden={showImage ? undefined : 'true'}
    >
      {showImage ? (
        <img
          src={src}
          alt={name || 'Student'}
          className="avatar-img"
          onError={() => setHasError(true)}
        />
      ) : (
        getInitials(name)
      )}
    </span>
  );
}

export default Avatar;
