// Input: mouse and keyboard for a point and click game.
// Hovering a hotspot shows a pointer cursor and its label; clicking one walks
// Mira there and then acts. Clicking the floor just walks. Number keys pick
// inventory items, H asks for a hint, Esc closes the dialogue bar.

import { SCENES, STAGE_HEIGHT, STAGE_WIDTH } from './config.js';
import { advanceDialogue } from './state.js';
import { clickHotspot } from './world.js';
import { sfx, unlockAudio } from './audio.js';

/** The hotspot under canvas point (x, y), or null. */
export function hotspotAt(state, x, y) {
  const scene = SCENES[state.scene];
  let best = null;
  let bestDist = Infinity;
  for (const hotspot of scene.hotspots) {
    const dx = x - hotspot.x;
    const dy = y - hotspot.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (dist < hotspot.r + 14 && dist < bestDist) {
      best = hotspot;
      bestDist = dist;
    }
  }
  return best;
}

export function createInput(canvas, state, hooks) {
  let hoverId = null;

  function toStage(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * STAGE_WIDTH,
      y: ((event.clientY - rect.top) / rect.height) * STAGE_HEIGHT,
    };
  }

  function updateHover(event) {
    const { x, y } = toStage(event);
    const hotspot = state.won || state.title ? null : hotspotAt(state, x, y);
    hoverId = hotspot ? hotspot.id : null;
    canvas.style.cursor = hotspot ? 'pointer' : 'default';
    hooks.onHover(hoverId);
  }

  canvas.addEventListener('pointermove', updateHover);
  canvas.addEventListener('pointerdown', (event) => {
    unlockAudio();
    if (state.title || state.won) return;
    const { x, y } = toStage(event);
    const hotspot = hotspotAt(state, x, y);
    if (hotspot) {
      sfx.click();
      clickHotspot(state, hotspot);
      hooks.onAction();
    } else {
      // Walk to the floor point that was clicked.
      state.miraTarget = Math.max(70, Math.min(1210, x));
      state.pendingAction = null;
      state.walking = true;
      sfx.step();
      hooks.onAction();
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      advanceDialogue(state);
      hooks.onAction();
      return;
    }
    if (state.title || state.won) return;
    if (event.key === 'h' || event.key === 'H') {
      hooks.onHint();
      return;
    }
    const num = Number.parseInt(event.key, 10);
    if (Number.isInteger(num) && num >= 1 && num <= state.inventory.length) {
      const id = state.inventory[num - 1];
      state.selected = state.selected === id ? null : id;
      sfx.click();
      hooks.onAction();
    }
  });

  return {
    hoverId() {
      return hoverId;
    },
  };
}
