// The director runs the story's little scripts: each line of dialogue, each choice, each walk and
// pause is a promise the story awaits, resolved by the player's click or by the game clock.
import { TYPE_SPEED } from '../world/config.js';

/** Show a line in the dialogue box; resolves when the player dismisses it. */
export function say(state, who, text, extra = {}) {
  return new Promise((resolve) => {
    state.dialogue = { who, text, shown: 0, choices: null, resolve, ...extra };
  });
}

/** Offer the player choices [{id, text}]; resolves with the chosen id. */
export function choose(state, who, prompt, choices, extra = {}) {
  return new Promise((resolve) => {
    state.dialogue = { who, text: prompt, shown: prompt.length, choices, hovered: -1, resolve, ...extra };
  });
}

/** Wait for game time to pass. */
export function wait(state, seconds) {
  return new Promise((resolve) => {
    state.waits = state.waits ?? [];
    state.waits.push({ until: state.time + seconds, resolve });
  });
}

/** Walk Pell to (x, y); resolves true on arrival, false if another walk replaced it. */
export function walkTo(state, x, y) {
  const player = state.player;
  if (player.onArrive) player.onArrive(false);
  return new Promise((resolve) => {
    player.targetX = x;
    player.targetY = y;
    player.moving = true;
    player.onArrive = resolve;
  });
}

/** Advance the dialogue box: finish typing, or dismiss the line. Returns true when it used the input. */
export function advanceDialogue(state) {
  const d = state.dialogue;
  if (!d) return false;
  if (d.choices) return true;
  if (d.shown < d.text.length) {
    d.shown = d.text.length;
    return true;
  }
  state.dialogue = null;
  d.resolve();
  return true;
}

/** Pick a dialogue choice by index. */
export function pickChoice(state, index) {
  const d = state.dialogue;
  if (!d || !d.choices || index < 0 || index >= d.choices.length) return false;
  state.dialogue = null;
  d.resolve(d.choices[index].id);
  return true;
}

/** Tick the typewriter and the timers. */
export function updateDirector(state, dt) {
  const d = state.dialogue;
  if (d && d.shown < d.text.length) d.shown = Math.min(d.text.length, d.shown + TYPE_SPEED * dt);
  if (state.waits && state.waits.length) {
    const due = state.waits.filter((w) => w.until <= state.time);
    state.waits = state.waits.filter((w) => w.until > state.time);
    for (const w of due) w.resolve();
  }
}
