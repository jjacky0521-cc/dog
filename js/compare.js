// 品种对比页
(function() {
  var params = new URLSearchParams(location.search);
  var id1 = params.get('id');
  var id2 = params.get('id2');
  var container = document.getElementById('compareContainer');

  if (!id1 || !id2) {
    container.innerHTML = '<div class="notfound"><span class="icon">😕</span><h2>请选择两个品种进行对比</h2><p><a href="index.html" class="back-link">返回首页选择</a></p></div>';
    return;
  }

  var b1 = dogBreeds.find(function(b) { return b.id === id1; });
  var b2 = dogBreeds.find(function(b) { return b.id === id2; });

  if (!b1 || !b2) {
    container.innerHTML = '<div class="notfound"><span class="icon">😕</span><h2>品种未找到</h2><p><a href="index.html" class="back-link">返回首页</a></p></div>';
    return;
  }

  document.title = b1.name + ' VS ' + b2.name + ' - 小狗百科';

  function getLegalStatus(b) {
    if (b.chinaLegal.startsWith('✅')) return 'legal';
    if (b.chinaLegal.startsWith('⚠️')) return 'restricted';
    return 'banned';
  }

  function getLegalClass(b) {
    var s = getLegalStatus(b);
    if (s === 'legal') return 'compare-legal-ok';
    if (s === 'restricted') return 'compare-legal-warn';
    return 'compare-legal-no';
  }

  // 计算哪个品种在一项上更"好"
  function isBetter(b, other, field) {
    if (field === 'legal') {
      var s1 = getLegalStatus(b);
      var s2 = getLegalStatus(other);
      var rank = { legal: 3, restricted: 2, banned: 1 };
      return rank[s1] > rank[s2];
    }
    if (field === 'lifespan') {
      var n1 = parseInt(b.lifespan) || 0;
      var n2 = parseInt(other.lifespan) || 0;
      return n1 > n2;
    }
    if (field === 'suitable') {
      return b.suitable.startsWith('✅') && !other.suitable.startsWith('✅');
    }
    return false;
  }

  function renderCol(b, other) {
    var cached = getCachedImage(b.id);
    var imgHtml = cached
      ? '<div class="compare-photo-wrap"><img class="compare-photo" src="' + cached + '" alt="' + b.name + '"></div>'
      : '<div class="compare-photo-wrap"><div class="compare-photo-placeholder" data-breed-img="' + b.id + '"><span>🐾</span><p style="font-size:0.9rem;color:var(--text-muted);margin-top:8px">' + b.name + '</p></div></div>';

    var rows = [
      { label: '分类', value: b.group },
      { label: '体型', value: b.size },
      { label: '寿命', value: b.lifespan, highlight: b.lifespan !== other.lifespan && isBetter(b, other, 'lifespan') },
      { label: '国内可养', value: b.chinaLegal.substring(0, 40), highlight: isBetter(b, other, 'legal'), legalClass: getLegalClass(b) },
      { label: '适合饲养', value: b.suitable.substring(0, 60) + '…', highlight: isBetter(b, other, 'suitable') },
    ];

    return '<div class="compare-col">'
      + imgHtml
      + '<div class="compare-col-header"><h2>' + b.name + '</h2><div class="en-name">' + b.nameEn + '</div></div>'
      + '<div class="compare-specs">'
      + rows.map(function(r) {
          var cls = 'compare-value';
          if (r.highlight) cls += ' compare-winner';
          if (r.legalClass) cls += ' ' + r.legalClass;
          return '<div class="compare-row"><span class="compare-label">' + r.label + '</span><span class="' + cls + '">' + r.value + '</span></div>';
        }).join('')
      + '</div></div>';
  }

  container.innerHTML = ''
    + '<div class="compare-header">'
    + '<h1>' + b1.name + ' <span style="color:var(--text-muted);font-weight:400;">VS</span> ' + b2.name + '</h1>'
    + '<p class="compare-subtitle">看看它们有什么不同</p>'
    + '</div>'
    + '<div class="compare-grid">' + renderCol(b1, b2) + renderCol(b2, b1) + '</div>'
    + '<div class="compare-actions">'
    + '<a href="index.html" class="compare-back-btn">← 返回首页继续浏览</a>'
    + '</div>';

  // 异步加载图片
  [b1, b2].forEach(function(b) {
    if (!getCachedImage(b.id)) {
      fetchBreedImage(b.id).then(function(url) {
        if (url) {
          var ph = container.querySelector('.compare-photo-placeholder[data-breed-img="' + b.id + '"]');
          if (ph) {
            var img = document.createElement('img');
            img.className = 'compare-photo';
            img.src = url;
            img.alt = b.name;
            ph.replaceWith(img);
          }
        }
      });
    }
  });
})();
