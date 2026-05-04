// 详情页逻辑 — 根据 URL 参数展示品种
(function () {
  const params = new URLSearchParams(location.search);
  const breedId = params.get('id');
  const container = document.getElementById('detailContainer');
  const breadcrumbBreed = document.getElementById('breadcrumbBreed');

  const breed = dogBreeds.find(b => b.id === breedId);

  if (!breed) {
    container.innerHTML = `
      <div class="notfound">
        <span class="icon">😢</span>
        <h2>未找到该品种</h2>
        <p><a href="index.html" class="back-link">返回首页</a></p>
      </div>`;
    document.title = '未找到 - 小狗百科';
    return;
  }

  document.title = `${breed.name} - 小狗百科`;
  breadcrumbBreed.textContent = breed.name;

  window.toggleDetailFav = function(id) {
    var favs = JSON.parse(localStorage.getItem('dog_favs') || '[]');
    var idx = favs.indexOf(id);
    if (idx >= 0) favs.splice(idx, 1); else favs.push(id);
    localStorage.setItem('dog_favs', JSON.stringify(favs));
    var btn = document.getElementById('detailFavBtn');
    if (btn) {
      var faved = favs.includes(id);
      btn.textContent = faved ? '❤️ 已收藏' : '🤍 收藏';
      btn.className = 'detail-fav-btn' + (faved ? ' faved' : '');
    }
  };

  function isDetailFaved() {
    return (JSON.parse(localStorage.getItem('dog_favs') || '[]')).includes(breed.id);
  }

  function getLegalClass() {
    if (breed.chinaLegal.startsWith('✅')) return 'legal-ok';
    if (breed.chinaLegal.startsWith('⚠️')) return 'legal-warn';
    return 'legal-no';
  }

  const mapped = breedImageMap[breed.id];
  const cachedSrc = getCachedImage(breed.id);
  const imgSection = mapped
    ? `<div class="detail-image-wrap">
         ${cachedSrc
           ? `<img id="breedPhoto" class="detail-photo" src="${cachedSrc}" alt="${breed.name}">`
           : `<div id="breedPhoto" class="detail-photo loading-photo"><span>🐶</span><p>加载中...</p></div>`}
       </div>`
    : '';

  // B站评价数据
  const bilibiliVideos = (typeof bilibiliReviews !== 'undefined' && bilibiliReviews[breed.id]) || [];
  const bilibiliSection = bilibiliVideos.length > 0
    ? `<div class="bilibili-section">
         <div class="bilibili-header">
           <h3><span class="emoji">📺</span>B站UP主评价（${bilibiliVideos.length}条）</h3>
           <a class="bilibili-more" href="https://search.bilibili.com/video?keyword=${encodeURIComponent(breed.name + (breed.name.endsWith('犬') ? '' : '犬'))}" target="_blank">在B站查看更多 →</a>
         </div>
         <div class="bilibili-reviews-container">
           ${bilibiliVideos.map(v => {
             const play = v.play > 10000 ? (v.play / 10000).toFixed(1) + '万' : v.play;
             return `
             <div class="bilibili-review-card">
               <a class="bilibili-review-video" href="https://www.bilibili.com/video/${v.bvid}" target="_blank">
                 <img class="bilibili-review-cover" src="${v.pic.startsWith('//') ? 'https:' + v.pic : v.pic}" alt="${v.title}" loading="lazy" onerror="this.style.display='none';this.nextElementSibling.style.display='flex'">
                 <div class="bilibili-img-fallback" style="display:none"><span>🎬</span></div>
                 <span class="bilibili-review-play">▶ ${play}</span>
               </a>
               <div class="bilibili-review-content">
                 <a class="bilibili-review-title" href="https://www.bilibili.com/video/${v.bvid}" target="_blank">${v.title}</a>
                 <p class="bilibili-review-author">UP主: ${v.author}</p>
                 <blockquote class="bilibili-review-desc">${v.desc}</blockquote>
               </div>
             </div>`;
           }).join('')}
         </div>
       </div>`
    : `<div class="bilibili-section">
         <div class="bilibili-header">
           <h3><span class="emoji">📺</span>B站UP主评价</h3>
           <a class="bilibili-more" href="https://search.bilibili.com/video?keyword=${encodeURIComponent(breed.name + (breed.name.endsWith('犬') ? '' : '犬'))}" target="_blank">在B站搜索 →</a>
         </div>
         <p class="bilibili-empty">暂无评价数据，点击上方链接前往B站搜索</p>
       </div>`;

  container.innerHTML = `
    ${imgSection}

    <div class="breed-hero">
      <div class="breed-title-area" style="flex:1">
        <h1>${breed.name}</h1>
        <div class="en-name">${breed.nameEn}</div>
        <div class="breed-hero-tags">
          <span class="tag tag-group">${breed.group}</span>
          <span class="tag tag-size">${breed.size}</span>
          <button class="detail-fav-btn ${isDetailFaved() ? 'faved' : ''}" id="detailFavBtn" onclick="toggleDetailFav('${breed.id}')">${isDetailFaved() ? '❤️ 已收藏' : '🤍 收藏'}</button>
        </div>
      </div>
    </div>

    <div class="info-section">
      <div class="info-card">
        <h3><span class="emoji">🧠</span>习性</h3>
        <p>${breed.temperament}</p>
      </div>
      <div class="info-card">
        <h3><span class="emoji">📏</span>身体状况</h3>
        <p>${breed.physical}</p>
      </div>
      <div class="info-card">
        <h3><span class="emoji">⏳</span>平均寿命</h3>
        <p>${breed.lifespan}</p>
      </div>
      <div class="info-card">
        <h3><span class="emoji">🍖</span>饮食建议</h3>
        <p>${breed.diet}</p>
      </div>
    </div>

    <div class="legal-card ${getLegalClass()}">
      <h3>🇨🇳 中国大陆饲养政策</h3>
      <p>${breed.chinaLegal}</p>
    </div>

    <div class="info-section">
      <div class="info-card full">
        <h3><span class="emoji">🏠</span>是否适合饲养</h3>
        <p>${breed.suitable}</p>
      </div>
    </div>

    ${bilibiliSection}

    <div class="similar-section">
      <h3><span class="emoji">🐕</span>相似品种推荐</h3>
      <div class="similar-grid">
        ${dogBreeds
          .filter(function(b) { return b.id !== breed.id && (b.group === breed.group || b.size === breed.size); })
          .slice(0, 6)
          .map(function(b) {
            var sImg = getCachedImage(b.id);
            return '<a class="similar-card" href="detail.html?id=' + encodeURIComponent(b.id) + '">'
              + (sImg ? '<img src="' + sImg + '" alt="' + b.name + '" loading="lazy">' : '<div class="similar-img-placeholder">🐶</div>')
              + '<span class="similar-name">' + b.name + '</span>'
              + '<span class="similar-group">' + b.group + ' · ' + b.size + '</span>'
              + '</a>';
          }).join('')}
      </div>
    </div>
  `;

  // 异步加载图片
  if (mapped && !cachedSrc) {
    fetchBreedImage(breed.id).then(url => {
      const photoEl = document.getElementById('breedPhoto');
      if (url && photoEl && photoEl.classList.contains('loading-photo')) {
        const img = document.createElement('img');
        img.id = 'breedPhoto';
        img.className = 'detail-photo';
        img.src = url;
        img.alt = breed.name;
        photoEl.replaceWith(img);
      }
    });
  }
})();
