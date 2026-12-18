import { scene } from './scene.js';
import { defaultLook, looks } from './looks.js';
import { cast } from './voices.js';
import { greet, theatre } from './dialogue.js';

const key = 'fish-archive.companion.look';
const css = new URL('./companion.css?v=1.2', import.meta.url);
const faces = new URL('./faces.svg', import.meta.url);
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
      <div class="stage" role="group" aria-label="鲸背共读">
        ${scene}
        <button type="button" data-actor="fish" aria-label="和鱼打招呼"></button>
        <div class="friends">
          <button type="button" data-actor="cat" aria-label="和猫打招呼"></button>
          <button type="button" data-actor="keeper" aria-label="和管理员打招呼"></button>
          <button type="button" data-actor="dragon" aria-label="和龙打招呼"></button>
        </div>
      </div>
      <div class="cue">
        <span>轻点角色，听听他们怎么说</span>
        <button type="button" class="play"><svg aria-hidden="true" viewBox="0 0 20 20"><path d="M3 4h14v10H9l-4 3v-3H3zM7 8h6M7 11h3"/></svg>小剧场</button>
      </div>
      <div class="message" hidden>
        <div role="status" aria-atomic="true">
          <div class="speaker"><svg aria-hidden="true"><use/></svg><strong></strong><small></small></div>
          <p></p>
        </div>
        <button type="button" class="dismiss" aria-label="收起对话">×</button>
        <div class="controls">
          <span></span>
          <button type="button" class="open-play">小剧场</button>
          <button type="button" class="next"></button>
        </div>
      </div>`;
    this.stage = root.querySelector('.stage');
    this.turn = root.querySelector('.page animate');
    this.message = root.querySelector('.message');
    this.play = root.querySelector('.play');
    this.next = root.querySelector('.next');
    this.stage.addEventListener('click', e => {
      const role = e.target.dataset.actor;
      if (!role) return;
      this.speak(greet(role), e.target);
    });
    const startPlay = () => {
      this.speak(theatre(), this.play);
      this.next.focus({ preventScroll: true });
    };
    this.play.addEventListener('click', startPlay);
    root.querySelector('.open-play').addEventListener('click', startPlay);
    this.next.addEventListener('click', () => {
      if (this.step + 1 < this.script.length) this.speak(this.script, this.opener, this.step + 1);
      else if (this.script[0]) this.speak(theatre(), this.play);
      else this.speak(greet(this.opener.dataset.actor), this.opener);
    });
    root.querySelector('.dismiss').addEventListener('click', () => this.closeTalk());
    root.addEventListener('keydown', e => {
      if (e.key === 'Escape' && !this.message.hidden) this.closeTalk();
    });
    this.motion = matchMedia('(prefers-reduced-motion: reduce)');
    this.visibility = new IntersectionObserver(([entry]) => {
      this.inView = entry.isIntersecting;
      this.syncMotion();
    });
  }

  dress(look) {
    this.dataset.look = look.id;
    this.stage.querySelector('[data-actor="keeper"]').setAttribute('aria-label', `和戴着${look.name}的档案管理员打招呼`);
    this.stage.style.setProperty('--coat', look.coat || '#587bab');
    for (const slot of this.stage.querySelectorAll('[data-layer]')) {
      slot.innerHTML = look[slot.dataset.layer] || '';
    }
  }

  speak(script, opener, step = 1) {
    this.script = script;
    this.opener = opener;
    this.step = step;
    const [role, text] = script[step];
    const { name, model } = cast[role];
    const box = this.message;
    this.stage.dataset.speaker = box.dataset.speaker = role;
    box.querySelector('use').setAttribute('href', faces + '#' + role);
    box.querySelector('strong').textContent = name;
    box.querySelector('small').textContent = script[0] ? '小剧场 · ' + script[0] : model;
    box.querySelector('p').textContent = text;
    const counter = box.querySelector('.controls span');
    counter.hidden = !script[0];
    counter.textContent = step + ' / ' + (script.length - 1);
    box.querySelector('.open-play').hidden = !!script[0];
    this.next.textContent = !script[0] ? '再聊一句' : step < script.length - 1 ? '下一句' : '下一幕';
    box.hidden = false;
    this.play.parentElement.hidden = true;
    if (role === 'keeper') this.turnPage();
    box.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }

  closeTalk(restoreFocus = true) {
    this.message.hidden = true;
    this.play.parentElement.hidden = false;
    delete this.stage.dataset.speaker;
    if (restoreFocus) this.opener?.focus({ preventScroll: true });
  }

  changeCard = () => {
    this.closeTalk(false);
    this.turnPage();
  };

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
    this.shuffle?.addEventListener('click', this.changeCard);
    this.visibility.observe(this);
    this.motion.addEventListener('change', this.syncMotion);
    document.addEventListener('visibilitychange', this.syncMotion);
  }

  disconnectedCallback() {
    this.closeTalk(false);
    this.visibility.disconnect();
    window.removeEventListener('pageshow', this.restorePage);
    this.shuffle?.removeEventListener('click', this.changeCard);
    this.motion.removeEventListener('change', this.syncMotion);
    document.removeEventListener('visibilitychange', this.syncMotion);
  }
}
customElements.define('archive-companion', ArchiveCompanion);
