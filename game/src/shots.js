// Screenshot staging: each named shot plays the real game forward to a fixed,
// deterministic moment, so the screenshots are true renders of the game's own
// code — the same scenes a player reaches, with the same dialogue and inventory.
// ?shot=start|mid|lamp|end (with the title screen skipped in every shot).

import { createState, giveItem, say } from './state.js';
import { actOnHotspot } from './world.js';
import { SCENES } from './config.js';

function hotspot(state, id) {
  return SCENES[state.scene].hotspots.find((h) => h.id === id);
}

/** Instantly run a hotspot's action as if Mira had walked there and used it. */
function doAction(state, scene, id, item = null) {
  state.scene = scene;
  const hot = hotspot(state, id);
  if (hot) actOnHotspot(state, hot, item);
}

/**
 * Build the state for a named shot and return the screen to paint over it.
 * Unknown names stage the start scene.
 */
export function stageShot(name) {
  const state = createState();
  state.title = false;
  state.startedAt = Date.now() - 1000;

  if (name === 'mid') {
    // On the cliff: chest opened, gate oiled, fish in hand, Pip still to convince.
    doAction(state, 'cottage', 'keyHook');
    doAction(state, 'cottage', 'oilCan');
    doAction(state, 'cottage', 'chest', 'key');
    state.scene = 'cliff';
    state.miraX = 560;
    state.miraDir = 1;
    doAction(state, 'cliff', 'gate', 'oil');
    giveItem(state, 'fish');
    say(state, { speaker: 'Pip', text: 'Kree! No fish, no passage, keeper. The door stays mine.' });
    return state;
  }

  if (name === 'lamp') {
    // In the lamp room: lens cleaned, lamp filled, one strike from the light.
    doAction(state, 'cottage', 'keyHook');
    doAction(state, 'cottage', 'oilCan');
    doAction(state, 'cottage', 'chest', 'key');
    state.scene = 'cliff';
    doAction(state, 'cliff', 'gate', 'oil');
    giveItem(state, 'fish');
    doAction(state, 'cliff', 'gull', 'fish');
    doAction(state, 'cliff', 'lighthouseDoor', 'key');
    state.scene = 'top';
    state.miraX = 950;
    state.miraDir = -1;
    doAction(state, 'top', 'lens', 'cloth');
    doAction(state, 'top', 'lamp', 'oil');
    say(state, { speaker: 'Mira', text: 'Lens clean, lamp full. One strike of the flint and the dark loses.' });
    return state;
  }

  if (name === 'end') {
    // The ending: the beam is out, the ship is turning, Pip keeps his promise.
    doAction(state, 'cottage', 'keyHook');
    doAction(state, 'cottage', 'oilCan');
    doAction(state, 'cottage', 'chest', 'key');
    state.scene = 'cliff';
    doAction(state, 'cliff', 'gate', 'oil');
    giveItem(state, 'fish');
    doAction(state, 'cliff', 'gull', 'fish');
    doAction(state, 'cliff', 'lighthouseDoor', 'key');
    state.scene = 'top';
    doAction(state, 'top', 'lens', 'cloth');
    doAction(state, 'top', 'lamp', 'oil');
    doAction(state, 'top', 'lamp', 'flint');
    state.miraX = 330;
    state.miraDir = 1;
    doAction(state, 'top', 'crank');
    state.startedAt = Date.now() - 3 * 60 * 1000;
    return state;
  }

  // start: the cottage at dusk, key and oil already in hand, the night ahead.
  doAction(state, 'cottage', 'keyHook');
  doAction(state, 'cottage', 'oilCan');
  state.miraX = 620;
  state.miraDir = -1;
  say(state, { speaker: 'Mira', text: 'The storm is coming, and the Gull Rock light is dark. I have to relight it before the Gullwing reaches the rocks.' });
  return state;
}
