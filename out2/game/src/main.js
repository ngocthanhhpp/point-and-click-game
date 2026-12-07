// Boots the game: sizes the canvas, wires mouse and keyboard, runs the story's scripts through the
// director, and draws each frame. ?shot=<name> instead poses a fixed moment for the screenshots.
import { STAGE_H, VIEW_H, VIEW_W } from './world/config.js';
import { createGameState, giveItem, swapItem, takeItem } from './world/state.js';
import { SCENES, drawStage } from './engine/stage.js';
import { advanceDialogue, choose, pickChoice, say, updateDirector, wait, walkTo } from './engine/director.js';
import { clampToFloor, placePlayer, updateWalker } from './engine/walker.js';
import { lookAt, lookAtItem, useItemOn, useSpot } from './story/interactions.js';
import { BOX, choiceRows, drawDialogueBox } from './ui/dialogueBox.js';
import { drawObjectiveBar } from './ui/objectiveBar.js';
import { HINT_BUTTON, drawInventoryStrip, slotRects } from './ui/inventoryStrip.js';
import { actionLabel, drawActionLabel, drawGlints, drawHintRings } from './ui/hotspotMarkers.js';
import { drawCursor } from './ui/cursor.js';
import { drawEndingCard, drawTitleScreen } from './ui/screens.js';
import { playSfx, startAudio, toggleMute } from './audio/sound.js';
import { poseShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW_W;
canvas.height = VIEW_H;

let state = createGameState();

// ---- the story API the scripts in story/ act through ----
function storyApi() {
  return {
    state,
    say: (who, text, extra) => say(state, who, text, extra),
    choose: (who, prompt, choices, extra) => choose(state, who, prompt, choices, extra),
    wait: (s) => wait(state, s),
    sfx: playSfx,
    give: (id) => giveItem(state, id),
    take: (id) => takeItem(state, id),
    swap: (from, to) => swapItem(state, from, to),
    goto: (sceneId, entry) => changeScene(sceneId, entry),
    startEnding: () => { state.endingPending = true; },
  };
}

function changeScene(sceneId, entry) {
  state.sceneId = sceneId;
  state.visited = { ...state.visited, [sceneId]: true };
  placePlayer(state, SCENES[sceneId].entries[entry]);
  state.fadeAt = state.time;
}

function currentScene() {
  return SCENES[state.sceneId];
}

/** The hotspot under a point, topmost (smallest) first. */
function spotAt(x, y) {
  if (y >= STAGE_H) return null;
  const spots = currentScene().hotspots(state).filter(({ rect: [rx, ry, rw, rh] }) => x >= rx && x <= rx + rw && y >= ry && y <= ry + rh);
  spots.sort((a, b) => a.rect[2] * a.rect[3] - b.rect[2] * b.rect[3]);
  return spots[0] ?? null;
}

function slotAt(x, y) {
  return slotRects().find((s) => x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h) ?? null;
}

function inRect(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

// ---- running an interaction: walk over, turn, then act ----
async function interact(spot, mode) {
  const api = storyApi();
  const item = state.selectedItem;
  state.phase = 'walking';
  if (spot.walkTo && mode !== 'look') {
    const [tx, ty] = clampToFloor(currentScene(), spot.walkTo[0], spot.walkTo[1]);
    const arrived = await walkTo(state, tx, ty);
    if (!arrived) return;
  }
  const cx = spot.rect[0] + spot.rect[2] / 2;
  state.player.facing = spot.face ?? (cx >= state.player.x ? 1 : -1);
  state.phase = 'acting';
  state.pose = 'reach';
  setTimeout(() => { state.pose = 'idle'; }, 350);
  if (mode === 'look') await lookAt(api, spot);
  else if (item) {
    state.selectedItem = null;
    await useItemOn(api, item, spot);
  } else await useSpot(api, spot);
  state.phase = null;
  if (state.endingPending) runEnding();
}

async function runEnding() {
  state.endingPending = false;
  state.phase = 'acting';
  const api = storyApi();
  await api.wait(0.6);
  changeScene('quay', 'fromLighthouse');
  state.flags.ferryAt = state.time;
  playSfx('horn');
  await api.wait(2.2);
  await api.say('ottilie', 'Well. Would you look at that. Our light, back where it belongs.');
  await api.say('pell', "Amos's light. And yours, Ottilie. And the Mildred Ann's coming home.");
  playSfx('horn');
  state.screen = 'ending';
  state.endingTime = state.time;
  state.phase = null;
}

async function beginGame() {
  state.screen = 'play';
  state.phase = 'acting';
  changeScene('quay', 'start');
  await say(state, 'narrator', 'Saltmoss Quay, a foggy Thursday at dusk. The night ferry, the Mildred Ann, is due within the hour.');
  await say(state, 'pell', "The beacon's dark. No light, and the Mildred Ann will feel her way onto the Teeth. Someone has to light it.");
  await say(state, 'pell', "I'm an apprentice lamplighter. I suppose that someone is me.");
  state.phase = null;
}

// ---- input ----
function toView(event) {
  const r = canvas.getBoundingClientRect();
  return [((event.clientX - r.left) / r.width) * VIEW_W, ((event.clientY - r.top) / r.height) * VIEW_H];
}

function onPointerMove(event) {
  const [x, y] = toView(event);
  state.mouse = { x, y };
  if (state.dialogue?.choices) state.dialogue.hovered = (choiceRows(state.dialogue).find((r) => inRect(x, y, r)) ?? { index: -1 }).index;
  state.hoverSlot = slotAt(x, y)?.index ?? -1;
}

function onPointerDown(event) {
  event.preventDefault();
  startAudio();
  const [x, y] = toView(event);
  state.mouse = { x, y };
  const right = event.button === 2;
  if (state.screen === 'title') return void beginGame();
  if (state.screen === 'ending') {
    if (state.time - state.endingTime > 2.5) restart();
    return;
  }
  if (state.dialogue) {
    if (state.dialogue.choices) {
      const row = choiceRows(state.dialogue).find((r) => inRect(x, y, r));
      if (row) { playSfx('click'); pickChoice(state, row.index); }
    } else advanceDialogue(state);
    return;
  }
  if (state.phase === 'acting') return;

  if (y >= STAGE_H) {
    if (inRect(x, y, HINT_BUTTON)) { state.showHints = !state.showHints; playSfx('click'); return; }
    const slot = slotAt(x, y);
    const id = slot ? state.inventory[slot.index] : null;
    if (!id) { state.selectedItem = null; return; }
    if (right) { state.phase = 'acting'; lookAtItem(storyApi(), id).then(() => { state.phase = null; }); return; }
    state.selectedItem = state.selectedItem === id ? null : id;
    playSfx('click');
    return;
  }
  if (right && state.selectedItem) { state.selectedItem = null; return; }
  const spot = spotAt(x, y);
  if (spot) return void interact(spot, right ? 'look' : 'use');
  if (right) return;
  const [tx, ty] = clampToFloor(currentScene(), x, y);
  state.phase = null;
  walkTo(state, tx, ty);
}

function onKeyDown(event) {
  if (event.key === 'Tab') { event.preventDefault(); state.showHints = !state.showHints; return; }
  if (event.key === 'm' || event.key === 'M') { toggleMute(); return; }
  if (state.screen === 'title' && (event.key === 'Enter' || event.key === ' ')) { startAudio(); beginGame(); return; }
  if (state.screen === 'ending' && event.key === 'Enter' && state.time - state.endingTime > 2.5) { restart(); return; }
  const digit = Number(event.key);
  if (state.dialogue) {
    if (state.dialogue.choices && digit >= 1) pickChoice(state, digit - 1);
    else if (event.key === ' ' || event.key === 'Enter') { event.preventDefault(); advanceDialogue(state); }
    return;
  }
  if (digit >= 1 && digit <= 7) {
    const id = state.inventory[digit - 1];
    state.selectedItem = id && state.selectedItem !== id ? id : null;
  }
  if (event.key === 'Escape') state.selectedItem = null;
}

function restart() {
  state = createGameState();
  state.screen = 'title';
}

// ---- frame ----
function hoverInfo() {
  const { x, y } = state.mouse;
  if (state.screen !== 'play' || state.dialogue || state.phase === 'acting') return { kind: 'walk', label: null };
  if (y >= STAGE_H) {
    const slot = slotAt(x, y);
    const id = slot ? state.inventory[slot.index] : null;
    return { kind: id ? 'use' : 'walk', label: null, overStrip: true };
  }
  const spot = spotAt(x, y);
  if (!spot) return { kind: 'walk', label: null };
  return { kind: spot.kind, label: actionLabel(spot, state.selectedItem), spot };
}

export function renderFrame() {
  const scene = currentScene();
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  if (state.screen === 'title') {
    drawStage(ctx, state, SCENES.quay, { withPlayer: false });
    drawTitleScreen(ctx, state.time);
    drawCursor(ctx, 'use', state.mouse.x, state.mouse.y, state.time, null);
    return;
  }
  drawStage(ctx, state, scene);
  const hover = hoverInfo();
  const spots = scene.hotspots(state);
  if (state.screen === 'play') {
    if (state.showHints) drawHintRings(ctx, spots, state.time);
    else if (!state.dialogue) drawGlints(ctx, spots, state.time);
  }
  drawObjectiveBar(ctx, state);
  if (hover.label) drawActionLabel(ctx, hover.label, state.selectedItem ? null : 'left-click to act • right-click to look');
  drawDialogueBox(ctx, state.dialogue, state.time);
  drawInventoryStrip(ctx, state, scene.title, state.time);
  if (state.fadeAt !== undefined && state.time - state.fadeAt < 0.5) {
    ctx.fillStyle = `rgba(8,6,14,${1 - (state.time - state.fadeAt) / 0.5})`;
    ctx.fillRect(0, 0, VIEW_W, STAGE_H);
  }
  if (state.screen === 'ending') drawEndingCard(ctx, state, state.time);
  const overDialogue = state.dialogue && inRect(state.mouse.x, state.mouse.y, { ...BOX, h: 260 });
  drawCursor(ctx, overDialogue ? 'talk' : hover.kind, state.mouse.x, state.mouse.y, state.time, hover.overStrip ? null : state.selectedItem);
}

function tick(dt) {
  state.time += dt;
  updateDirector(state, dt);
  updateWalker(state, currentScene(), dt, () => playSfx('step'));
}

function fitCanvas() {
  const scale = Math.min(window.innerWidth / VIEW_W, window.innerHeight / VIEW_H);
  canvas.style.width = `${VIEW_W * scale}px`;
  canvas.style.height = `${VIEW_H * scale}px`;
}

function boot() {
  fitCanvas();
  window.addEventListener('resize', fitCanvas);
  const shot = new URLSearchParams(location.search).get('shot');
  if (shot) {
    state = poseShot(shot, createGameState());
    renderFrame();
    document.body.dataset.ready = '1';
    return;
  }
  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  window.addEventListener('keydown', onKeyDown);
  // Test hook: lets an automated play-through read the state.
  window.__lamplighter = { get state() { return state; }, spotAt };
  let last = performance.now();
  function frame(now) {
    tick(Math.min(0.05, (now - last) / 1000));
    last = now;
    renderFrame();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

boot();
