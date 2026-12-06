/*
 * Canvas 2D drawing routines for the 1080x1920 Nodus Wrapped summary share card.
 * Course concept: Canvas 2D API, Path2D vector brand mark, circular image clipping.
 */
function getInitials(name) {
  const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

function drawNodusMark(ctx, x, y, fg) {
  if (typeof Path2D === 'function') {
    const path = new Path2D();
    path.moveTo(x, y + 36);
    path.lineTo(x, y);
    path.lineTo(x + 30, y + 36);
    path.lineTo(x + 30, y);
    ctx.strokeStyle = fg;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke(path);

    const nodes = new Path2D();
    [[x, y], [x, y + 36], [x + 30, y], [x + 30, y + 36]].forEach(([nx, ny]) => {
      nodes.moveTo(nx + 6, ny);
      nodes.arc(nx, ny, 6, 0, Math.PI * 2);
    });
    ctx.fillStyle = fg;
    ctx.fill(nodes);
  }
  ctx.fillStyle = fg;
  ctx.font = '700 28px "Space Grotesk", sans-serif';
  ctx.fillText('NODUS WRAPPED', x + 52, y + 28);
}

function drawAvatarCircle(ctx, cx, cy, radius, img, name, fg) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.closePath();
  ctx.clip();

  if (img) {
    ctx.drawImage(img, cx - radius, cy - radius, radius * 2, radius * 2);
  } else {
    ctx.globalAlpha = 0.16;
    ctx.fillStyle = fg;
    ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
    ctx.globalAlpha = 1;
    ctx.fillStyle = fg;
    ctx.font = '700 64px "Space Grotesk", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(getInitials(name), cx, cy + 4);
  }
  ctx.restore();

  ctx.strokeStyle = fg;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.stroke();
}

export function drawShareCardCanvas(ctx, data, img, colors) {
  const { bg, fg } = colors;
  const W = 1080;
  const H = 1920;

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  ctx.save();
  ctx.strokeStyle = fg;
  ctx.globalAlpha = 0.08;
  ctx.lineWidth = 2;
  for (let gx = 0; gx <= W; gx += 60) {
    ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, H); ctx.stroke();
  }
  for (let gy = 0; gy <= H; gy += 60) {
    ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke();
  }
  ctx.restore();

  drawNodusMark(ctx, 90, 110, fg);
  drawAvatarCircle(ctx, 185, 320, 95, img, data.name, fg);

  ctx.fillStyle = fg;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.font = '700 54px "Space Grotesk", sans-serif';
  ctx.fillText(String(data.name || '').slice(0, 22), 320, 310);

  ctx.font = '600 34px "Teachers", sans-serif';
  ctx.fillText(data.mode === 'journey' ? 'All Semesters Wrapped' : `${data.semLabel} Wrapped`, 320, 365);

  const metricLabel = data.mode === 'journey' ? 'CGPA' : 'SGPA';
  const metricValue = data.sgpa !== null && data.sgpa !== undefined ? Number(data.sgpa).toFixed(2) : 'Pending';
  ctx.font = '700 30px "Space Grotesk", sans-serif';
  ctx.fillText(metricLabel, 90, 560);
  ctx.font = '700 220px "Space Grotesk", sans-serif';
  ctx.fillText(metricValue, 84, 770);

  const rows = [
    ['BEST SUBJECT', String(data.bestSubject || 'Pending').slice(0, 32)],
    ['PERSONA', String(data.personaTitle || 'The Finisher')],
    ['NODUS SCORE', `${Number(data.nodusScore || 0).toFixed(1)} / 10`],
  ];
  let rowY = 960;
  for (let i = 0; i < rows.length; i += 1) {
    ctx.save();
    ctx.strokeStyle = fg;
    ctx.globalAlpha = 0.25;
    ctx.lineWidth = 3;
    ctx.strokeRect(90, rowY - 56, 900, 170);
    ctx.restore();
    ctx.fillStyle = fg;
    ctx.font = '700 26px "Space Grotesk", sans-serif';
    ctx.fillText(rows[i][0], 125, rowY);
    ctx.font = '700 46px "Space Grotesk", sans-serif';
    ctx.fillText(rows[i][1], 125, rowY + 64);
    rowY += 210;
  }

  ctx.fillStyle = fg;
  ctx.font = '700 34px "Space Grotesk", sans-serif';
  ctx.fillText('nodus', 90, 1790);
  ctx.font = '500 24px "Teachers", sans-serif';
  ctx.fillText(`Music: ${data.musicTitle} — ${data.musicArtist}`, 90, 1836);
}
