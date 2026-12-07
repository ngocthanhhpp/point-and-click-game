// The moments the screenshots show, posed from the game's real state: ?shot=cover|lamp|shed|ending.
// Each sets the flags and inventory a real play-through has at that point, so the frame drawn is
// the game's own render of it.
import { SCENES } from './engine/stage.js';
import { placePlayer } from './engine/walker.js';
import { topics } from './story/ottilieTalk.js';
import { ottilieMemories } from './story/memory.js';

const POSES = {
  // On the quay, back from the tower with Amos's logbook read: Ottilie greets Pell with what she
  // saw happen, her memories of the evening beside Pell's questions. The lantern rings every hotspot.
  cover(state) {
    Object.assign(state.flags, { askedBeacon: true, askedGull: true, herringOk: true, gullFed: true, gullFedAt: -10, doorUnlocked: true, visitedLamp: true, readLog: true, tookCan: true, mentionedGull: true });
    Object.assign(state.counts, { herringTaken: 2, bell: 2, ottilieChats: 1 });
    state.visited = { quay: true, lampRoom: true };
    state.inventory = ['herring', 'oilCan'];
    state.selectedItem = 'herring';
    state.showHints = true;
    placeAt(state, 'quay', { x: 800, y: 566, facing: -1 });
    state.dialogue = {
      who: 'ottilie',
      text: "Been up the tower, then. Still smells of Amos and his awful tobacco, I'd wager.",
      shown: 999,
      choices: topics(state),
      hovered: 0,
      memory: "you climbed Amos's tower",
      memories: ottilieMemories(state),
      resolve: () => {},
    };
    state.mouse = { x: 640, y: 174 };
  },
  // At the top of the tower: wick fitted, oil in hand, about to strike Amos's tinderbox.
  lamp(state) {
    Object.assign(state.flags, { doorUnlocked: true, visitedLamp: true, tookCan: true, readLog: true, gotTwine: true, wickFitted: true, catFed: true });
    state.inventory = ['oilCanFull', 'tinderbox', 'herring'];
    state.selectedItem = 'tinderbox';
    state.visited = { quay: true, lampRoom: true, netShed: true };
    placeAt(state, 'lampRoom', { x: 430, y: 548, facing: 1 });
    state.mouse = { x: 652, y: 262 };
  },
  // In the net shed: Biscuit, asleep on the only barrel of lamp oil, declines to move.
  shed(state) {
    Object.assign(state.flags, { doorUnlocked: true, visitedLamp: true, tookCan: true, gullFed: true });
    state.inventory = ['oilCan', 'herring'];
    state.visited = { quay: true, lampRoom: true, netShed: true };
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
    state.visited = { quay: true, lampRoom: true, netShed: true };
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
