// scenes.js — staged states for screenshots: real game states, set up by ?scene=.
import { crowdCheer } from './crowd.js';

function place(squad, spots) {
  squad.forEach((p, i) => {
    p.x = spots[i][0];
    p.y = spots[i][1];
    p.vx = 0;
    p.vy = 0;
    p.stamina = 100;
    p.dive = 0;
  });
}

// Spots are [x, y] per squad member: GK, DF, DF, FW, FW.
const SPOTS = {
  playHome: [
    [128, 360],
    [330, 210],
    [330, 510],
    [560, 300],
    [700, 420],
  ],
  playAway: [
    [1152, 360],
    [950, 210],
    [950, 510],
    [760, 250],
    [820, 480],
  ],
  attackHome: [
    [128, 360],
    [480, 200],
    [470, 520],
    [880, 300],
    [985, 385],
  ],
  attackAway: [
    [1140, 360],
    [1020, 300],
    [1010, 470],
    [860, 250],
    [900, 520],
  ],
};

export function applyScene(game, name) {
  const { match, home, away, ball, crowd } = game;
  if (name === 'play') {
    match.scoreHome = 1;
    match.scoreAway = 0;
    match.clock = 72;
    match.half = 1;
    match.phase = 'play';
    match.phaseTimer = 0;
    match.halftimeShown = false;
    place(home, SPOTS.playHome);
    place(away, SPOTS.playAway);
    ball.owner = home[4];
    ball.x = home[4].x + 16;
    ball.y = home[4].y + 6;
    ball.vx = 0;
    ball.vy = 0;
    ball.loft = 0;
    ball.trail.length = 0;
  } else if (name === 'attack') {
    match.scoreHome = 1;
    match.scoreAway = 0;
    match.clock = 125;
    match.half = 2;
    match.phase = 'play';
    match.phaseTimer = 0;
    match.halftimeShown = true;
    place(home, SPOTS.attackHome);
    place(away, SPOTS.attackAway);
    // The keeper sets for a dive; the shooter has the ball at the box edge.
    away[0].x = 1130;
    away[0].y = 352;
    ball.owner = home[4];
    ball.x = home[4].x + 18;
    ball.y = home[4].y + 4;
    ball.vx = 0;
    ball.vy = 0;
    ball.loft = 0;
    ball.trail.length = 0;
  } else if (name === 'goal') {
    match.scoreHome = 2;
    match.scoreAway = 0;
    match.clock = 126;
    match.half = 2;
    match.phase = 'goal';
    match.phaseTimer = 0.7;
    match.halftimeShown = true;
    match.lastScorer = 'home';
    match.goalFlash = 1;
    place(home, SPOTS.attackHome);
    place(away, SPOTS.attackAway);
    home[4].x = 1010;
    home[4].y = 400;
    home[3].x = 900;
    home[3].y = 330;
    away[0].x = 1150;
    away[0].y = 410;
    away[0].dive = 1;
    // The ball is in the net; the crowd is already on its feet.
    ball.owner = null;
    ball.x = 1206;
    ball.y = 360;
    ball.vx = 0;
    ball.vy = 0;
    ball.loft = 0;
    ball.trail.length = 0;
    crowdCheer(crowd);
    crowd.excitement = 1;
  } else if (name === 'fulltime') {
    match.scoreHome = 2;
    match.scoreAway = 1;
    match.clock = 150;
    match.half = 2;
    match.phase = 'fulltime';
    match.phaseTimer = 0;
    match.halftimeShown = true;
    place(home, SPOTS.playHome);
    place(away, SPOTS.playAway);
    ball.owner = null;
    ball.x = 640;
    ball.y = 360;
    ball.vx = 0;
    ball.vy = 0;
    ball.loft = 0;
    ball.trail.length = 0;
  } else {
    // kickoff: a fresh match, Fajar to start.
    match.clock = 0;
    match.half = 1;
    match.scoreHome = 0;
    match.scoreAway = 0;
    match.phase = 'kickoff';
    match.phaseTimer = 0;
    match.halftimeShown = false;
    game.resetPositions('home');
  }
}
