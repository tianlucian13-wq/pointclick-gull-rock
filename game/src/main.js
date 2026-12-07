// Boot and the one loop: the world advances in fixed steps, Mira walks to where
// she was sent and then acts, and the renderer paints what is there. The game
// moves between three screens: title, play, and the ending. The dialogue bar,
// the inventory strip and the overlays are DOM over the canvas, so they stay
// crisp when a screenshot is shrunk.
//
// ?shot=start|mid|lamp|end stages that scene instead of running the loop,
// paints it twice and sets window.__shotReady for a screenshot.

import { ITEMS, SCENES, WALK_SPEED } from './config.js';
import { advanceDialogue, createState, currentLine, say } from './state.js';
import { drawScene } from './render.js';
import { createInput } from './input.js';
import { askHint } from './world.js';
import { iconSvg } from './icons.js';
import { stageShot } from './shots.js';
import { sfx, unlockAudio } from './audio.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const sceneName = document.getElementById('scene-name');
const objective = document.getElementById('objective');
const dialogueBar = document.getElementById('dialogue');
const speakerEl = document.getElementById('speaker');
const lineEl = document.getElementById('line');
const inventoryEl = document.getElementById('inventory');
const titleOverlay = document.getElementById('title-screen');
const endOverlay = document.getElementById('end-screen');
const endStats = document.getElementById('end-stats');
const hintButton = document.getElementById('hint-button');

function elapsedMinutes(state) {
  return Math.max(1, Math.round((Date.now() - state.startedAt) / 60000));
}

/** Rebuild the DOM chrome (scene name, objective, dialogue, inventory) from state. */
function renderHud(state) {
  const scene = SCENES[state.scene];
  sceneName.textContent = scene.name;
  objective.textContent = scene.objective;
  const line = currentLine(state);
  if (line) {
    dialogueBar.classList.remove('hidden');
    speakerEl.textContent = line.speaker;
    lineEl.textContent = line.text;
  } else {
    dialogueBar.classList.add('hidden');
  }
  inventoryEl.innerHTML = '';
  for (const id of state.inventory) {
    const item = ITEMS[id];
    const slot = document.createElement('button');
    slot.className = 'slot' + (state.selected === id ? ' selected' : '');
    slot.type = 'button';
    slot.title = `${item.name} — ${item.blurb}`;
    slot.setAttribute('aria-label', `${item.name}. Click to select, then click where to use it.`);
    slot.innerHTML = `${iconSvg(id)}<span>${item.short ?? item.name}</span>`;
    slot.addEventListener('click', () => {
      unlockAudio();
      state.selected = state.selected === id ? null : id;
      sfx.click();
      renderHud(state);
    });
    inventoryEl.appendChild(slot);
  }
  const empty = document.createElement('div');
  empty.className = 'inventory-label';
  empty.textContent = state.inventory.length === 0 ? 'Inventory — empty. Click something worth taking.' : 'Inventory — click an item, then click where to use it.';
  inventoryEl.appendChild(empty);
}

function announce(message) {
  status.textContent = message;
}

function showEnding(state) {
  const minutes = elapsedMinutes(state);
  endStats.textContent = `The light is lit in ${minutes} minute${minutes === 1 ? '' : 's'}, ${state.steps} steps, ${state.hintUsed} hint${state.hintUsed === 1 ? '' : 's'} — and Brine is already asleep by the fire again.`;
  endOverlay.classList.remove('hidden');
  announce('The light is lit. The Gullwing is safe. You win.');
}

function runShot(name) {
  const state = stageShot(name);
  titleOverlay.classList.add('hidden');
  if (state.won) showEnding(state);
  renderHud(state);
  let painted = 0;
  function paint() {
    drawScene(ctx, state, 1.2, null);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const state = createState();
  let last = performance.now();
  let hudDirty = true;
  let announcedWin = false;

  const input = createInput(canvas, state, {
    onHover() { /* The renderer reads input.hoverId() each frame. */ },
    onAction() { hudDirty = true; },
    onHint() {
      askHint(state);
      hudDirty = true;
    },
  });

  dialogueBar.addEventListener('click', () => {
    advanceDialogue(state);
    hudDirty = true;
  });
  hintButton.addEventListener('click', () => {
    unlockAudio();
    askHint(state);
    hudDirty = true;
  });
  document.getElementById('start-button').addEventListener('click', () => {
    unlockAudio();
    state.title = false;
    titleOverlay.classList.add('hidden');
    say(state, { speaker: 'Mira', text: 'The storm is coming, and the Gull Rock light is dark. I have to relight it before the Gullwing reaches the rocks.' });
    announce('Playing. Click something that looks usable.');
    hudDirty = true;
    sfx.success();
  });
  document.getElementById('again-button').addEventListener('click', () => {
    window.location.search = '';
  });

  function step(dt) {
    if (state.walking && state.miraTarget !== null) {
      const dx = state.miraTarget - state.miraX;
      const stepSize = WALK_SPEED * dt;
      if (Math.abs(dx) <= stepSize) {
        state.miraX = state.miraTarget;
        state.miraTarget = null;
        state.walking = false;
        const action = state.pendingAction;
        state.pendingAction = null;
        if (action) action();
        hudDirty = true;
      } else {
        state.miraDir = dx > 0 ? 1 : -1;
        state.miraX += Math.sign(dx) * stepSize;
        state.walkPhase += dt * 9;
      }
    }
    if (state.won && !announcedWin) {
      announcedWin = true;
      showEnding(state);
      hudDirty = true;
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, 0.1);
    last = now;
    if (!state.title) step(dt);
    drawScene(ctx, state, now / 1000, input.hoverId());
    if (hudDirty) {
      renderHud(state);
      hudDirty = false;
    }
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) last = performance.now();
  });

  announce('The Last Light of Gull Rock. Press Start to begin.');
  renderHud(state);
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
