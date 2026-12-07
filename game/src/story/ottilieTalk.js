// Talking to Ottilie Brack. She remembers: the herring Pell pinched, the bell Pell rang, the gull Pell
// fed, and whether Pell has read what her late brother Amos wrote about her.
import { hasItem } from '../world/state.js';
import { ottilieMemories } from './memory.js';

/** The greeting depends on what Pell has done since they last spoke. */
function greeting(state) {
  const f = state.flags;
  const c = state.counts;
  if (f.herringStolen && !f.mentionedTheft) {
    f.mentionedTheft = true;
    return { text: "Before you say a word: I saw that herring go into your coat. Ask next time, you magpie.", memory: 'you pinched a herring' };
  }
  if (c.bell >= 3 && !f.mentionedBell) {
    f.mentionedBell = true;
    return { text: 'Ring that bell once more and I will hang YOU from the crossbeam, lamplighter.', memory: `you rang her bell ${c.bell} times` };
  }
  if (f.gullFed && !f.mentionedGull) {
    f.mentionedGull = true;
    return { text: "Fed Grabbit, did you? He dropped the key and you caught it like a cricketer. Amos would've laughed.", memory: 'you fed Captain Grabbit' };
  }
  if (f.catFed && !f.mentionedCat) {
    f.mentionedCat = true;
    return { text: 'Biscuit is asleep on the floor with a belly full of ferry herring. I said NOT the cat. ...She looks happy, mind.', memory: 'you fed Biscuit' };
  }
  if (f.visitedLamp && !f.mentionedTower) {
    f.mentionedTower = true;
    return { text: "Been up the tower, then. Still smells of Amos and his awful tobacco, I'd wager.", memory: "you climbed Amos's tower" };
  }
  if (c.ottilieChats === 0) return { text: 'Evening, little lamplighter. Come to stare at the dark tower like the rest of the quay?', memory: null };
  return { text: "Still here? The ferry's not getting any further away, you know.", memory: null };
}

/** Which questions Pell can ask right now. */
export function topics(state) {
  const f = state.flags;
  const list = [];
  if (!f.askedBeacon) list.push({ id: 'beacon', text: 'Why is the beacon dark tonight?' });
  if (f.askedBeacon && !f.askedGull) list.push({ id: 'gull', text: 'A gull stole the lighthouse key?' });
  if (f.askedGull && !f.herringOk && !f.gullFed) list.push({ id: 'herring', text: 'Could I have a herring from the crate?' });
  if (f.readLog && !f.gotTwine) list.push({ id: 'amos', text: 'Amos wrote about you in his logbook.', fromMemory: true });
  if (f.tookCan && !f.askedOil && !hasItem(state, 'oilCanFull') && !f.lampOiled) list.push({ id: 'oil', text: 'Where would I find lamp oil?' });
  if (f.lampOiled && f.wickFitted && !f.lampLit) list.push({ id: 'ready', text: "The lamp's ready. Will you come and watch?" });
  list.push({ id: 'bye', text: 'I had better get on.' });
  return list;
}

/** One whole conversation: a greeting, then questions until Pell leaves. */
export async function talkToOttilie(api) {
  const { state } = api;
  const hello = greeting(state);
  state.counts.ottilieChats++;
  let prompt = hello.text;
  let memory = hello.memory;
  for (;;) {
    // Her line stays up with Pell's questions under it, beside what she remembers of the evening.
    const pick = await api.choose('ottilie', prompt, topics(state), { memory, memories: ottilieMemories(state) });
    prompt = 'Anything else, lamplighter?';
    memory = null;
    if (pick === 'bye') {
      await api.say('pell', 'I had better get on.');
      await api.say('ottilie', state.flags.gotTwine ? 'Go on, then. Strike it for both of us.' : 'Mind the fog. It eats lamplighters.');
      return;
    }
    await TOPICS[pick](api);
  }
}

const TOPICS = {
  async beacon(api) {
    const { state } = api;
    await api.say('pell', 'Why is the beacon dark tonight?');
    await api.say('ottilie', 'My brother Amos kept that light forty years. Since he passed in the spring, nobody has climbed the tower.');
    await api.say('ottilie', "And the Mildred Ann comes in tonight through the fog, with nothing to steer by but luck.");
    await api.say('pell', "Then I'll light it. That's what lamplighters are for.");
    await api.say('ottilie', "With what? The door's locked, and the key was stolen. By a gull.");
    state.flags.askedBeacon = true;
  },
  async gull(api) {
    const { state } = api;
    await api.say('pell', 'A gull stole the lighthouse key?');
    await api.say('ottilie', 'Captain Grabbit. That brute on the bollard. Snatched it off my windowsill the day after the funeral.');
    await api.say('ottilie', "He won't give it up for love. Shiny for fishy, that's his only price.");
    state.flags.askedGull = true;
  },
  async herring(api) {
    const { state } = api;
    await api.say('pell', 'Could I have a herring from the crate? For the Captain.');
    if (state.flags.herringStolen) {
      await api.say('ottilie', 'You already helped yourself, magpie. ...Oh, take what you need. The ferry folk will live.');
    } else {
      await api.say('ottilie', "Those are the ferry stores. ...Oh, go on, take one. And don't you dare feed it to my cat.");
    }
    state.flags.herringOk = true;
  },
  async amos(api) {
    const { state } = api;
    await api.say('pell', "Amos wrote about you. 'Nothing burns true but Ottilie's tarred twine.'");
    await api.say('ottilie', 'Did he now. Daft old lighthouse man.');
    await api.say('pell', "He wrote you keep his tinderbox. That you haven't struck a flame since the storm of '89.");
    await api.say('ottilie', "...The storm that took our father's boat. Amos lit the lamp that night and it wasn't enough.");
    await api.say('ottilie', 'Here. My twine, and his tinderbox. I kept it dry for him all these years. You strike it, for both of us.');
    api.give('twine');
    api.give('tinderbox');
    api.sfx('pickup');
    state.flags.gotTwine = true;
  },
  async oil(api) {
    const { state } = api;
    await api.say('pell', 'Where would I find lamp oil?');
    await api.say('ottilie', 'The barrel in my shed. Mind Biscuit: she sleeps on the lid and bites like a conger eel.');
    state.flags.askedOil = true;
  },
  async ready(api) {
    await api.say('pell', "The lamp's ready. Will you come and watch?");
    await api.say('ottilie', "I'll watch from here, love. Same as I did for Amos. Go on, before the Mildred Ann hits the Teeth.");
  },
};
