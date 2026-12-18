import { lines, plays, extras } from './voices.js';

// 记录留在当前标签页的模块里。读完文章返回时，继续抽这一轮剩下的台词。
const visits = new Map();
const heard = new Set();
const queues = new Map();

function draw(key, candidates) {
  let queue = queues.get(key);
  if (!queue?.length) {
    queue = [...candidates];
    queues.set(key, queue);
  }
  return queue.splice(Math.floor(Math.random() * queue.length), 1)[0];
}

export function theatre() {
  return draw('theatre', plays);
}

export function greet(role, now = new Date()) {
  const count = (visits.get(role) || 0) + 1;
  visits.set(role, count);
  const solo = text => ['', [role, text]];
  if (count === 1) return solo(lines[role][0]);
  const special = extras.find(([who, , matches, text]) =>
    who === role && !heard.has(text) && matches(now.getHours(), now.getDay(), count));
  if (special) {
    heard.add(special[3]);
    return solo(special[3]);
  }
  if (Math.random() < 0.22) {
    return draw('play-' + role, plays.filter(([, first]) => first[0] === role));
  }
  return solo(draw(role, lines[role].slice(1)));
}
