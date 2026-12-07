// What Ottilie remembers of Pell's evening, and how far the night's work has come. Her lines are
// chosen from these memories, and the HUD shows them, so what Pell does visibly sticks.

/** Each thing Ottilie has seen Pell do, newest knowledge last. */
export function ottilieMemories(state) {
  const f = state.flags;
  const c = state.counts;
  const list = [];
  if (f.herringStolen) list.push('you pinched a herring');
  else if (c.herringTaken >= 1) list.push('you asked nicely for a herring');
  if (c.herringTaken >= 2) list.push('you took a second one, pelican');
  if (c.bell > 0) list.push(c.bell === 1 ? 'you rang her bell once' : `you rang her bell ${c.bell} times`);
  if (f.gullFed) list.push('you fed Captain Grabbit');
  if (f.visitedLamp) list.push("you climbed Amos's tower");
  if (f.readLog) list.push("you read Amos's logbook");
  if (f.catFed) list.push('you fed Biscuit anyway');
  return list;
}

/** The puzzles of the night, in story order, and whether each is solved. */
export function puzzleProgress(state) {
  const f = state.flags;
  const has = (id) => state.inventory.includes(id);
  return [
    { name: 'Win the key from the gull', done: !!f.gullFed },
    { name: 'Open the lighthouse', done: !!f.doorUnlocked },
    { name: "Read Amos's log", done: !!f.readLog },
    { name: "Earn Ottilie's trust", done: !!f.gotTwine },
    { name: 'Move Biscuit', done: !!f.catFed },
    { name: 'Draw lamp oil', done: has('oilCanFull') || !!f.lampOiled },
    { name: 'Fit the wick', done: !!f.wickFitted },
    { name: 'Fill the lamp', done: !!f.lampOiled },
    { name: 'Light the beacon', done: !!f.lampLit },
  ];
}

/** The three things the great lamp needs, for the goal bar. */
export function lampNeeds(state) {
  const f = state.flags;
  return [
    { name: 'Key', done: !!f.doorUnlocked || state.inventory.includes('brassKey') },
    { name: 'Wick', done: !!f.wickFitted },
    { name: 'Oil', done: !!f.lampOiled },
    { name: 'Flame', done: !!f.lampLit },
  ];
}

/** Places Pell has stood in, of the three. */
export function placesVisited(state) {
  const seen = state.visited ?? {};
  return Object.keys(seen).length;
}
