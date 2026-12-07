// Game data for The Last Light of Gull Rock: every item, scene and line of dialogue
// lives here, so the puzzle logic in world.js and the painting in render.js stay small.
// The game is original: a lighthouse keeper, her cat and a hungry gull, written for this bounty.

export const STAGE_WIDTH = 1280;
export const STAGE_HEIGHT = 720;
export const WALK_SPEED = 260;
export const MIRA_Y = 560;

/** Items the keeper can carry. `icon` names the inline SVG drawn in the inventory strip. */
export const ITEMS = {
  key: { name: 'Brass Key', short: 'Key', icon: 'key', blurb: 'Heavy, salt-stained, warm from the hook by the fire.' },
  oil: { name: 'Oil Can', short: 'Oil', icon: 'oil', blurb: 'Lamp oil, half full. Enough for one long night.' },
  flint: { name: 'Flint Striker', short: 'Flint', icon: 'flint', blurb: 'One good strike throws a shower of sparks.' },
  cloth: { name: 'Lens Cloth', short: 'Cloth', icon: 'cloth', blurb: 'Soft, dry, and clean. Made for glass.' },
  fish: { name: 'Smoked Fish', short: 'Fish', icon: 'fish', blurb: 'Still smells of the smokehouse. A gull would kill for it.' },
};

/** Hotspot layout per scene: id, floor position, radius, label and what the eye sees. */
export const SCENES = {
  cottage: {
    name: "Keeper's Cottage",
    objective: 'The light is dark and the storm is coming. Gather what the night needs.',
    hotspots: [
      { id: 'keyHook', x: 255, y: 470, r: 46, label: 'Brass Key' },
      { id: 'oilCan', x: 520, y: 500, r: 46, label: 'Oil Can' },
      { id: 'chest', x: 905, y: 520, r: 62, label: 'Sea Chest' },
      { id: 'cat', x: 700, y: 585, r: 52, label: 'Brine the Cat' },
      { id: 'door', x: 1180, y: 480, r: 62, label: 'Cliff Path' },
    ],
  },
  cliff: {
    name: 'Cliff Path',
    objective: 'Cross the cliff to the lighthouse. The gate is rusted shut and Pip guards the door.',
    hotspots: [
      { id: 'fishBucket', x: 185, y: 540, r: 48, label: 'Fish Bucket' },
      { id: 'gate', x: 430, y: 470, r: 60, label: 'Rusted Gate' },
      { id: 'gull', x: 800, y: 400, r: 52, label: 'Pip the Gull' },
      { id: 'lighthouseDoor', x: 1100, y: 470, r: 62, label: 'Lighthouse Door' },
      { id: 'cottageDoor', x: 60, y: 480, r: 52, label: 'Back to Cottage' },
    ],
  },
  top: {
    name: 'Lamp Room',
    objective: 'Clean the lens, fill the lamp, strike the light — then turn the crank.',
    hotspots: [
      { id: 'window', x: 150, y: 380, r: 52, label: 'Storm Window' },
      { id: 'crank', x: 330, y: 520, r: 52, label: 'Crank Wheel' },
      { id: 'lens', x: 640, y: 380, r: 78, label: 'Great Lens' },
      { id: 'lamp', x: 950, y: 500, r: 60, label: 'Lamp Housing' },
      { id: 'stairs', x: 1180, y: 500, r: 52, label: 'Down the Stairs' },
    ],
  },
};

/** Lines Brine the cat offers. She remembers whether Mira petted her. */
export const CAT_LINES = {
  first: [
    { speaker: 'Brine', text: 'Mrrp. (Translation: the chest key hangs by the fire, and you know it.)' },
    { speaker: 'Mira', text: 'I know, I know. One dark lamp and the whole coast holds its breath.' },
  ],
  petted: [
    { speaker: 'Brine', text: 'Purrr. (Translation: you are forgiven for the wet boots. Go. Light it.)' },
  ],
  later: [
    { speaker: 'Brine', text: 'Mrrp. (Translation: oil, flint, cloth. In that order, preferably.)' },
  ],
};

/** Lines Pip the gull offers. He remembers whether Mira fed him. */
export const GULL_LINES = {
  hungry: [
    { speaker: 'Pip', text: 'Kree! No fish, no passage, keeper. The door stays mine.' },
    { speaker: 'Mira', text: 'You guard a door that was never yours, you feathered toll-keeper.' },
  ],
  fed: [
    { speaker: 'Pip', text: 'Kree-kree! A debt is a debt. If the night goes wrong, look to the sky.' },
  ],
  after: [
    { speaker: 'Pip', text: 'Kree! The door is open. Mind the stairs — they are steeper than they look.' },
  ],
};

/** Hints, chosen by progress: the hint button never spoils the next step outright. */
export function hintFor(state) {
  if (state.scene === 'cottage') {
    if (!state.inventory.includes('key')) return 'Something brass glints by the fireplace.';
    if (!state.inventory.includes('oil')) return 'The lamp will need oil. Check the shelf by the window.';
    if (!state.flags.chestOpen) return 'The sea chest is locked. A brass key would know it.';
    return 'Brine watches the door. The cliff path waits outside.';
  }
  if (state.scene === 'cliff') {
    if (!state.flags.gateOpen) return 'The gate hinge screams rust. Oil quiets rust.';
    if (!state.inventory.includes('fish') && !state.flags.pipFed) return 'Something in the bucket smells of smoke and salt.';
    if (!state.flags.pipFed) return 'Pip guards the door and Pip is hungry. Gulls keep bargains.';
    if (!state.flags.doorOpen) return 'The lighthouse door has a keyhole the shape of a brass key.';
    return 'Up the stairs, keeper. The lamp room is waiting.';
  }
  if (!state.flags.lensClean) return 'The great lens is grey with salt. It needs a soft, dry cloth.';
  if (!state.flags.lampFilled) return 'The lamp housing is dry. Fill it before you strike anything.';
  if (!state.flags.lampLit) return 'A full lamp and a flint striker. Strike, and mind your eyebrows.';
  return 'The light is lit — turn the crank and let the coast see it.';
}
