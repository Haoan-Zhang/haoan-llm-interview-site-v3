
(function () {
  const data = window.SITE_DATA;
  const nav = document.getElementById('sidebarNav');
  const searchInput = document.getElementById('searchInput');
  const statGrid = document.getElementById('statGrid');
  const breadcrumbs = document.getElementById('breadcrumbs');
  const eyebrow = document.getElementById('eyebrow');
  const topicTitle = document.getElementById('topicTitle');
  const topicBody = document.getElementById('topicBody');
  const mediaPanel = document.getElementById('mediaPanel');
  const tabs = document.querySelectorAll('.mode-tab');

  let currentId = data.sections[0]?.id || '';
  let currentMode = 'concept';
  let searchText = '';
  const chapterState = new Map();
  const sectionMap = new Map(data.sections.map(s => [String(s.id), s]));
  data.outline.forEach(part => part.chapters.forEach(ch => chapterState.set(ch.chapter, true)));

  function renderStats() {
    statGrid.innerHTML = [
      ['一级标题', data.stats.partCount],
      ['二级标题', data.stats.chapterCount],
      ['三级标题', data.stats.sectionCount],
    ].map(([label, value]) => `<div class="stat-card"><strong>${value}</strong><span>${label}</span></div>`).join('');
  }

  function getSectionByTitle(title) {
    return data.sections.find(s => s.title === title);
  }

  function chapterVisibleSections(chapter) {
    const sections = chapter.sections
      .map(getSectionByTitle)
      .filter(Boolean);
    if (!searchText.trim()) return sections;
    const q = searchText.toLowerCase();
    return sections.filter(s => `${s.title} ${s.chapter} ${s.part}`.toLowerCase().includes(q));
  }

  function ensureCurrentVisible() {
    if (!currentId) return;
    const allVisibleIds = [];
    data.outline.forEach(part => part.chapters.forEach(ch => {
      chapterVisibleSections(ch).forEach(sec => allVisibleIds.push(String(sec.id)));
    }));
    if (!allVisibleIds.length) return;
    if (!allVisibleIds.includes(String(currentId))) currentId = allVisibleIds[0];
  }

  function renderNav() {
    nav.innerHTML = '';
    data.outline.forEach(part => {
      const partEl = document.createElement('section');
      partEl.className = 'part-block';
      const h = document.createElement('h3');
      h.className = 'part-title';
      h.textContent = part.part;
      partEl.appendChild(h);

      part.chapters.forEach(chapter => {
        const visibleSections = chapterVisibleSections(chapter);
        if (!visibleSections.length) return;
        const open = chapterState.get(chapter.chapter) !== false;
        const card = document.createElement('div');
        card.className = 'chapter';
        card.innerHTML = `
          <button class="chapter-header" type="button" data-chapter="${chapter.chapter}">
            <span class="chapter-name">${chapter.chapter}</span>
            <span class="chapter-count">${visibleSections.length}</span>
          </button>
          <div class="chapter-sections" style="display:${open ? 'grid' : 'none'}"></div>
        `;
        const wrap = card.querySelector('.chapter-sections');
        visibleSections.forEach(sec => {
          const btn = document.createElement('button');
          btn.className = 'section-button' + (String(sec.id) === String(currentId) ? ' active' : '');
          btn.type = 'button';
          btn.dataset.id = sec.id;
          btn.textContent = sec.title;
          wrap.appendChild(btn);
        });
        partEl.appendChild(card);
      });
      if (partEl.children.length > 1) nav.appendChild(partEl);
    });
  }

  function renderMedia(section) {
    const media = section.media || { type: 'links', links: [] };
    const links = media.links || [];
    mediaPanel.innerHTML = `
      <div class="side-panel-inner">
        <div class="media-card">
          <h3>阅读方式建议</h3>
          <p>先看“概念速通”把原理吃透，再切到“面经速通”练习面试表达。若本节涉及公式，建议把符号、变量含义和工程意义一起记住。</p>
        </div>
        <div class="media-card">
          <h3>官方资料入口</h3>
          <div class="link-list">
            ${links.map(link => `<a class="source-link" href="${link.url}" target="_blank" rel="noreferrer"><span>${link.label}</span><span>↗</span></a>`).join('') || '<div class="empty-state">暂无补充链接</div>'}
          </div>
        </div>
      </div>
    `;
  }

  function renderContent() {
    const section = sectionMap.get(String(currentId));
    if (!section) {
      topicTitle.textContent = '没有匹配到结果';
      eyebrow.textContent = '目录检索';
      breadcrumbs.textContent = '';
      topicBody.innerHTML = '<div class="empty-state">请换一个关键词，或从左侧目录直接点开任意三级标题。</div>';
      mediaPanel.innerHTML = '';
      return;
    }
    breadcrumbs.textContent = `${section.part} / ${section.chapter} / ${section.title}`;
    eyebrow.textContent = currentMode === 'concept' ? '概念速通' : '面经速通';
    topicTitle.textContent = section.title;
    topicBody.innerHTML = currentMode === 'concept' ? section.conceptHtml : section.interviewHtml;
    renderMedia(section);
    document.querySelectorAll('.section-button').forEach(btn => {
      btn.classList.toggle('active', String(btn.dataset.id) === String(currentId));
    });
    tabs.forEach(tab => tab.classList.toggle('active', tab.dataset.mode === currentMode));
  }

  nav.addEventListener('click', (event) => {
    const secBtn = event.target.closest('.section-button');
    if (secBtn) {
      currentId = secBtn.dataset.id;
      renderNav();
      renderContent();
      return;
    }
    const chapterBtn = event.target.closest('.chapter-header');
    if (chapterBtn) {
      const key = chapterBtn.dataset.chapter;
      chapterState.set(key, !(chapterState.get(key) !== false));
      renderNav();
    }
  });

  tabs.forEach(tab => tab.addEventListener('click', () => {
    currentMode = tab.dataset.mode;
    renderContent();
  }));

  searchInput.addEventListener('input', (e) => {
    searchText = e.target.value || '';
    // auto expand all when searching
    if (searchText.trim()) {
      data.outline.forEach(part => part.chapters.forEach(ch => chapterState.set(ch.chapter, true)));
    }
    ensureCurrentVisible();
    renderNav();
    renderContent();
  });

  renderStats();
  ensureCurrentVisible();
  renderNav();
  renderContent();
})();
