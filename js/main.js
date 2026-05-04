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

  function renderCard(b, index) {
    const legalTag = getLegalTag(b);
    const temperShort = b.temperament.slice(0, 60) + '…';
    const mapped = breedImageMap[b.id];
    const cachedSrc = getCachedImage(b.id);
    const delay = (index % 20) * 0.04;

    var groupIcons = {
      '牧羊犬': '🐑', '工作犬': '🛡️', '玩具犬': '🧸', '猎犬': '🐗',
      '运动犬': '🎾', '梗犬': '🦡', '视觉猎犬': '👁️', '非运动犬': '🏠'
    };
    var groupClass = 'placeholder-' + (b.group === '牧羊犬' ? 'herding' : b.group === '工作犬' ? 'working' : b.group === '玩具犬' ? 'toy' : b.group === '猎犬' ? 'hound' : b.group === '运动犬' ? 'sporting' : b.group === '梗犬' ? 'terrier' : b.group === '视觉猎犬' ? 'sighthound' : 'non-sporting');
    var icon = groupIcons[b.group] || '🐶';

    var previewClick = 'onclick="event.stopPropagation();event.preventDefault();window.openPreview(\'' + b.id + '\', event)"';

    var imgHtml;
    if (mapped) {
      if (cachedSrc) {
        imgHtml = '<div class="card-img-wrap" ' + previewClick + '><img class="card-img" src="' + cachedSrc + '" alt="' + b.name + '" loading="lazy"></div>';
      } else {
        imgHtml = '<div class="card-img-wrap card-shimmer ' + groupClass + '" data-breed-img="' + b.id + '" ' + previewClick + '><div class="card-img-placeholder"><span class="placeholder-icon">' + icon + '</span><span class="placeholder-label">' + b.name + '</span></div></div>';
      }
    } else {
      imgHtml = '<div class="card-img-wrap ' + groupClass + '" ' + previewClick + '><div class="card-img-placeholder"><span class="placeholder-icon">' + icon + '</span><span class="placeholder-label">' + b.name + '</span></div></div>';
    }

    const faved = isFaved(b.id);
    const compared = getCompareList().includes(b.id);

    return '<div class="breed-card" style="animation-delay:' + delay + 's" onclick="location.href=\'detail.html?id=' + encodeURIComponent(b.id) + '\'">'
      + '<button class="card-fav ' + (faved ? 'faved' : '') + '" data-breed-id="' + b.id + '" onclick="event.stopPropagation();event.preventDefault();window.toggleFav(\'' + b.id + '\')">' + (faved ? '❤️' : '🤍') + '</button>'
      + '<input type="checkbox" class="card-compare" data-breed-id="' + b.id + '" ' + (compared ? 'checked' : '') + ' onclick="event.stopPropagation();window.toggleCompare(\'' + b.id + '\')" title="加入对比">'
      + imgHtml
      + '<div class="card-header"><div><div class="card-name">' + b.name + '</div><div class="card-name-en">' + b.nameEn + '</div></div></div>'
      + '<div class="card-tags"><span class="tag tag-group">' + b.group + '</span><span class="tag tag-size">' + b.size + '</span>' + legalTag + '</div>'
      + '<div class="card-desc">' + temperShort + '</div>'
      + '<div class="card-info"><span>📏 ' + b.physical.slice(0, 20) + '…</span><span>⏳ ' + b.lifespan + '</span></div>'
      + '</div>';
  }

  // IntersectionObserver 触发图片加载
  var imgObserver = new IntersectionObserver(function(entries) {
    entries.forEach(function(entry) {
      if (!entry.isIntersecting) return;
      var el = entry.target;
      var breedId = el.dataset.breedImg;
      if (!breedId) return;
      imgObserver.unobserve(el);
      fetchBreedImage(breedId).then(function(url) {
        if (!el.classList.contains('card-shimmer')) return;
        el.classList.remove('card-shimmer');
        if (url) {
          // 清空占位内容，放入图片（保留 card-img-wrap 容器以维持高度）
          el.innerHTML = '';
          var img = document.createElement('img');
          img.className = 'card-img';
          img.src = url;
          img.alt = breedId;
          img.loading = 'lazy';
          img.onerror = function() {
            img.style.display = 'none';
            el.innerHTML = '<div class="card-img-placeholder"><span class="placeholder-icon">🐶</span><span class="placeholder-label">' + breedId + '</span></div>';
          };
          el.appendChild(img);
        }
      }).catch(function() {
        el.classList.remove('card-shimmer');
      });
    });
  }, { rootMargin: '300px' });

  function observeImageLoads() {
    document.querySelectorAll('.card-shimmer[data-breed-img]').forEach(function(el) {
      imgObserver.observe(el);
    });
  }

  function filterBreeds() {
    const search = searchInput.value.toLowerCase().trim();
    const size = sizeFilter.value;
    const group = groupFilter.value;
    const legal = legalFilter.value;

    const filtered = dogBreeds.filter(function(b) {
      if (search && !b.name.toLowerCase().includes(search) && !b.nameEn.toLowerCase().includes(search)) return false;
      if (size && b.size !== size) return false;
      if (group && b.group !== group) return false;
      if (legal && getLegalStatus(b) !== legal) return false;
      return true;
    });

    if (filtered.length === 0) {
      grid.innerHTML = '<div class="no-results"><span class="icon">🐾</span><p class="msg">没有找到匹配的品种</p><p>试试换个关键词或放宽筛选条件吧</p></div>';
    } else {
      grid.innerHTML = filtered.map(function(b, i) { return renderCard(b, i); }).join('');
      observeImageLoads();
    }

    resultCount.textContent = '共 ' + filtered.length + ' 个品种';
    refreshFavUI();
  }

  // 卡片点击事件委托
  grid.addEventListener('click', function(e) {
    const favBtn = e.target.closest('.card-fav');
    if (favBtn) {
      e.stopPropagation();
      e.preventDefault();
      toggleFav(favBtn.dataset.breedId);
      return;
    }
    const compareCb = e.target.closest('.card-compare');
    if (compareCb) {
      e.stopPropagation();
      e.preventDefault();
      toggleCompare(compareCb.dataset.breedId);
      return;
    }
  });

  // 绑定筛选事件
  searchInput.addEventListener('input', filterBreeds);
  sizeFilter.addEventListener('change', filterBreeds);
  groupFilter.addEventListener('change', filterBreeds);
  legalFilter.addEventListener('change', filterBreeds);

  // 初始渲染
  filterBreeds();

  // 预加载前60张图片
  var topIds = dogBreeds.slice(0, 60).map(function(b) { return b.id; });
  preloadImages(topIds);

  // ========== 收藏功能 ==========
  function getFavorites() {
    try { return JSON.parse(localStorage.getItem('dog_favs') || '[]'); } catch(e) { return []; }
  }
  function saveFavorites(ids) { localStorage.setItem('dog_favs', JSON.stringify(ids)); }
  function isFaved(id) { return getFavorites().includes(id); }

  window.toggleFav = toggleFav;
  function toggleFav(breedId) {
    const favs = getFavorites();
    const idx = favs.indexOf(breedId);
    if (idx >= 0) favs.splice(idx, 1);
    else favs.push(breedId);
    saveFavorites(favs);
    refreshFavUI();
  }

  function refreshFavUI() {
    const favs = getFavorites();
    const float = document.getElementById('favFloat');
    const list = document.getElementById('favBarList');
    const count = document.getElementById('favFloatCount');

    if (favs.length === 0) {
      float.style.display = 'none';
      document.getElementById('favFloatPopup').classList.remove('show');
    } else {
      float.style.display = 'block';
      count.textContent = favs.length;
      list.innerHTML = favs.map(function(id) {
        const b = dogBreeds.find(function(d) { return d.id === id; });
        return b ? '<span class="fav-tag" onclick="location.href=\'detail.html?id=' + encodeURIComponent(id) + '\'">' + b.name + '<span class="fav-tag-remove" data-remove="' + id + '">✕</span></span>' : '';
      }).join('');
    }
    document.querySelectorAll('.card-fav').forEach(function(btn) {
      var bid = btn.dataset.breedId;
      var faved = isFaved(bid);
      btn.textContent = faved ? '❤️' : '🤍';
      btn.classList.toggle('faved', faved);
    });
  }

  // 浮动收藏框 toggle
  document.getElementById('favFloatBtn').addEventListener('click', function(e) {
    e.stopPropagation();
    document.getElementById('favFloatPopup').classList.toggle('show');
  });
  document.addEventListener('click', function(e) {
    if (!e.target.closest('#favFloat')) {
      document.getElementById('favFloatPopup').classList.remove('show');
    }
  });

  document.getElementById('favBarList').addEventListener('click', function(e) {
    var remove = e.target.closest('.fav-tag-remove');
    if (remove) {
      e.stopPropagation();
      e.preventDefault();
      toggleFav(remove.dataset.remove);
    }
  });
  document.getElementById('favClear').addEventListener('click', function() {
    saveFavorites([]);
    refreshFavUI();
  });

  // ========== 品种对比功能 ==========
  function getCompareList() {
    try { return JSON.parse(sessionStorage.getItem('dog_compare') || '[]'); } catch(e) { return []; }
  }
  function saveCompareList(ids) { sessionStorage.setItem('dog_compare', JSON.stringify(ids)); }

  window.toggleCompare = toggleCompare;
  function toggleCompare(breedId) {
    const list = getCompareList();
    const idx = list.indexOf(breedId);
    if (idx >= 0) {
      list.splice(idx, 1);
    } else if (list.length < 2) {
      list.push(breedId);
    } else {
      list.shift();
      list.push(breedId);
    }
    saveCompareList(list);
    refreshCompareUI();
  }

  function refreshCompareUI() {
    const list = getCompareList();
    const bar = document.getElementById('compareBar');
    const slots = bar.querySelectorAll('.compare-slot');
    const goBtn = document.getElementById('compareGoBtn');

    if (list.length === 0) {
      bar.classList.remove('show');
    } else {
      bar.classList.add('show');
    }

    slots.forEach(function(slot, i) {
      if (list[i]) {
        var b = dogBreeds.find(function(d) { return d.id === list[i]; });
        slot.textContent = b ? b.name : list[i];
        slot.classList.add('filled');
      } else {
        slot.textContent = '选择品种';
        slot.classList.remove('filled');
      }
    });

    goBtn.disabled = list.length < 2;

    document.querySelectorAll('.card-compare').forEach(function(cb) {
      cb.checked = list.includes(cb.dataset.breedId);
    });
  }

  document.getElementById('compareGoBtn').addEventListener('click', function() {
    const list = getCompareList();
    if (list.length === 2) {
      location.href = 'compare.html?id=' + encodeURIComponent(list[0]) + '&id2=' + encodeURIComponent(list[1]);
    }
  });

  refreshCompareUI();

  // 页脚品种数
  var footerEl = document.querySelector('.site-footer p');
  if (footerEl) footerEl.textContent = footerEl.textContent.replace('{{BREED_COUNT}}', dogBreeds.length);

  // ========== 帮我选狗 Quiz ==========
  var quizToggle = document.getElementById('quizToggle');
  var quizBody = document.getElementById('quizBody');
  var quizSubmit = document.getElementById('quizSubmit');
  var quizResults = document.getElementById('quizResults');
  var quizArrow = quizToggle.querySelector('.quiz-toggle-arrow');

  quizToggle.addEventListener('click', function() {
    var open = quizBody.style.display !== 'none';
    quizBody.style.display = open ? 'none' : 'block';
    quizArrow.textContent = open ? '展开 ▼' : '收起 ▲';
  });

  quizSubmit.addEventListener('click', function() {
    var home = document.getElementById('qHome').value;
    var activity = document.getElementById('qActivity').value;
    var experience = document.getElementById('qExperience').value;
    var qSize = document.getElementById('qSize').value;
    var kids = document.getElementById('qKids').value;

    if (!home || !activity || !experience || !qSize || !kids) {
      quizResults.innerHTML = '<p style="color:#e74c3c;font-weight:700;">请回答所有问题后再匹配~</p>';
      return;
    }

    var scored = dogBreeds
      .filter(function(b) {
        if (experience === 'newbie' && !b.chinaLegal.startsWith('✅')) return false;
        if (b.chinaLegal.startsWith('❌')) return false;
        return true;
      })
      .map(function(b) {
        var score = 0;
        var size = b.size;
        var group = b.group;

        if (home === 'apt') {
          if (size === '超小型' || size === '小型') score += 3;
          else if (size === '中型') score += 1;
          else score -= 2;
        } else if (home === 'yard') {
          if (size === '大型' || size === '巨型') score += 2;
          else score += 1;
        }

        if (activity === 'high') {
          if (group === '运动犬' || group === '牧羊犬' || group === '工作犬') score += 3;
          else if (group === '玩具犬') score -= 1;
        } else if (activity === 'low') {
          if (group === '玩具犬' || group === '非运动犬') score += 3;
          else if (group === '工作犬' || group === '运动犬') score -= 2;
        }

        if (experience === 'newbie') {
          if (b.suitable.startsWith('✅')) score += 3;
          else if (b.suitable.startsWith('⚠️')) score -= 2;
          else score -= 4;
        } else if (experience === 'pro') {
          score += 1;
        }

        if (qSize === 'small' && (size === '超小型' || size === '小型')) score += 4;
        else if (qSize === 'medium' && size === '中型') score += 4;
        else if (qSize === 'large' && (size === '大型' || size === '巨型')) score += 4;
        else if (qSize === 'any') score += 2;
        else score -= 1;

        if (kids === 'yes') {
          var kidFriendly = ['金毛寻回犬', '拉布拉多寻回犬', '比格犬', '法国斗牛犬', '巴哥犬',
            '伯恩山犬', '纽芬兰犬', '萨摩耶犬', '柯基犬', '贵宾犬', '比熊犬', '骑士查理王小猎犬',
            '西施犬', '马尔济斯犬', '哈瓦那犬', '爱尔兰雪达犬', '英国斗牛犬'];
          if (kidFriendly.includes(b.name)) score += 3;
        }

        return { breed: b, score: score };
      });

    scored.sort(function(a, b) { return b.score - a.score; });
    var top = scored.slice(0, 6);

    quizResults.innerHTML = '<h4 style="margin-bottom:12px;color:var(--text)">🎯 最适合你的犬种 Top ' + top.length + '</h4>'
      + top.map(function(item, i) {
        return '<div class="quiz-result-item" onclick="location.href=\'detail.html?id=' + encodeURIComponent(item.breed.id) + '\'">'
          + '<span class="quiz-result-rank">' + (i + 1) + '</span>'
          + '<div class="quiz-result-info"><div class="quiz-result-name">' + item.breed.name + ' <span style="font-weight:400;color:var(--text-muted);font-size:0.85rem">' + item.breed.nameEn + '</span></div>'
          + '<div class="quiz-result-why">' + item.breed.group + ' · ' + item.breed.size + ' · ' + item.breed.lifespan + '</div></div>'
          + '<span class="quiz-result-score">' + item.score + '分</span></div>';
      }).join('')
      + '<p style="margin-top:8px;font-size:0.82rem;color:var(--text-muted)">点击查看详细信息 →</p>';
    quizResults.scrollIntoView({ behavior: 'smooth' });
  });

  // ========== 回到顶部按钮 ==========
  var backToTop = document.getElementById('backToTop');
  window.addEventListener('scroll', function() {
    backToTop.classList.toggle('show', window.scrollY > 500);
  });
  backToTop.addEventListener('click', function() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  // ========== 快速预览弹窗 ==========
  var overlay = document.getElementById('previewOverlay');
  var modal = document.getElementById('previewModal');

  window.openPreview = function(breedId, e) {
    e.stopPropagation();
    e.preventDefault();
    var b = dogBreeds.find(function(d) { return d.id === breedId; });
    if (!b) return;
    var cachedSrc = getCachedImage(b.id);
    var legalTag = getLegalTag(b);
    modal.innerHTML = ''
      + '<div class="preview-img-wrap">'
      + (cachedSrc ? '<img src="' + cachedSrc + '" alt="' + b.name + '">' : '<div class="card-img-placeholder"><span class="placeholder-icon">🐶</span></div>')
      + '<button class="preview-close" onclick="window.closePreview()">✕</button>'
      + '</div>'
      + '<div class="preview-body">'
      + '<h2>' + b.name + '</h2>'
      + '<div class="preview-en">' + b.nameEn + '</div>'
      + '<div class="card-tags" style="margin-bottom:14px"><span class="tag tag-group">' + b.group + '</span><span class="tag tag-size">' + b.size + '</span>' + legalTag + '</div>'
      + '<p class="preview-desc">' + b.temperament.slice(0, 150) + '…</p>'
      + '<div class="preview-actions">'
      + '<a class="preview-btn preview-btn-primary" href="detail.html?id=' + encodeURIComponent(b.id) + '">📋 查看详情</a>'
      + '<button class="preview-btn preview-btn-secondary" onclick="window.closePreview()">关闭</button>'
      + '</div></div>';
    overlay.classList.add('show');
    document.body.style.overflow = 'hidden';
  };

  window.closePreview = function() {
    overlay.classList.remove('show');
    document.body.style.overflow = '';
  };

  overlay.addEventListener('click', function(e) {
    if (e.target === overlay) window.closePreview();
  });

  document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape' && overlay.classList.contains('show')) {
      window.closePreview();
    }
  });

  // ========== 键盘快捷键 ==========
  document.addEventListener('keydown', function(e) {
    // Ctrl+K / Cmd+K 聚焦搜索
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
      e.preventDefault();
      searchInput.focus();
      searchInput.select();
    }
    // Esc 清空筛选
    if (e.key === 'Escape' && document.activeElement === searchInput) {
      searchInput.value = '';
      searchInput.blur();
      sizeFilter.value = '';
      groupFilter.value = '';
      legalFilter.value = '';
      filterBreeds();
    }
  });
})();
