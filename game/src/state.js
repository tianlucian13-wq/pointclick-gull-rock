// The keeper's state: where she is, what she carries, what she has done.
// Nothing here touches the screen; world.js changes it, render.js paints it.

import { MIRA_Y } from './config.js';

export function createState() {
  return {
    scene: 'cottage',
    miraX: 640,
    miraTarget: null,
    miraDir: 1,
    walking: false,
    walkPhase: 0,
    inventory: [],
    selected: null,
    flags: {},
    dialogue: [],
    dialogueIndex: 0,
    steps: 0,
    startedAt: Date.now(),
    won: false,
    wonAt: null,
    hintUsed: 0,
    title: true,
  };
}

export function hasItem(state, id) {
  return state.inventory.includes(id);
}

export function giveItem(state, id) {
  if (!state.inventory.includes(id)) state.inventory.push(id);
}

export function takeItem(state, id) {
  state.inventory = state.inventory.filter((item) => item !== id);
  if (state.selected === id) state.selected = null;
}

/** Show a line (or a short exchange) in the dialogue bar. */
export function say(state, lines) {
  state.dialogue = Array.isArray(lines) ? lines : [lines];
  state.dialogueIndex = 0;
}

/** The line currently on screen, or null when the bar is quiet. */
export function currentLine(state) {
  if (state.dialogue.length === 0) return null;
  return state.dialogue[Math.min(state.dialogueIndex, state.dialogue.length - 1)];
}

export function advanceDialogue(state) {
  if (state.dialogue.length === 0) return false;
  if (state.dialogueIndex < state.dialogue.length - 1) {
    state.dialogueIndex += 1;
    return true;
  }
  state.dialogue = [];
  state.dialogueIndex = 0;
  return false;
}

/** Queue an action to run when Mira finishes walking to `x`. */
export function walkTo(state, x, then) {
  state.miraTarget = Math.max(70, Math.min(1210, x));
  state.pendingAction = then ?? null;
  state.walking = true;
}

export { MIRA_Y };
