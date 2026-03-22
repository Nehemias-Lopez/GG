// This module draws the futuristic radar/grid visualization.
export function createGridRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  let sweepAngle = 0;

  function drawGrid(level, peak) {
    const { width, height } = canvas;
    const centerX = width / 2;
    const centerY = height / 2;
    const radius = Math.min(width, height) * 0.42;

    ctx.clearRect(0, 0, width, height);

    // Background glow.
    const glow = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, radius * 1.3);
    glow.addColorStop(0, 'rgba(123, 248, 255, 0.16)');
    glow.addColorStop(1, 'rgba(7, 17, 29, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);

    // Concentric circles.
    for (let i = 1; i <= 5; i += 1) {
      ctx.beginPath();
      ctx.strokeStyle = `rgba(123, 248, 255, ${0.06 + i * 0.04})`;
      ctx.lineWidth = 1;
      ctx.arc(centerX, centerY, (radius / 5) * i, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Crosshair lines.
    ctx.strokeStyle = 'rgba(123, 248, 255, 0.12)';
    ctx.beginPath();
    ctx.moveTo(centerX, centerY - radius);
    ctx.lineTo(centerX, centerY + radius);
    ctx.moveTo(centerX - radius, centerY);
    ctx.lineTo(centerX + radius, centerY);
    ctx.stroke();

    // Diagonal accents for a more technical feel.
    ctx.beginPath();
    ctx.moveTo(centerX - radius * 0.72, centerY - radius * 0.72);
    ctx.lineTo(centerX + radius * 0.72, centerY + radius * 0.72);
    ctx.moveTo(centerX + radius * 0.72, centerY - radius * 0.72);
    ctx.lineTo(centerX - radius * 0.72, centerY + radius * 0.72);
    ctx.stroke();

    // Radar sweep animation.
    const sweepGradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, radius);
    sweepGradient.addColorStop(0, 'rgba(123, 248, 255, 0.22)');
    sweepGradient.addColorStop(1, 'rgba(123, 248, 255, 0.00)');

    ctx.save();
    ctx.translate(centerX, centerY);
    ctx.rotate(sweepAngle);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, radius, -0.16, 0.16);
    ctx.closePath();
    ctx.fillStyle = sweepGradient;
    ctx.fill();
    ctx.restore();

    // Activity ring grows with audio level.
    ctx.beginPath();
    ctx.strokeStyle = peak > 0.35 ? 'rgba(255, 122, 159, 0.95)' : 'rgba(99, 247, 184, 0.75)';
    ctx.lineWidth = 4;
    ctx.arc(centerX, centerY, radius * (0.15 + level * 0.9), 0, Math.PI * 2);
    ctx.stroke();

    // Small signal points make the view feel alive.
    const pointCount = 14;
    for (let i = 0; i < pointCount; i += 1) {
      const angle = (Math.PI * 2 * i) / pointCount + sweepAngle * 0.35;
      const pointRadius = radius * (0.2 + ((i % 5) / 5) * 0.7);
      const x = centerX + Math.cos(angle) * pointRadius;
      const y = centerY + Math.sin(angle) * pointRadius;
      const size = 2 + peak * 6;

      ctx.beginPath();
      ctx.fillStyle = i % 3 === 0 ? 'rgba(179, 136, 255, 0.85)' : 'rgba(123, 248, 255, 0.9)';
      ctx.arc(x, y, size * (0.45 + level), 0, Math.PI * 2);
      ctx.fill();
    }

    sweepAngle += 0.015 + level * 0.08;
  }

  return { drawGrid };
}
