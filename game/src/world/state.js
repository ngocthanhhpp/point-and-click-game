// The whole game's state in one object: where Pell is, what Pell carries, and what everyone remembers.

export function createGameState() {
  return {
    screen: 'title', // title | play | ending
    sceneId: 'quay',
    visited: { quay: true },
    player: { x: 640, y: 560, targetX: 640, targetY: 560, facing: 1, walkTime: 0, moving: false, onArrive: null },
    inventory: [],
    selectedItem: null,
    flags: {},
    // Counters the people of Saltmoss Quay remember: how often Pell rang the bell, took a herring...
    counts: { bell: 0, herringTaken: 0, ottilieChats: 0 },
    dialogue: null,
    narration: null,
    hover: null,
    showHints: false,
    mouse: { x: 640, y: 300 },
    time: 0,
    endingTime: 0,
    busy: false,
  };
}

export function hasItem(state, id) {
  return state.inventory.includes(id);
}

export function giveItem(state, id) {
  if (!state.inventory.includes(id)) state.inventory.push(id);
}

export function takeItem(state, id) {
  state.inventory = state.inventory.filter((i) => i !== id);
  if (state.selectedItem === id) state.selectedItem = null;
}

/** Swap one item for another in the same strip slot (an empty can becomes a full one). */
export function swapItem(state, from, to) {
  const at = state.inventory.indexOf(from);
  if (at === -1) giveItem(state, to);
  else state.inventory[at] = to;
  if (state.selectedItem === from) state.selectedItem = null;
}
