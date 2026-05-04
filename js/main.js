// 首页逻辑 — 渲染卡片、搜索、筛选

(function () {
  const grid = document.getElementById('breedGrid');
  const searchInput = document.getElementById('searchInput');
  const sizeFilter = document.getElementById('sizeFilter');
  const groupFilter = document.getElementById('groupFilter');
  const legalFilter = document.getElementById('legalFilter');
  const resultCount = document.getElementById('resultCount');

  function getLegalStatus(breed) {
    const t = breed.chinaLegal;
    if (t.startsWith('✅')) return 'legal';
    if (t.startsWith('⚠️')) return 'restricted';
    return 'banned';
  }

  function getLegalTag(breed) {
    const st = getLegalStatus(breed);
    if (st === 'legal')    return '<span class="tag tag-legal">✅ 可养</span>';
    if (st === 'restricted') return '<span class="tag tag-restricted">⚠️ 有限制</span>';
    return '<span class="tag tag-banned">❌ 禁养</span>';
  }

  function renderCard(b) {
    const legalTag = getLegalTag(b);
    const temperShort = b.temperament.slice(0, 60) + '…';
    const mapped = breedImageMap[b.id];
    const cachedSrc = getCachedImage(b.id);
    const imgHtml = mapped
      ? (cachedSrc
          ? `<img class="card-img" src="${cachedSrc}" alt="${b.name}" loading="lazy">`
          : `<div class="card-img loading-img"><span>🐶</span></div>`)
      : `<div class="card-img placeholder-img"><span>🐶</span></div>`;

    return `
      <div class="breed-card" onclick="location.href='detail.html?id=${encodeURIComponent(b.id)}'">
        ${imgHtml}
        <div class="card-header">
          <div>
            <div class="card-name">${b.name}</div>
            <div class="card-name-en">${b.nameEn}</div>
          </div>
        </div>
        <div class="card-tags">
          <span class="tag tag-group">${b.group}</span>
          <span class="tag tag-size">${b.size}</span>
          ${legalTag}
        </div>
        <div class="card-desc">${temperShort}</div>
        <div class="card-info">
          <span>📏 ${b.physical.slice(0, 20)}…</span>
          <span>⏳ ${b.lifespan}</span>
        </div>
      </div>
    `;
  }

  function triggerImageLoads() {
    document.querySelectorAll('.loading-img').forEach(div => {
      const card = div.closest('.breed-card');
      if (!card) return;
      const href = card.getAttribute('onclick') || '';
      const m = href.match(/id=([^&'"]+)/);
      if (!m) return;
      const breedId = decodeURIComponent(m[1]);
      fetchBreedImage(breedId).then(url => {
        if (url && div.classList.contains('loading-img')) {
          const img = document.createElement('img');
          img.className = 'card-img';
          img.src = url;
          img.alt = breedId;
          img.loading = 'lazy';
          div.replaceWith(img);
        }
      });
    });
  }

  function filterBreeds() {
    const search = searchInput.value.toLowerCase().trim();
    const size = sizeFilter.value;
    const group = groupFilter.value;
    const legal = legalFilter.value;

    const filtered = dogBreeds.filter(b => {
      if (search && !b.name.toLowerCase().includes(search) && !b.nameEn.toLowerCase().includes(search)) return false;
      if (size && b.size !== size) return false;
      if (group && b.group !== group) return false;
      if (legal && getLegalStatus(b) !== legal) return false;
      return true;
    });

    if (filtered.length === 0) {
      grid.innerHTML = `
        <div class="no-results">
          <span class="icon">🐾</span>
          <p class="msg">没有找到匹配的品种</p>
          <p>试试换个关键词或放宽筛选条件吧</p>
        </div>`;
    } else {
      grid.innerHTML = filtered.map(renderCard).join('');
      triggerImageLoads();
    }

    resultCount.textContent = `共 ${filtered.length} 个品种`;
  }

  // 绑定事件
  searchInput.addEventListener('input', filterBreeds);
  sizeFilter.addEventListener('change', filterBreeds);
  groupFilter.addEventListener('change', filterBreeds);
  legalFilter.addEventListener('change', filterBreeds);

  // 初始渲染
  filterBreeds();

  // 预加载前20张图片
  const topIds = dogBreeds.slice(0, 20).map(b => b.id);
  preloadImages(topIds);
})();