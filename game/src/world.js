// The puzzles: what happens when Mira reaches a hotspot, with or without an item
// in hand. Every branch answers at once in dialogue — nothing silently fails —
// and the two NPCs remember what Mira did for them.

import { CAT_LINES, GULL_LINES, SCENES, hintFor } from './config.js';
import { giveItem, hasItem, say, takeItem, walkTo } from './state.js';
import { sfx } from './audio.js';

function changeScene(state, scene, x) {
  state.scene = scene;
  state.miraX = x;
  state.miraTarget = null;
  state.walking = false;
  state.selected = null;
}

/** The line shown when an item is used where it does not belong. */
function wrongUse(state, itemName) {
  say(state, { speaker: 'Mira', text: `The ${itemName} does not belong here. Think, keeper.` });
  sfx.locked();
}

/**
 * Run the hotspot's action. `item` is the selected inventory id, or null.
 * Returns nothing; the effect is dialogue, items, flags, or a scene change.
 */
export function actOnHotspot(state, hotspot, item) {
  const id = hotspot.id;
  state.steps += 1;
  state.selected = null;

  // --- Using an item on a hotspot -------------------------------------------
  if (item) {
    if (id === 'chest' && item === 'key' && !state.flags.chestOpen) return unlockChest(state);
    if (id === 'gate' && item === 'oil' && !state.flags.gateOpen) return oilGate(state);
    if (id === 'gull' && item === 'fish' && !state.flags.pipFed) return feedGull(state);
    if (id === 'lighthouseDoor' && item === 'key' && !state.flags.doorOpen) return unlockDoor(state);
    if (id === 'lens' && item === 'cloth' && !state.flags.lensClean) return cleanLens(state);
    if (id === 'lamp' && item === 'oil' && !state.flags.lampFilled) return fillLamp(state);
    if (id === 'lamp' && item === 'flint' && state.flags.lampFilled && !state.flags.lampLit) return lightLamp(state);
    if (id === 'lamp' && item === 'flint' && !state.flags.lampFilled) {
      say(state, { speaker: 'Mira', text: 'Sparks on a dry lamp are just sparks. Fill it with oil first.' });
      sfx.locked();
      return;
    }
    const names = { key: 'Brass Key', oil: 'Oil Can', flint: 'Flint Striker', cloth: 'Lens Cloth', fish: 'Smoked Fish' };
    return wrongUse(state, names[item] ?? item);
  }

  // --- Plain clicks ----------------------------------------------------------
  switch (id) {
    case 'keyHook':
      if (hasItem(state, 'key')) return say(state, { speaker: 'Mira', text: 'The hook is empty now. The key is in my pocket, where it belongs.' });
      giveItem(state, 'key');
      sfx.pickup();
      return say(state, [
        { speaker: 'Mira', text: 'The brass key, warm from the fire. It opens the sea chest — and, I hope, more.' },
      ]);
    case 'oilCan':
      if (hasItem(state, 'oil')) return say(state, { speaker: 'Mira', text: 'The shelf holds only dust now. The oil is with me.' });
      giveItem(state, 'oil');
      sfx.pickup();
      return say(state, { speaker: 'Mira', text: 'Lamp oil, half full. Enough for one long night — if the night cooperates.' });
    case 'chest':
      if (state.flags.chestOpen) {
        return say(state, { speaker: 'Mira', text: 'The chest stands open: flint, cloth, and the captain’s note. All taken.' });
      }
      sfx.locked();
      return say(state, { speaker: 'Mira', text: 'Locked. The sea chest keeps my grandfather’s kit — flint, cloth, and his note.' });
    case 'cat':
      sfx.talk();
      if (!state.flags.petted) {
        state.flags.petted = true;
        return say(state, [
          { speaker: 'Mira', text: 'Easy, Brine. One scratch behind the ear, then I go.' },
          ...CAT_LINES.petted,
        ]);
      }
      return say(state, state.flags.chestOpen ? CAT_LINES.later : CAT_LINES.first);
    case 'door':
      sfx.click();
      changeScene(state, 'cliff', 90);
      return say(state, { speaker: 'Mira', text: 'Salt wind, wet rock, and the lighthouse standing dark. No time to admire it.' });
    case 'fishBucket':
      if (hasItem(state, 'fish') || state.flags.pipFed) {
        return say(state, { speaker: 'Mira', text: 'The bucket is empty but for ice and scales.' });
      }
      giveItem(state, 'fish');
      sfx.pickup();
      return say(state, { speaker: 'Mira', text: 'One smoked fish, still smelling of the smokehouse. Something tells me it is not for me.' });
    case 'gate':
      if (state.flags.gateOpen) return say(state, { speaker: 'Mira', text: 'The gate stands open, its hinge gleaming with oil.' });
      sfx.locked();
      return say(state, { speaker: 'Mira', text: 'Rusted shut. The hinge screams when I pull it — it wants oil, not muscle.' });
    case 'gull':
      sfx.talk();
      if (state.flags.pipFed) return say(state, GULL_LINES.after);
      return say(state, GULL_LINES.hungry);
    case 'lighthouseDoor':
      if (state.flags.doorOpen) {
        sfx.click();
        changeScene(state, 'top', 1150);
        return say(state, { speaker: 'Mira', text: 'Up the spiral stair, one step at a time. The lamp room smells of brass and rain.' });
      }
      if (!state.flags.gateOpen) {
        return say(state, { speaker: 'Mira', text: 'The rusted gate blocks the way first. One obstacle at a time, keeper.' });
      }
      sfx.locked();
      return say(state, { speaker: 'Mira', text: 'Locked fast. The keyhole is the shape of a brass key — the one in my pocket, I hope.' });
    case 'cottageDoor':
      sfx.click();
      changeScene(state, 'cottage', 1150);
      return say(state, { speaker: 'Mira', text: 'Back inside, where the fire is warm and the kettle is patient.' });
    case 'window':
      return say(state, [
        { speaker: 'Mira', text: 'Through the glass: the Gullwing, sails reefed, beating toward the rocks in the dark.' },
        { speaker: 'Mira', text: 'She cannot see the shore without my light. Hurry, keeper.' },
      ]);
    case 'lens':
      if (state.flags.lensClean) return say(state, { speaker: 'Mira', text: 'The great lens is clear as still water. It is ready to throw the light.' });
      return say(state, { speaker: 'Mira', text: 'The great lens is grey with salt and gull-feather dust. It needs a soft, dry cloth.' });
    case 'lamp':
      if (state.flags.lampLit) return say(state, { speaker: 'Mira', text: 'The lamp burns steady and gold. Now — the crank.' });
      if (state.flags.lampFilled) return say(state, { speaker: 'Mira', text: 'The lamp is full and waiting. One strike of the flint will wake it.' });
      return say(state, { speaker: 'Mira', text: 'The lamp housing is dry as bone. No oil, no light, no excuses.' });
    case 'crank':
      if (state.won) return;
      if (!state.flags.lampLit) {
        sfx.locked();
        return say(state, { speaker: 'Mira', text: 'The crank turns nothing. There is no light to throw yet.' });
      }
      if (!state.flags.lensClean) {
        sfx.locked();
        return say(state, { speaker: 'Mira', text: 'The beam scatters through the dirty lens like a spill. Clean it first.' });
      }
      return winGame(state);
    case 'stairs':
      sfx.click();
      changeScene(state, 'cliff', 1080);
      return say(state, { speaker: 'Mira', text: 'Down the spiral stair. The gulls complain about the noise, as always.' });
    default:
      return say(state, { speaker: 'Mira', text: 'Nothing to do here. The night, however, is full of things to do.' });
  }
}

// --- Item-use resolutions -----------------------------------------------------

function unlockChest(state) {
  state.flags.chestOpen = true;
  giveItem(state, 'flint');
  giveItem(state, 'cloth');
  sfx.success();
  say(state, [
    { speaker: 'Mira', text: 'The key turns like it remembers. Inside: grandfather’s flint striker, a clean lens cloth —' },
    { speaker: 'Mira', text: '— and his note: “Light it before the ship rounds the point. The sea forgives nothing twice.”' },
  ]);
}

function oilGate(state) {
  state.flags.gateOpen = true;
  sfx.success();
  say(state, { speaker: 'Mira', text: 'A few drops on the hinge, a patient creak — the gate swings open. Plenty of oil left for the lamp.' });
}

function feedGull(state) {
  state.flags.pipFed = true;
  takeItem(state, 'fish');
  sfx.success();
  say(state, [
    { speaker: 'Pip', text: 'Kree! Oh. Oh, that is a very good fish.' },
    ...GULL_LINES.fed,
  ]);
}

function unlockDoor(state) {
  state.flags.doorOpen = true;
  sfx.success();
  say(state, { speaker: 'Mira', text: 'The brass key fits, the bolt slides, and the lighthouse door stands open.' });
}

function cleanLens(state) {
  state.flags.lensClean = true;
  takeItem(state, 'cloth');
  sfx.success();
  say(state, { speaker: 'Mira', text: 'Slow circles, the way grandfather taught me. The salt lifts, and the glass comes back to life.' });
}

function fillLamp(state) {
  state.flags.lampFilled = true;
  takeItem(state, 'oil');
  sfx.success();
  say(state, { speaker: 'Mira', text: 'The oil glugs in, dark and gold. The lamp is full — now it only wants a spark.' });
}

function lightLamp(state) {
  state.flags.lampLit = true;
  sfx.success();
  say(state, [
    { speaker: 'Mira', text: 'One strike — sparks — and the wick catches with a soft whoomph. The lamp is alive.' },
    { speaker: 'Mira', text: 'Now the crank, before the Gullwing rounds the point.' },
  ]);
}

function winGame(state) {
  state.won = true;
  state.wonAt = Date.now();
  sfx.win();
  say(state, [
    { speaker: 'Mira', text: 'The beam swings out over the black water — and far below, the Gullwing turns for the safe channel.' },
    { speaker: 'Mira', text: 'Gull Rock is lit again. The night can do its worst now.' },
  ]);
}

/** Walk Mira to the hotspot, then run its action. Clicking the scene floor just walks. */
export function clickHotspot(state, hotspot) {
  const item = state.selected;
  walkTo(state, hotspot.x, () => actOnHotspot(state, hotspot, item));
}

/** The hint button: a nudge, never a spoiler, and it counts as a step. */
export function askHint(state) {
  state.hintUsed += 1;
  state.steps += 1;
  say(state, { speaker: 'Mira', text: hintFor(state) });
  sfx.talk();
}

export { SCENES };
