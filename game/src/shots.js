// The moments the screenshots show, posed from the game's real state: ?shot=cover|lamp|shed|ending.
// Each sets the flags and inventory a real play-through has at that point, so the frame drawn is
// the game's own render of it.
import { SCENES } from './engine/stage.js';
import { placePlayer } from './engine/walker.js';

const POSES = {
  // On the quay: the Captain has just traded the key for a herring, Pell has pocketed a second one,
  // and Ottilie, who saw everything, has something to say. The lantern view rings every hotspot.
  cover(state) {
    Object.assign(state.flags, { askedBeacon: true, askedGull: true, herringOk: true, gullFed: true, gullFedAt: 11.9 });
    state.counts.herringTaken = 2;
    state.counts.ottilieChats = 1;
    state.inventory = ['brassKey', 'herring'];
    state.selectedItem = 'brassKey';
    state.showHints = true;
    placeAt(state, 'quay', { x: 694, y: 556, facing: -1 });
    state.dialogue = line('ottilie', "Fed Grabbit, did you? He dropped the key and you caught it like a cricketer. Amos would've laughed.");
    state.mouse = { x: 452, y: 236 };
  },
  // At the top of the tower: wick fitted, oil in hand, about to strike Amos's tinderbox.
  lamp(state) {
    Object.assign(state.flags, { doorUnlocked: true, visitedLamp: true, tookCan: true, readLog: true, gotTwine: true, wickFitted: true, catFed: true });
    state.inventory = ['oilCanFull', 'tinderbox', 'herring'];
    state.selectedItem = 'tinderbox';
    placeAt(state, 'lampRoom', { x: 430, y: 548, facing: 1 });
    state.mouse = { x: 652, y: 262 };
  },
  // In the net shed: Biscuit, asleep on the only barrel of lamp oil, declines to move.
  shed(state) {
    Object.assign(state.flags, { doorUnlocked: true, visitedLamp: true, tookCan: true, gullFed: true });
    state.inventory = ['oilCan', 'herring'];
    placeAt(state, 'netShed', { x: 880, y: 566, facing: 1 });
    state.dialogue = line('cat', 'Mrrrrr... (She opens one eye. It says no.)');
    state.mouse = { x: 1040, y: 352 };
  },
  // The end: the beacon blazing, the Mildred Ann coming in, and the tally of the night.
  ending(state) {
    Object.assign(state.flags, { doorUnlocked: true, gullFed: true, gullFedAt: -10, catFed: true, gotTwine: true, readLog: true, wickFitted: true, lampOiled: true, lampLit: true, ferryAt: 0, herringStolen: false });
    Object.assign(state.counts, { herringTaken: 2, bell: 1, ottilieChats: 3 });
    placeAt(state, 'quay', { x: 1000, y: 520, facing: -1 });
    state.screen = 'ending';
    state.endingTime = state.time - 6;
    state.mouse = { x: 1190, y: 560 };
  },
};

function line(who, text) {
  return { who, text, shown: text.length, choices: null, resolve: () => {} };
}

function placeAt(state, sceneId, at) {
  state.sceneId = sceneId;
  placePlayer(state, at);
}

/** Return the state posed for the named shot. */
export function poseShot(name, state) {
  state.screen = 'play';
  state.time = 12.3;
  (POSES[name] ?? POSES.cover)(state);
  if (!SCENES[state.sceneId]) state.sceneId = 'quay';
  return state;
}
