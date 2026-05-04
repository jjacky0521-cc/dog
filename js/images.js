// 图片服务 — 映射 Dog CEO API 并提供品种图片加载
// 缓存 key 按品种 ID 存储，确保不同品种即使映射同一类别也显示不同照片
const breedImageMap = {
  // 牧羊犬
  "border-collie": "collie/border",
  "australian-shepherd": "australian/shepherd",
  "german-shepherd": "german/shepherd",
  "pembroke-welsh-corgi": "corgi/cardigan",
  "cardigan-welsh-corgi": "corgi/cardigan",
  "shetland-sheepdog": "sheepdog/shetland",
  "rough-collie": "collie/border",
  "belgian-malinois": "malinois",
  "old-english-sheepdog": "sheepdog/english",
  "australian-cattle-dog": "cattledog/australian",
  "bearded-collie": "collie/border",
  "belgian-shepherd": "groenendael",
  "pumi": "sheepdog/indian",
  "puli": "sheepdog/indian",
  "mudi": "sheepdog/indian",
  "catahoula-leopard-dog": "cattledog/australian",
  "canaan-dog": "cattledog/australian",

  // 工作犬
  "siberian-husky": "husky",
  "alaskan-malamute": "malamute",
  "samoyed": "samoyed",
  "bernese-mountain-dog": "mountain/bernese",
  "great-dane": "dane/great",
  "rottweiler": "rottweiler",
  "doberman": "doberman",
  "boxer": "boxer",
  "newfoundland": "newfoundland",
  "saint-bernard": "stbernard",
  "cane-corso": "mastiff/bull",
  "giant-schnauzer": "schnauzer/giant",
  "portuguese-water-dog": "waterdog/spanish",
  "greater-swiss-mountain-dog": "mountain/swiss",
  "leonberger": "leonberg",
  "anatolian-shepherd": "ovcharka/caucasian",
  "komondor": "komondor",
  "kuvasz": "kuvasz",
  "dogue-de-bordeaux": "mastiff/bull",
  "neapolitan-mastiff": "mastiff/bull",
  "dogo-argentino": "mastiff/bull",
  "presa-canario": "mastiff/bull",
  "bullmastiff": "mastiff/bull",
  "english-mastiff": "mastiff/english",
  "fila-brasileiro": "mastiff/bull",
  "akita": "akita",
  "tibetan-mastiff": "mastiff/tibetan",
  "chinese-chongqing-dog": "sharpei",

  // 玩具犬
  "chihuahua": "chihuahua",
  "pomeranian": "pomeranian",
  "pug": "pug",
  "shih-tzu": "shihtzu",
  "maltese": "maltese",
  "yorkshire-terrier": "terrier/yorkshire",
  "cavalier-king-charles-spaniel": "spaniel/blenheim",
  "bichon-frise": "frise/bichon",
  "papillon": "papillon",
  "pekingese": "pekinese",
  "miniature-pinscher": "pinscher/miniature",
  "havanese": "havanese",
  "japanese-chin": "spaniel/japanese",
  "lowchen": "spaniel/japanese",
  "brussels-griffon": "affenpinscher",
  "affenpinscher": "affenpinscher",
  "tibetan-spaniel": "spaniel/japanese",
  "chinese-crested": "mexicanhairless",

  // 猎犬
  "beagle": "beagle",
  "basset-hound": "hound/basset",
  "dachshund": "dachshund",
  "bloodhound": "hound/blood",
  "rhodesian-ridgeback": "ridgeback/rhodesian",
  "basset-fauve-de-bretagne": "hound/basset",
  "norwegian-elkhound": "elkhound/norwegian",
  "american-foxhound": "hound/walker",
  "korean-jindo": "spitz/japanese",

  // 运动犬
  "golden-retriever": "retriever/golden",
  "labrador-retriever": "labrador",
  "cocker-spaniel": "spaniel/cocker",
  "english-springer-spaniel": "springer/english",
  "vizsla": "vizsla",
  "weimaraner": "weimaraner",
  "pointer": "pointer/german",
  "brittany": "spaniel/brittany",
  "irish-setter": "setter/irish",
  "gordon-setter": "setter/gordon",
  "chesapeake-bay-retriever": "retriever/chesapeake",
  "flat-coated-retriever": "retriever/flatcoated",
  "curly-coated-retriever": "retriever/curly",
  "nova-scotia-duck-tolling-retriever": "retriever/curly",
  "american-water-spaniel": "spaniel/welsh",
  "clumber-spaniel": "clumber",
  "boykin-spaniel": "spaniel/sussex",
  "field-spaniel": "spaniel/sussex",
  "english-cocker-spaniel": "spaniel/cocker",
  "wirehaired-pointing-griffon": "pointer/germanlonghair",
  "german-shorthaired-pointer": "pointer/german",
  "german-wirehaired-pointer": "pointer/germanlonghair",
  "barbet": "waterdog/spanish",
  "lagotto-romagnolo": "waterdog/spanish",

  // 梗犬
  "jack-russell-terrier": "terrier/russell",
  "west-highland-white-terrier": "terrier/westhighland",
  "scottish-terrier": "terrier/scottish",
  "airedale-terrier": "airedale",
  "bull-terrier": "bullterrier/staffordshire",
  "staffordshire-bull-terrier": "bullterrier/staffordshire",
  "american-staffordshire-terrier": "terrier/american",
  "miniature-schnauzer": "schnauzer/miniature",
  "cairn-terrier": "terrier/cairn",
  "border-terrier": "terrier/border",
  "norwich-terrier": "terrier/norwich",
  "fox-terrier-smooth": "terrier/fox",
  "fox-terrier-wire": "terrier/fox",
  "kerry-blue-terrier": "terrier/kerryblue",
  "soft-coated-wheaten-terrier": "terrier/wheaten",
  "welsh-terrier": "terrier/welsh",
  "skye-terrier": "terrier/scottish",
  "irish-terrier": "terrier/irish",
  "norfolk-terrier": "terrier/norfolk",
  "sealyham-terrier": "terrier/sealyham",
  "lakeland-terrier": "terrier/lakeland",
  "dandie-dinmont-terrier": "terrier/dandie",
  "bedlington-terrier": "terrier/bedlington",
  "boston-terrier": "terrier/boston",

  // 非运动犬
  "bulldog": "bulldog/english",
  "french-bulldog": "bulldog/french",
  "dalmatian": "dalmatian",
  "poodle-toy": "poodle/toy",
  "poodle-miniature": "poodle/miniature",
  "poodle-standard": "poodle/standard",
  "chow-chow": "chow",
  "shar-pei": "sharpei",
  "lhasa-apso": "lhasa",
  "shiba-inu": "shiba",
  "tibetan-terrier": "terrier/tibetan",
  "schipperke": "schipperke",
  "keeshond": "keeshond",
  "american-eskimo-dog": "eskimo",
  "finnish-spitz": "finnish/lapphund",
  "xoloitzcuintle": "mexicanhairless",

  // 视觉猎犬
  "greyhound": "greyhound/indian",
  "whippet": "whippet",
  "afghan-hound": "hound/afghan",
  "italian-greyhound": "greyhound/italian",
  "basenji": "basenji",
  "borzoi": "borzoi",
  "irish-wolfhound": "wolfhound/irish",
  "scottish-deerhound": "deerhound/scottish",
  "pharaoh-hound": "greyhound/italian",
  "saluki": "saluki",
  "thai-ridgeback": "ridgeback/rhodesian"
};

// 缓存版本：升级后自动清空旧缓存，避免浏览器缓存的重复图片
var IMAGE_CACHE_VERSION = 'v3';
(function() {
  var prevVersion = localStorage.getItem('dog_img_cache_version');
  if (prevVersion !== IMAGE_CACHE_VERSION) {
    // 清除所有旧图片缓存
    var keys = Object.keys(localStorage);
    for (var i = 0; i < keys.length; i++) {
      if (keys[i].startsWith('dog_img_')) localStorage.removeItem(keys[i]);
    }
    localStorage.setItem('dog_img_cache_version', IMAGE_CACHE_VERSION);
  }
})();

// 缓存：key 用品种ID，确保不同品种各自独立存储
var imageCache = {};

function fetchBreedImage(breedId) {
  var breedPath = breedImageMap[breedId];
  if (!breedPath) return Promise.resolve(null);

  // 1. 内存缓存
  if (imageCache[breedId]) return Promise.resolve(imageCache[breedId]);

  // 2. localStorage 缓存
  var cached = localStorage.getItem('dog_img_' + breedId);
  if (cached) {
    imageCache[breedId] = cached;
    return Promise.resolve(cached);
  }

  // 3. 预取静态图片（首次访问秒出）
  if (typeof prefetchedImages !== 'undefined' && prefetchedImages[breedPath]) {
    var prefetchedUrl = prefetchedImages[breedPath];
    imageCache[breedId] = prefetchedUrl;
    localStorage.setItem('dog_img_' + breedId, prefetchedUrl);
    return Promise.resolve(prefetchedUrl);
  }

  // 4. API 兜底
  return fetch('https://dog.ceo/api/breed/' + breedPath + '/images/random?t=' + Date.now() + '_' + Math.random().toString(36).slice(2), { cache: 'no-store' })
    .then(resp => resp.json())
    .then(data => {
      if (data.status === 'success' && data.message) {
        imageCache[breedId] = data.message;
        localStorage.setItem(`dog_img_${breedId}`, data.message);
        return data.message;
      }
      return null;
    })
    .catch(() => null);
}

function getCachedImage(breedId) {
  if (imageCache[breedId]) return imageCache[breedId];
  var cached = localStorage.getItem('dog_img_' + breedId);
  if (cached) return cached;
  // 检查预取图片
  var breedPath = breedImageMap[breedId];
  if (breedPath && typeof prefetchedImages !== 'undefined' && prefetchedImages[breedPath]) {
    return prefetchedImages[breedPath];
  }
  return null;
}

function preloadImages(breedIds) {
  // 分批预加载，每批8个并发，避免浏览器连接数限制
  var i = 0;
  function loadBatch() {
    var batch = breedIds.slice(i, i + 8);
    if (batch.length === 0) return;
    batch.forEach(function(id) { fetchBreedImage(id); });
    i += 8;
    setTimeout(loadBatch, 100);
  }
  loadBatch();
}