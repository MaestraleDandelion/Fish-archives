import { lines } from './dialogue.js';
import { createVoiceRotation } from './vendor/voice-rotation.js';
import { createPlayer } from './player.js';

// Docsify 离开首页时会销毁卡片。共用播放器和两份独立的抽取状态。
const drawLine = createVoiceRotation();
let nextSegment = Math.random() < .5 ? 0 : 1;
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const canvas = document.createElement('canvas');
canvas.width = 678;
canvas.height = 525;
canvas.setAttribute('aria-hidden', 'true');
let player;
let loading;

class ClosureCompanion extends HTMLElement {
  connectedCallback() {
    this.button = document.createElement('button');
    this.button.type = 'button';
    this.button.className = 'closure-actor';
    this.button.setAttribute('aria-label', '与可露希尔互动');
    this.button.append(canvas);
    this.bubble = document.createElement('div');
    this.bubble.className = 'closure-bubble';
    this.bubble.setAttribute('role', 'status');
    this.bubble.setAttribute('aria-atomic', 'true');
    this.replaceChildren(this.button, this.bubble);
    this.button.addEventListener('click', () => this.interact());
    this.observer = new IntersectionObserver(([entry]) => {
      this.visible = entry.isIntersecting;
      this.syncPlayback();
    });
    this.observer.observe(this.button);
    motion.addEventListener('change', this.syncPlayback);
    document.addEventListener('visibilitychange', this.syncPlayback);
  }

  disconnectedCallback() {
    this.visible = false;
    this.pendingTap = false;
    this.stopFrames();
    player?.idle();
    clearTimeout(this.hideTimer);
    this.observer.disconnect();
    motion.removeEventListener('change', this.syncPlayback);
    document.removeEventListener('visibilitychange', this.syncPlayback);
  }

  startSegment() {
    if (player.interact(nextSegment)) nextSegment = 1 - nextSegment;
  }

  interact() {
    if (!motion.matches) {
      if (player) this.startSegment();
      else this.pendingTap = true;
    }
    const line = drawLine('standalone', lines);
    this.bubble.textContent = line.text;
    clearTimeout(this.hideTimer);
    this.hideTimer = setTimeout(() => { this.bubble.textContent = ''; },
      Math.max(5200, line.duration + 250));
  }

  stopFrames() {
    cancelAnimationFrame(this.frame);
    this.frame = 0;
    this.last = 0;
    this.budget = 0;
    this.elapsed = 0;
  }

  syncPlayback = async () => {
    if (!this.visible || document.hidden || motion.matches) {
      this.stopFrames();
      if (motion.matches) {
        this.pendingTap = false;
        player?.idle();
        this.button.classList.remove('playing');
      }
      return;
    }
    try {
      loading ??= createPlayer(canvas);
      player = await loading;
    } catch (error) {
      console.warn('可露希尔动画载入失败', error);
      loading = null;
      return;
    }
    if (!this.isConnected || !this.visible || document.hidden || motion.matches || this.frame) return;
    if (this.pendingTap) {
      this.startSegment();
      this.pendingTap = false;
    }
    this.tick(performance.now());
    this.button.classList.add('playing');
  };

  tick = (now) => {
    const delta = this.last ? (now - this.last) / 1000 : 0;
    this.budget = (this.budget || 0) + delta;
    this.elapsed = (this.elapsed || 0) + Math.min(delta, 1 / 30);
    if (!this.last || this.budget >= 1 / 60 - .001) {
      player.advance(this.elapsed);
      if (this.last) this.budget -= Math.max(1, Math.floor(this.budget * 60)) / 60;
      this.elapsed = 0;
    }
    this.last = now;
    this.frame = requestAnimationFrame(this.tick);
  };
}

customElements.define('closure-companion', ClosureCompanion);
