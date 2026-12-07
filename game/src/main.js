// main.js — Derbi Fajar: the game loop and every rule that ties the parts together.
import { PITCH, renderPitchLayer } from './pitch.js';
import { TEAMS, makeSquad } from './teams.js';
import {
  makeBall,
  resetBall,
  kickBall,
  updateBall,
  crossedGoalLine,
  drawBall,
  ballSpeed,
} from './ball.js';
import { updatePlayer, clampToPitch, separatePlayers, drawPlayer } from './players.js';
import { updateTeamAI, pickControlled } from './ai.js';
import {
  makeMatch,
  updateMatch,
  celebrateGoal,
  resetMatch,
} from './match.js';
import {
  makeInput,
  moveVector,
  wantSprint,
  wantPass,
  shootKeyDown,
  wantPause,
  wantRestart,
  wantMute,
  endFrame,
} from './input.js';
import { makeCrowd, crowdCheer, updateCrowd, renderStandsLayer, drawCrowdDynamic, mulberry32 } from './crowd.js';
import {
  makeAudio,
  unlockAudio,
  playKick,
  playWhistle,
  playCheer,
  playClick,
  toggleMute,
} from './audio.js';
import {
  drawScoreboard,
  drawBanner,
  drawChargeMeter,
  drawHints,
  drawFullTime,
  drawPaused,
} from './render.js';
import { applyScene } from './scenes.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(window.location.search);
const rng = mulberry32(Number(params.get('seed') || '7'));
const scene = params.get('scene') || '';

const match = makeMatch();
const home = makeSquad(TEAMS.home, PITCH);
const away = makeSquad(TEAMS.away, PITCH);
const ball = makeBall(PITCH);
const input = makeInput(canvas);
const crowd = makeCrowd();
const audio = makeAudio();
// Static layers, baked once: the pitch and the stands never change per frame.
const pitchLayer = renderPitchLayer();
const standsLayer = renderStandsLayer(crowd);

let controlled = home[3];
let paused = false;
let stealCooldown = 0;
let kickGrace = 0;
let shootCharge = 0;
let time = 0;

function allPlayers() {
  return [...home, ...away];
}

function resetPositions(kickoffTeam) {
  for (const p of allPlayers()) {
    p.x = p.home.x;
    p.y = p.home.y;
    p.vx = 0;
    p.vy = 0;
    p.stamina = 100;
    p.dive = 0;
    p.hasBall = false;
  }
  resetBall(ball, PITCH);
  const taker = (kickoffTeam === 'home' ? home : away).find((p) => p.role === 'FW');
  ball.owner = taker;
  ball.x = taker.x;
  ball.y = taker.y;
  controlled = taker;
  kickGrace = 0.4;
}

const game = { match, home, away, ball, crowd, resetPositions };
controlled = ball.owner && ball.owner.team === 'home' ? ball.owner : pickControlled(home, ball);

function goalSideX(team) {
  return team === 'home' ? PITCH.right : PITCH.left;
}

function tryTrap() {
  if (ball.owner || kickGrace > 0) return;
  const speed = ballSpeed(ball);
  if (speed > 560) return;
  for (const p of allPlayers()) {
    if (Math.hypot(p.x - ball.x, p.y - ball.y) < 19) {
      ball.owner = p;
      ball.vx = 0;
      ball.vy = 0;
      ball.loft = 0;
      ball.lastTouch = p.team;
      if (p.team === 'home') controlled = p;
      return;
    }
  }
}

function trySteal(dt) {
  if (!ball.owner || stealCooldown > 0) return;
  const carrier = ball.owner;
  for (const p of allPlayers()) {
    if (p.team === carrier.team) continue;
    if (Math.hypot(p.x - carrier.x, p.y - carrier.y) < 21) {
      if (rng() < dt * 2.4) {
        ball.owner = p;
        ball.lastTouch = p.team;
        stealCooldown = 0.7;
        if (p.team === 'home') controlled = p;
        playClick(audio);
      }
      return;
    }
  }
}

function doPass() {
  if (!ball.owner || ball.owner !== controlled) return;
  const from = controlled;
  const dir = moveVector(input);
  const attackDir = TEAMS[from.team].attackDir;
  const wantX = dir.x !== 0 || dir.y !== 0 ? dir.x : attackDir;
  const wantY = dir.y;
  let best = null;
  let bestScore = -Infinity;
  for (const mate of (from.team === 'home' ? home : away)) {
    if (mate === from) continue;
    const dx = mate.x + mate.vx * 0.3 - from.x;
    const dy = mate.y + mate.vy * 0.3 - from.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 30) continue;
    const align = (dx * wantX + dy * wantY) / (dist || 1);
    const forward = attackDir * dx;
    const score = align * 2 + forward / 420 - dist / 900 + (mate.role === 'FW' ? 0.25 : 0);
    if (score > bestScore) {
      bestScore = score;
      best = mate;
    }
  }
  if (!best) return;
  const dx = best.x + best.vx * 0.3 - from.x;
  const dy = best.y + best.vy * 0.3 - from.y;
  const dist = Math.hypot(dx, dy);
  const power = Math.max(360, Math.min(660, dist * 1.7));
  kickBall(ball, dx, dy, power, 0);
  ball.lastTouch = from.team;
  kickGrace = 0.3;
  playKick(audio, 0.4);
}

function doMousePass() {
  if (!ball.owner || ball.owner !== controlled) return;
  const from = controlled;
  const dx = input.mouse.clickX - from.x;
  const dy = input.mouse.clickY - from.y;
  const dist = Math.hypot(dx, dy);
  if (dist < 24) return;
  const power = Math.max(340, Math.min(680, dist * 1.7));
  kickBall(ball, dx, dy, power, 0);
  ball.lastTouch = from.team;
  kickGrace = 0.3;
  playKick(audio, 0.4);
}

function doShoot() {
  if (!ball.owner || ball.owner !== controlled) return;
  const from = controlled;
  const attackDir = TEAMS[from.team].attackDir;
  const gx = goalSideX(from.team);
  const aimY = 360 + moveVector(input).y * 55;
  const dx = gx - from.x;
  const dy = aimY - from.y;
  const power = 540 + shootCharge * 560;
  const loft = shootCharge * 115;
  kickBall(ball, dx, dy, power, loft);
  ball.lastTouch = from.team;
  kickGrace = 0.35;
  playKick(audio, 0.5 + shootCharge);
  shootCharge = 0;
}

function update(dt) {
  const prev = match.phase;
  updateMatch(match, dt);
  if (prev === 'goal' && match.phase === 'kickoff') {
    resetPositions(match.lastScorer === 'home' ? 'away' : 'home');
  }
  if (prev === 'halftime' && match.phase === 'kickoff') {
    resetPositions('away');
  }
  if (prev === 'play' && match.phase === 'halftime') playWhistle(audio, 2);
  if (prev !== 'fulltime' && match.phase === 'fulltime') playWhistle(audio, 3);

  stealCooldown = Math.max(0, stealCooldown - dt);
  kickGrace = Math.max(0, kickGrace - dt);

  if (match.phase === 'play') {
    // The human drives the controlled player.
    const mv = moveVector(input);
    updatePlayer(controlled, mv, wantSprint(input), dt);
    clampToPitch(controlled, PITCH);
    // The rest of both teams think for themselves.
    updateTeamAI(home, away, ball, controlled, dt, rng);
    updateTeamAI(away, home, ball, null, dt, rng);
    separatePlayers(allPlayers(), PITCH);
    for (const p of allPlayers()) clampToPitch(p, PITCH);

    // The ball follows its owner, or rolls free.
    if (ball.owner) {
      const o = ball.owner;
      const dir = TEAMS[o.team].attackDir;
      ball.x = o.x + dir * 17 + o.vx * 0.02;
      ball.y = o.y + o.vy * 0.02;
      ball.loft = 0;
    } else {
      updateBall(ball, PITCH, dt);
      // Behind the goal lines, outside the mouth, the boards bounce it back.
      const inMouth = ball.y > PITCH.goalTop + 4 && ball.y < PITCH.goalBottom - 4;
      if (!inMouth && ball.x < PITCH.left + 7) {
        ball.x = PITCH.left + 7;
        ball.vx = Math.abs(ball.vx) * 0.55;
      }
      if (!inMouth && ball.x > PITCH.right - 7) {
        ball.x = PITCH.right - 7;
        ball.vx = -Math.abs(ball.vx) * 0.55;
      }
      tryTrap();
    }
    trySteal(dt);

    // Switch control to whoever has the ball on the home team, or to the
    // nearest home outfielder when the ball is loose and far away.
    if (ball.owner && ball.owner.team === 'home' && ball.owner !== controlled) {
      controlled = ball.owner;
    }
    if (!ball.owner) {
      const nearest = pickControlled(home, ball);
      if (Math.hypot(controlled.x - ball.x, controlled.y - ball.y) > 260) {
        controlled = nearest;
      }
    }

    // A goal?
    const scorer = crossedGoalLine(ball);
    if (scorer) {
      celebrateGoal(match, scorer);
      crowdCheer(crowd);
      playCheer(audio);
      playWhistle(audio, 1);
      ball.owner = null;
    }
  }
  updateCrowd(crowd, dt);
}

// Input actions run once per rendered frame, not once per physics step:
// otherwise one key press would fire a pass five times on a slow machine.
function handleActions(gameDt) {
  if (match.phase !== 'play' || paused) return;
  if (wantPass(input)) doPass();
  if (input.mouse.clicked) doMousePass();
  if (shootKeyDown(input)) {
    shootCharge = Math.min(0.85, shootCharge + gameDt);
  } else if (shootCharge > 0.05) {
    doShoot();
  } else {
    shootCharge = 0;
  }
}

function draw() {
  ctx.clearRect(0, 0, 1280, 720);
  ctx.drawImage(pitchLayer, 0, 0);
  ctx.drawImage(standsLayer, 0, 0);
  // Players, furthest first is unnecessary here: draw away, then home, then ball.
  const ordered = [...away, ...home].sort((a, b) => a.y - b.y);
  for (const p of ordered) drawPlayer(ctx, p, p === controlled && match.phase !== 'fulltime', time);
  drawBall(ctx, ball);
  drawCrowdDynamic(ctx, crowd, time);
  drawScoreboard(ctx, match);
  if (match.phase === 'kickoff') {
    drawBanner(ctx, 'KICK-OFF', 'Derbi Fajar — Fajar United vs Samudra FC', '#ffd23e');
  } else if (match.phase === 'goal') {
    const name = match.lastScorer === 'home' ? 'FAJAR' : 'SAMUDRA';
    drawBanner(ctx, 'GOOOL!', `${name} mencetak gol — ${match.scoreHome} : ${match.scoreAway}`, '#ffd23e');
  } else if (match.phase === 'halftime') {
    drawBanner(ctx, 'BABAK 2', `Skor sementara ${match.scoreHome} : ${match.scoreAway}`, '#ffffff');
  }
  if (match.phase === 'fulltime') drawFullTime(ctx, match);
  if (shootCharge > 0.05 && match.phase === 'play') drawChargeMeter(ctx, shootCharge / 0.85);
  drawHints(ctx, audio.muted);
  if (paused) drawPaused(ctx);
}

let last = 0;
let acc = 0;
const STEP = 1 / 60;
function frame(t) {
  requestAnimationFrame(frame);
  const now = t || 0;
  let gap = (now - last) / 1000;
  last = now;
  if (!(gap > 0) || gap > 0.25) gap = 0.016;
  time = now;
  if (wantPause(input)) {
    paused = !paused;
    playClick(audio);
  }
  if (wantMute(input)) toggleMute(audio);
  if (wantRestart(input) && match.phase === 'fulltime') {
    resetMatch(match);
    resetPositions('home');
    playClick(audio);
  }
  unlockAudio(audio);
  // Fixed timestep: the physics always advances in 1/60 s steps, up to 5 a
  // frame, so a slow machine runs the match slower instead of breaking it.
  let gameDt = 0;
  if (!paused) {
    acc += gap;
    let steps = 0;
    while (acc >= STEP && steps < 5) {
      update(STEP);
      acc -= STEP;
      steps++;
      gameDt += STEP;
    }
    if (steps === 5) acc = 0;
    handleActions(gameDt);
  }
  draw();
  endFrame(input);
}

// The game must be playable the moment it opens, so the first frame runs now.
resetPositions('home');
if (scene) {
  applyScene(game, scene);
  controlled = ball.owner && ball.owner.team === 'home' ? ball.owner : pickControlled(home, ball);
}
requestAnimationFrame(frame);
window.__derbiFajar = game;
