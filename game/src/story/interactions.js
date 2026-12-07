// What happens when Pell looks at, uses or talks to each hotspot, or uses a carried item on it.
// The puzzles follow the story: the gull wants fish, the cat wants fish more, the lamp wants what
// Amos's logbook says it wants, and Ottilie only parts with her brother's tinderbox once Pell knows why.
import { ITEMS } from '../world/items.js';
import { hasItem } from '../world/state.js';
import { talkToOttilie } from './ottilieTalk.js';

/** What Pell says on a right-click (look) at each hotspot. */
const LOOKS = {
  shedDoor: "Ottilie's net shed. It smells of tar, rope and forty years of herring.",
  ottilie: 'Ottilie Brack, net-mender, sister of the late keeper. Her bonnet has its own weather.',
  crate: "A crate of smoked herring marked FERRY STORES. Ottilie is guarding it like treasure.",
  bell: "The harbour bell. For fog and funerals, Ottilie says.",
  lighthouseDoor: 'The lighthouse door: oak, iron bands, and a big brass keyhole.',
  beacon: 'The beacon is dark. Somewhere out in the fog, the Mildred Ann is counting on it.',
  boat: "Ottilie's rowboat, the Little Dab. Its paint is older than I am.",
  gull: "Captain Grabbit. Something brass glints in his beak. He looks like he's never once said sorry.",
  lamp: 'The great lamp, ringed in glass prisms. One flame in there could reach ten miles out to sea.',
  logbook: "Amos Brack's logbook, open at the last page he wrote.",
  window: 'Out in the fog a single lamp bobs and wanders: the Mildred Ann, feeling her way in blind.',
  stairs: 'One hundred and twelve steps down. I counted them on the way up. Twice.',
  oilCan: "The keeper's oil can. Empty, but it'll carry oil if I can find some.",
  shedExit: 'Back out to the quay and the cold.',
  barrel: 'A barrel of fish oil with a brass tap. LAMP OIL, it says, in Amos\'s square letters.',
  nets: 'Nets hung to dry in great swags. Ottilie can mend a hole faster than a fish can find it.',
  shedWindow: 'The sky is going from peach to plum. Not long now.',
  bench: "Ottilie's workbench: netting needles, cork floats, a mug of something gone cold.",
  cat: "Biscuit, Ottilie's cat. Round, orange and, by reputation, armed.",
};

/** A right-click on a hotspot. */
export async function lookAt(api, spot) {
  if (spot.id === 'cat' && api.state.flags.catFed) return api.say('pell', 'Biscuit, off the barrel at last, and wholly occupied with a herring.');
  await api.say('pell', LOOKS[spot.id] ?? `It's the ${spot.name}.`);
}

/** A right-click on an item in the strip. */
export async function lookAtItem(api, itemId) {
  await api.say('pell', ITEMS[itemId].look);
}

/** A left-click on a hotspot with no item selected. */
export async function useSpot(api, spot) {
  const handler = USES[spot.id];
  if (handler) return handler(api, spot);
  return lookAt(api, spot);
}

/** A left-click on a hotspot with an item selected. */
export async function useItemOn(api, itemId, spot) {
  const key = `${itemId}>${spot.id}`;
  if (ITEM_USES[key]) return ITEM_USES[key](api);
  if (spot.id === 'ottilie') return api.say('ottilie', itemId === 'herring' ? "I've eaten enough herring to sink a ferry. Keep it." : 'And what would I do with that, love?');
  if (spot.id === 'gull') return api.say('gull', 'KRAAK! (The Captain is not interested in anything that does not smell of fish.)');
  if (spot.id === 'cat' && !api.state.flags.catFed) return api.say('pell', "Biscuit doesn't stir. She'd only wake for something that smells delicious.");
  return api.say('pell', `Using the ${ITEMS[itemId].name} on the ${spot.name} won't help anyone.`);
}

const USES = {
  async shedDoor(api) {
    api.sfx('door');
    api.goto('netShed', 'fromQuay');
  },
  async shedExit(api) {
    api.sfx('door');
    api.goto('quay', 'fromShed');
  },
  async ottilie(api) {
    await talkToOttilie(api);
  },
  async crate(api) {
    const { state } = api;
    if (hasItem(state, 'herring')) return api.say('pell', "One smelly herring in my coat is plenty, thank you.");
    if (!state.flags.herringOk) {
      if (!state.flags.crateWarned) {
        state.flags.crateWarned = true;
        return api.say('pell', "Ottilie's watching me over her pipe. I'd better ask her first.");
      }
      await api.say('pell', '(whispering) Sorry, ferry folk. It is for a good cause.');
      api.give('herring');
      api.sfx('pickup');
      state.counts.herringTaken++;
      state.flags.herringStolen = true;
      return api.say('ottilie', 'I SAW that.');
    }
    api.give('herring');
    api.sfx('pickup');
    state.counts.herringTaken++;
    if (state.counts.herringTaken === 2) return api.say('ottilie', 'Another one? Are you a lamplighter or a pelican?');
    if (state.counts.herringTaken > 2) return api.say('ottilie', "That's the ferry's supper you're eating through, pelican.");
    return api.say('pell', 'One golden smoked herring. The Captain had better appreciate this.');
  },
  async gull(api) {
    await api.say('pell', 'Evening, Captain. Lovely key you have there. Fancy a trade?');
    await api.say('gull', 'SKRAAAK!');
    await api.say('pell', "I think that's gull for 'shiny for fishy'.");
  },
  async bell(api) {
    const { state } = api;
    state.counts.bell++;
    state.flags.bellRungAt = state.time;
    api.sfx('bell');
    await api.wait(0.7);
    if (state.counts.bell === 1) return api.say('ottilie', "That bell's for fog and funerals, not for fun.");
    if (state.counts.bell === 2) return api.say('ottilie', 'PELL WICKERY.');
    return api.say('ottilie', '...');
  },
  async lighthouseDoor(api) {
    const { state } = api;
    if (state.flags.doorUnlocked) {
      api.sfx('door');
      state.flags.visitedLamp = true;
      api.goto('lampRoom', 'fromQuay');
      return;
    }
    await api.say('pell', "Locked tight. Amos wore the key on a string round his neck. Then it went... somewhere.");
  },
  async beacon(api) {
    await lookAt(api, { id: 'beacon' });
  },
  async lamp(api) {
    const f = api.state.flags;
    const missing = [];
    if (!f.wickFitted) missing.push('a new wick');
    if (!f.lampOiled) missing.push('oil');
    if (missing.length) return api.say('pell', `The great lamp is cold. It needs ${missing.join(' and ')} before it needs a flame.`);
    return api.say('pell', "Wick fitted, oil in. All it wants now is a spark.");
  },
  async logbook(api) {
    const { state } = api;
    await api.say('log', "KEEPER'S LOG, A. Brack. Lamp wants a new wick before winter. Nothing burns true but Ottilie's tarred twine. She will grumble, but she'll give it if asked kindly.");
    await api.say('log', "Oil from the shed barrel. My tinderbox is with Ottilie: she keeps it dry for me. She has not struck a flame since the storm of '89 took Father's boat.");
    await api.say('log', 'If anyone reads this but me: the Mildred Ann comes in on the first foggy Thursday. Keep the light.');
    if (!state.flags.readLog) {
      state.flags.readLog = true;
      await api.say('pell', "Today's a foggy Thursday. I should talk to Ottilie about her twine.");
    }
  },
  async oilCan(api) {
    const { state } = api;
    api.give('oilCan');
    api.sfx('pickup');
    state.flags.tookCan = true;
    await api.say('pell', 'An oil can, dry as a biscuit. It rattles hopefully.');
  },
  async stairs(api) {
    api.sfx('door');
    api.goto('quay', 'fromLighthouse');
  },
  async barrel(api) {
    const { state } = api;
    if (!state.flags.catFed) return api.say('pell', "Biscuit is asleep on the lid. Ottilie says she bites like a conger eel. I'm not reaching past her.");
    if (hasItem(state, 'oilCanFull') || state.flags.lampOiled) return api.say('pell', 'I have all the oil the great lamp can drink.');
    return api.say('pell', "Plenty of lamp oil in here. I'd need something to carry it in.");
  },
  async cat(api) {
    if (api.state.flags.catFed) return api.say('cat', 'Mrrp. (Biscuit does not look up from her herring.)');
    await api.say('pell', 'Biscuit? Could you possibly move?');
    await api.say('cat', 'Mrrrrr... (She opens one eye. It says no.)');
  },
};

const ITEM_USES = {
  async 'herring>gull'(api) {
    const { state } = api;
    await api.say('pell', 'One herring, Captain. Golden, smoked and all yours.');
    api.take('herring');
    api.sfx('gull');
    state.flags.gullFed = true;
    state.flags.gullFedAt = state.time;
    await api.wait(0.6);
    api.give('brassKey');
    api.sfx('pickup');
    await api.say('pell', "He dropped it! Amos's key, still warm from his beak.");
  },
  async 'herring>cat'(api) {
    const { state } = api;
    await api.say('pell', 'Biscuit... smell this.');
    api.take('herring');
    api.sfx('cat');
    state.flags.catFed = true;
    await api.say('cat', 'MRRAOW! (Biscuit pours off the barrel and seizes the herring.)');
  },
  async 'brassKey>lighthouseDoor'(api) {
    const { state } = api;
    api.take('brassKey');
    api.sfx('unlock');
    state.flags.doorUnlocked = true;
    await api.say('pell', 'The lock turns with a groan like an old man getting up. The door is open.');
  },
  async 'oilCan>barrel'(api) {
    const { state } = api;
    if (!state.flags.catFed) return api.say('pell', "Not with Biscuit on the lid. I value my fingers.");
    api.swap('oilCan', 'oilCanFull');
    api.sfx('pour');
    await api.say('pell', 'Glug, glug, glug. A full can of lamp oil.');
  },
  async 'twine>lamp'(api) {
    api.take('twine');
    api.state.flags.wickFitted = true;
    api.sfx('pickup');
    await api.say('pell', "I twist Ottilie's tarred twine into a fat new wick and seat it in the burner.");
  },
  async 'oilCanFull>lamp'(api) {
    api.take('oilCanFull');
    api.state.flags.lampOiled = true;
    api.sfx('pour');
    await api.say('pell', 'The reservoir drinks the whole can. It smells like supper and storms.');
  },
  async 'oilCan>lamp'(api) {
    await api.say('pell', 'Pouring nothing into the lamp would be very poetic, and no use at all.');
  },
  async 'tinderbox>lamp'(api) {
    const f = api.state.flags;
    if (!f.wickFitted || !f.lampOiled) return api.say('pell', "Strike a spark now and I'd be lighting nothing. Wick and oil first.");
    api.take('tinderbox');
    await api.say('pell', 'Flint, steel... for Amos, and for Ottilie.');
    api.sfx('ignite');
    f.lampLit = true;
    await api.wait(1.2);
    await api.say('pell', "It's lit! The lens throws the light ten miles into the fog!");
    api.startEnding();
  },
  async 'herring>lamp'(api) {
    await api.say('pell', 'A smoked-herring lamp. A bright idea, but no.');
  },
  async 'brassKey>gull'(api) {
    await api.say('gull', 'KRAK. (He has had quite enough of that key, thank you.)');
  },
};
