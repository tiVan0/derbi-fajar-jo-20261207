// render.js — the broadcast layer: scoreboard, clock, banners and hints.
import { TEAMS } from './teams.js';
import { matchClockText, matchPhaseLabel } from './match.js';

export function drawScoreboard(ctx, match) {
  const w = 460;
  const x = (1280 - w) / 2;
  const y = 8;
  ctx.fillStyle = 'rgba(8, 10, 24, 0.88)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, 52, 8);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.25)';
  ctx.lineWidth = 1;
  ctx.stroke();
  // Home block.
  ctx.fillStyle = TEAMS.home.shirt;
  ctx.beginPath();
  ctx.roundRect(x + 8, y + 8, 120, 36, 5);
  ctx.fill();
  ctx.fillStyle = TEAMS.home.text;
  ctx.font = 'bold 19px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('FAJAR', x + 68, y + 27);
  // Score.
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 30px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(`${match.scoreHome} - ${match.scoreAway}`, x + 230, y + 26);
  // Away block.
  ctx.fillStyle = TEAMS.away.shirt;
  ctx.beginPath();
  ctx.roundRect(x + 332, y + 8, 120, 36, 5);
  ctx.fill();
  ctx.fillStyle = TEAMS.away.text;
  ctx.font = 'bold 19px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('SAMUDRA', x + 392, y + 27);
  // Clock + half, under the score.
  ctx.fillStyle = '#ffd23e';
  ctx.font = 'bold 15px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(`${matchClockText(match)}  ·  ${matchPhaseLabel(match)}`, x + 230, y + 44);
}

export function drawBanner(ctx, title, sub, color = '#ffd23e') {
  ctx.fillStyle = 'rgba(8, 10, 24, 0.72)';
  ctx.fillRect(0, 268, 1280, 132);
  ctx.fillStyle = color;
  ctx.font = 'bold 64px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, 640, 318);
  if (sub) {
    ctx.fillStyle = '#ffffff';
    ctx.font = '20px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(sub, 640, 366);
  }
}

export function drawChargeMeter(ctx, charge) {
  const w = 220;
  const x = (1280 - w) / 2;
  const y = 668;
  ctx.fillStyle = 'rgba(8, 10, 24, 0.8)';
  ctx.beginPath();
  ctx.roundRect(x - 8, y - 8, w + 16, 30, 6);
  ctx.fill();
  ctx.fillStyle = '#333';
  ctx.fillRect(x, y, w, 14);
  const fill = charge >= 0.66 ? '#ff5a3c' : charge >= 0.33 ? '#ffd23e' : '#7dd87d';
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w * Math.min(1, charge), 14);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 12px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('TEMBAKAN — lepas untuk menendang', 640, y + 30);
}

export function drawHints(ctx, muted) {
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.font = '14px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(
    'WASD / panah: gerak   ·   J: umpan   ·   K (tahan): tembak   ·   Shift: lari   ·   Klik: umpan terobosan   ·   P: jeda   ·   M: suara ' + (muted ? 'mati' : 'hidup'),
    640,
    700,
  );
}

export function drawFullTime(ctx, match) {
  ctx.fillStyle = 'rgba(8, 10, 24, 0.78)';
  ctx.fillRect(0, 0, 1280, 720);
  ctx.fillStyle = '#ffd23e';
  ctx.font = 'bold 56px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('PERTANDINGAN SELESAI', 640, 250);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 44px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(`FAJAR  ${match.scoreHome}  —  ${match.scoreAway}  SAMUDRA`, 640, 330);
  const winner =
    match.scoreHome > match.scoreAway
      ? 'Fajar United memenangkan Derbi Fajar!'
      : match.scoreAway > match.scoreHome
        ? 'Samudra FC memenangkan Derbi Fajar!'
        : 'Derbi Fajar berakhir imbang — kedua tim berbagi poin.';
  ctx.font = '22px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = '#e8e8e8';
  ctx.fillText(winner, 640, 390);
  ctx.font = '18px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = '#ffd23e';
  ctx.fillText('Tekan R untuk main lagi', 640, 450);
}

export function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(8, 10, 24, 0.6)';
  ctx.fillRect(0, 0, 1280, 720);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 48px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('JEDA', 640, 340);
  ctx.font = '20px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('Tekan P untuk lanjut', 640, 392);
}
