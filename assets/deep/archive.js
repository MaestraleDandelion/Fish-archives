(() => {
  const icons = {
    首页: 'M3 10.5 12 3l9 7.5M5 9v11h5v-6h4v6h5V9',
    阅读: 'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
    创作: 'm4 16 12-12q1-1 2 0l2 2q1 1 0 2L8 20l-5 1zM14 6l4 4M13 20h8',
    灵感: 'M9 17c0-3-4-4-4-8a7 7 0 0 1 14 0c0 4-4 5-4 8zM10 21h4M12 17v-6',
    摘录: 'M5 3h14v18l-7-5-7 5zM9 8h6',
    视频: 'M5 4h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V6q0-2 2-2zM10 8l6 4-6 4z',
    思考: 'M4 16a9 8 0 1 1 5 3l-6 2zM8 11h.1M12 11h.1M16 11h.1',
    维护工具: 'M4 6h7m4 0h5M4 12h3m4 0h9M4 18h9m4 0h3M11 4v4m-4 2v4m6 2v4',
    联系我: 'M3 5h18v14H3zM3 6l9 7 9-7',
    最近更新: 'M3 11a9 9 0 1 1 2.5 7M3 5v6h6M12 7v5l3 2',
    随机翻一条: 'M3 6h2c6 0 8 12 14 12h2m-3-3 3 3-3 3M3 18h2c2 0 4-2 5-4m4-5c1-2 3-3 5-3h2m-3-3 3 3-3 3',
    下一条: 'M20 10a8 8 0 0 0-14-3L4 10m0-6v6h6M4 14a8 8 0 0 0 14 3l2-3m0 6v-6h-6',
    前往: 'M4 12h16m-6-6 6 6-6 6',
    搜索: 'M18 10a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0M16 16l5 5'
  };
  function node(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text) el.textContent = text;
    return el;
  }
  function icon(key) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    const path = document.createElementNS(svg.namespaceURI, 'path');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('class', 'glyph');
    svg.setAttribute('aria-hidden', 'true');
    path.setAttribute('d', icons[key] || icons.阅读);
    svg.append(path);
    return svg;
  }
  const expanded = new Set(['阅读']);
  const tools = new Set(['使用手册', '说明书', '更新记录', '一键复制规范 ↗']);
  const heading = el => el.textContent.trim();
  const pageKey = link => decodeURIComponent(link.hash.split('?')[0]);

  // 作品及条目的顺序仍由 _sidebar.md 决定。保留 Docsify 生成的链接与当前项。
  function catalog(sidebar) {
    const nav = sidebar.querySelector('.sidebar-nav');
    const all = [...nav.querySelectorAll(':scope > ul > li')];
    if (!all.length || nav.querySelector('.shelf')) return;
    const menus = new Map();
    function group(name) {
      const section = node('details', 'shelf');
      const title = node('summary', '', name);
      title.prepend(icon(name));
      const list = node('ul');
      section.append(title, list);
      section.open = expanded.has(name);
      section.addEventListener('toggle', () => {
        if (!section.isConnected) return;
        if (section.open) expanded.add(name);
        else expanded.delete(name);
      });
      menus.set(name, section);
      return list;
    }
    const main = node('ul', 'start');
    const footer = node('ul', 'about');
    const maintenance = group('维护工具');
    let list = main;
    for (const item of all) {
      const name = heading(item);
      if (item.querySelector('strong') && !item.querySelector('a')) {
        list = group(name);
      } else if (tools.has(name)) maintenance.append(item);
      else if (name === '联系我' || name === '首页') {
        item.querySelector('a').prepend(icon(name));
        (name === '首页' ? main : footer).append(item);
      } else list.append(item);
    }
    const utility = menus.get('维护工具');
    menus.delete('维护工具');
    nav.replaceChildren(main, ...menus.values(), footer, utility);
    if (document.querySelector('#whale-archive')) {
      main.querySelector('a')?.parentElement.classList.add('active');
    }
    for (const active of nav.querySelectorAll('.active')) {
      const shelf = active.closest('.shelf');
      if (shelf) shelf.open = true;
      active.querySelector('a')?.setAttribute('aria-current', 'page');
    }
  }
  function search(sidebar) {
    const box = sidebar.querySelector('.input-wrap');
    box.querySelector('input').setAttribute('aria-label', '搜索档案');
    box.prepend(icon('搜索'));
    const panel = sidebar.querySelector('.results-panel');
    new MutationObserver(() => {
      const names = new Map([...sidebar.querySelectorAll('.sidebar-nav a')].map(a => [pageKey(a), heading(a)]));
      const secondary = [];
      let hasArticle = false;
      for (const hit of panel.querySelectorAll('.matching-post')) {
        const a = hit.querySelector('a');
        if (!a) continue;
        const title = names.get(pageKey(a));
        if (title && title !== heading(a.querySelector('h2')) && !a.querySelector('.hit-source')) {
          a.prepend(node('span', 'hit-source', title));
        }
        if (tools.has(title) || title === '首页' || title === '联系我') secondary.push(hit);
        else hasArticle = true;
      }
      if (hasArticle && secondary.some(hit => hit.nextElementSibling && !secondary.includes(hit.nextElementSibling))) {
        panel.append(...secondary);
      }
    }).observe(panel, {childList: true});
  }
  function home(root, vm) {
    if (root.dataset.ready) return;
    root.dataset.ready = 'true';
    for (const h of root.querySelectorAll('h2')) h.prepend(icon(heading(h)));
    root.querySelector('.another').prepend(icon('下一条'));
    root.querySelector('.readpick').append(icon('前往'));
    const count = root.querySelectorAll('.rows li').length;
    root.querySelector('.log h2').append(node('small', '', '共 ' + count + ' 条'));
    for (const label of root.querySelectorAll('.type')) {
      label.dataset.kind = heading(label);
    }
    const story = window.archiveEntries.find(e => e.kind === '灵感' && e.title === '请别向星星许愿');
    if (story) {
      const feature = node('a', 'feature');
      feature.href = vm.router.toURL('/' + story.id.replace(/\.md$/, ''));
      feature.append(node('span', '', '灵感专题'), node('strong', '', story.title));
      const more = node('span', '', '从灵感起源读起');
      more.append(icon('前往'));
      feature.append(more);
      root.querySelector('.discover').append(feature);
    }
  }

  function dialogue(article) {
    // 补记中也有不带轮次的「我 / Gemini」。仅将相邻同级的问答认作对话。
    const roles = {DeepSeek:'fish', Gemini:'cat', ChatGPT:'dragon', GPT:'dragon'};
    const headings = [...article.querySelectorAll('h2,h3,h4')];
    const paired = new Set();
    headings.forEach((h, i) => {
      const reply = headings[i + 1];
      if (heading(h) === '我' && reply?.tagName === h.tagName && reply.parentElement === h.parentElement &&
          (roles[heading(reply)] || heading(reply) === 'Claude')) {
        paired.add(h);
        paired.add(reply);
      }
    });
    for (const h of headings) {
      if (h.tagName === 'H2') continue;
      const label = heading(h);
      const match = /^(我|Gemini|ChatGPT|GPT|Claude|DeepSeek)(?:（第\s*\d+\s*轮）)?$/.exec(label);
      if (!match || (!paired.has(h) && !h.closest('details') && !label.includes('轮'))) continue;
      const block = node('section', 'turn' + (match[1] === '我' ? ' question' : ''));
      const role = roles[match[1]];
      if (role) {
        block.dataset.voice = role;
        const avatar = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        avatar.setAttribute('aria-hidden', 'true');
        const use = document.createElementNS(avatar.namespaceURI, 'use');
        use.setAttribute('href', 'assets/companion/faces.svg#' + role);
        avatar.append(use);
        h.prepend(avatar);
      }
      h.before(block);
      block.append(h);
      while (block.nextElementSibling) {
        const next = block.nextElementSibling;
        if (/^H[1-6]$/.test(next.tagName) && next.tagName <= h.tagName) break;
        block.append(next);
      }
    }
    for (const detail of article.querySelectorAll('details')) {
      if (detail.querySelector('.turn')) detail.classList.add('transcript');
    }
  }

  function articleView(article, vm) {
    const h = article.querySelector('h1');
    if (!h || article.querySelector('.trail')) return;
    const parts = decodeURIComponent(vm.route.path).split('/').filter(Boolean);
    const section = parts[0];
    const trail = node('nav', 'trail');
    trail.setAttribute('aria-label', '阅读位置');
    const start = node('a', '', '首页');
    start.href = vm.router.toURL('/');
    trail.append(start);
    if (parts.length > 1) trail.append(node('span', '', section === '作品' ? '阅读' : section));
    if (parts.length > 2 && (section === '作品' || section === '灵感')) {
      const parent = [...document.querySelectorAll('.sidebar-nav a')].find(a => heading(a) === parts[1]);
      if (parent && pageKey(parent) !== '#/' + parts.join('/')) {
        const a = node('a', '', parts[1]);
        a.href = parent.href;
        trail.append(a);
      }
    }
    h.before(trail);
    const first = h.nextElementSibling;
    if (first?.matches('p') && !first.childElementCount && /^(作品|日期|整理日期|来源|类型)：/.test(heading(first))) {
      const metadata = node('div', 'metadata');
      const tags = node('div', 'tags');
      for (const field of heading(first).split(/\s*｜\s*/)) {
        const split = field.indexOf('：');
        const k = split < 0 ? '' : field.slice(0, split);
        const v = field.slice(split + 1);
        if (k === '标签') {
          for (const tag of v.split('、')) tags.append(node('span', 'tag', '#' + tag));
        } else {
          const bit = node('span', '', v);
          if (k) bit.prepend(node('small', '', k));
          metadata.append(bit);
        }
      }
      if (tags.childElementCount) metadata.append(tags);
      first.replaceWith(metadata);
    }
    for (const title of article.querySelectorAll(':scope > h2')) {
      if (heading(title) === '一句话' && title.nextElementSibling?.matches('p')) {
        title.classList.add('lead-title');
        title.nextElementSibling.classList.add('lead');
      }
      if (section === '创作' && heading(title) === '正文') {
        title.classList.add('story-title');
        let p = title.nextElementSibling;
        while (p && !p.matches('h2')) {
          if (p.matches('p')) p.classList.add('prose');
          p = p.nextElementSibling;
        }
      }
    }
    dialogue(article);
  }
  window.$docsify.plugins.push((hook, vm) => {
    hook.mounted(() => {
      search(document.querySelector('.sidebar'));
      document.querySelector('.sidebar-toggle')?.setAttribute('aria-label', '展开或收起侧栏');
      // Docsify 自带的 404 跳过 doneEach，只监听文章根节点被替换的情况。
      const page = document.querySelector('.markdown-section');
      new MutationObserver(() => {
        if (page.firstElementChild?.textContent !== '404 - Not found') return;
        const back = node('a', '', '返回鱼鱼档案库');
        back.href = vm.router.toURL('/');
        const notice = node('div', 'lost');
        notice.append(node('h1', '', '没有找到这份档案'), back);
        page.replaceChildren(notice);
      }).observe(page, {childList:true});
    });
    hook.doneEach(() => {
      const sidebar = document.querySelector('.sidebar');
      catalog(sidebar);
      const article = document.querySelector('.markdown-section');
      const root = article.querySelector('#whale-archive');
      if (root) home(root, vm);
      else articleView(article, vm);
      const id = vm.route.query.id;
      if (id) {
        const target = document.getElementById(decodeURIComponent(id));
        const fold = target?.closest('details');
        if (fold) fold.open = true;
      }
    });
  });
})();
