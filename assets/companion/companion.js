import { scene } from './scene.js';
import { defaultLook, looks } from './looks.js';

const key = 'fish-archive.companion.look';
const css = new URL('./companion.css', import.meta.url);
const lines = [
  '这页我读了两遍。你也看看？',
  '猫爪按住的那句，我也喜欢。',
  '听，小龙在猜下一页的故事。',
  '鲸鱼一打喷嚏，书签就飞走啦。',
  '这一页先夹好，等你回来。'
];
let lastLook;
function nextLook() {
  try { lastLook = localStorage.getItem(key) ?? lastLook; } catch { /* 禁用存储时仍可在站内轮换。 */ }
  const previous = looks.findIndex(look => look.id === lastLook);
  const look = previous < 0
    ? looks.find(item => item.id === defaultLook) || looks[0]
    : looks[(previous + 1) % looks.length];
  lastLook = look.id;
  try { localStorage.setItem(key, lastLook); } catch { /* 仅在本页记忆。 */ }
  return look;
}

class ArchiveCompanion extends HTMLElement {
  constructor() {
    super();
    const root = this.attachShadow({ mode: 'open' });
    root.innerHTML = `
      <link rel="stylesheet" href="${css}">
      <button type="button" aria-label="和档案管理员打招呼" class="stage">${scene}</button>
      <div class="message" role="status" aria-atomic="true"></div>`;
    this.stage = root.querySelector('.stage');
    this.turn = root.querySelector('.page animate');
    this.message = root.querySelector('.message');
    this.nextLine = 0;
    this.stage.addEventListener('click', () => {
      this.message.textContent = lines[this.nextLine++ % lines.length];
      clearTimeout(this.timer);
      this.timer = setTimeout(() => this.message.textContent = '', 4800);
      this.turnPage();
    });
    this.motion = matchMedia('(prefers-reduced-motion: reduce)');
    this.visibility = new IntersectionObserver(([entry]) => {
      this.inView = entry.isIntersecting;
      this.syncMotion();
    });
  }

  dress(look) {
    this.dataset.look = look.id;
    this.stage.setAttribute('aria-label', `和戴着${look.name}的档案管理员打招呼`);
    this.stage.style.setProperty('--coat', look.coat || '#587bab');
    for (const slot of this.stage.querySelectorAll('[data-layer]')) {
      slot.innerHTML = look[slot.dataset.layer] || '';
    }
  }

  turnPage = () => {
    if (!this.motion.matches && !document.hidden) this.turn.beginElement();
  };

  syncMotion = () => {
    const active = this.inView && !document.hidden && !this.motion.matches;
    if (!active) this.turn.endElement();
    this.stage.classList.toggle('running', active);
  };

  restorePage = event => {
    if (event.persisted) this.dress(nextLook());
  };

  connectedCallback() {
    // Docsify 回到首页时新建组件，移动已有节点不应重复换装。
    if (!this.hasAttribute('data-look')) this.dress(nextLook());
    window.addEventListener('pageshow', this.restorePage);
    this.shuffle = this.closest('.sea')?.querySelector('.another');
    this.shuffle?.addEventListener('click', this.turnPage);
    this.visibility.observe(this);
    this.motion.addEventListener('change', this.syncMotion);
    document.addEventListener('visibilitychange', this.syncMotion);
  }

  disconnectedCallback() {
    clearTimeout(this.timer);
    this.message.textContent = '';
    this.visibility.disconnect();
    window.removeEventListener('pageshow', this.restorePage);
    this.shuffle?.removeEventListener('click', this.turnPage);
    this.motion.removeEventListener('change', this.syncMotion);
    document.removeEventListener('visibilitychange', this.syncMotion);
  }
}
customElements.define('archive-companion', ArchiveCompanion);
