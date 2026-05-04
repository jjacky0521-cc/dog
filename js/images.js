// 图片服务 — 映射 Dog CEO API 并提供品种图片加载
// 缓存 key 按品种 ID 存储，确保不同品种即使映射同一类别也显示不同照片
const breedImageMap = {
  // 牧羊犬
  "border-collie": "collie/border",
  "australian-shepherd": "australian/shepherd",
  "german-shepherd": "germanshepherd",
  "pembroke-welsh-corgi": "corgi",
  "cardigan-welsh-corgi": "corgi",
  "shetland-sheepdog": "shetland/sheepdog",
  "rough-collie": "collie",
  "belgian-malinois": "malinois",
  "old-english-sheepdog": "sheepdog/english",
  "australian-cattle-dog": "cattledog/australian",
  "bearded-collie": "collie/bearded",
  "belgian-shepherd": "groenendael",
  "pumi": "sheepdog",
  "puli": "sheepdog",
  "mudi": "sheepdog",
  "catahoula-leopard-dog": "cattledog",
  "canaan-dog": "cattledog",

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
  "cane-corso": "mastiff/italian",
  "giant-schnauzer": "schnauzer/giant",
  "portuguese-water-dog": "waterdog/portuguese",
  "greater-swiss-mountain-dog": "mountain/swiss",
  "leonberger": "leonberg",
  "anatolian-shepherd": "ovcharka",
  "komondor": "komondor",
  "kuvasz": "kuvasz",
  "dogue-de-bordeaux": "mastiff/bordeaux",
  "neapolitan-mastiff": "mastiff/neapolitan",
  "dogo-argentino": "doberman",
  "presa-canario": "mastiff",
  "bullmastiff": "mastiff/bull",
  "english-mastiff": "mastiff/english",
  "fila-brasileiro": "mastiff",
  "akita": "akita",
  "tibetan-mastiff": "mastiff/tibetan",
  "chinese-chongqing-dog": "chow",

  // 玩具犬
  "chihuahua": "chihuahua",
  "pomeranian": "pomeranian",
  "pug": "pug",
  "shih-tzu": "shihtzu",
  "maltese": "maltese",
  "yorkshire-terrier": "terrier/yorkshire",
  "cavalier-king-charles-spaniel": "spaniel/cavalier",
  "bichon-frise": "frise/bichon",
  "papillon": "papillon",
  "pekingese": "pekinese",
  "miniature-pinscher": "pinscher/miniature",
  "havanese": "havanese",
  "japanese-chin": "pekinese",
  "lowchen": "frise",
  "brussels-griffon": "affenpinscher",
  "affenpinscher": "affenpinscher",
  "tibetan-spaniel": "spaniel",
  "chinese-crested": "mexicanhairless",

  // 猎犬
  "beagle": "beagle",
  "basset-hound": "hound/basset",
  "dachshund": "dachshund",
  "bloodhound": "hound/blood",
  "rhodesian-ridgeback": "ridgeback/rhodesian",
  "basset-fauve-de-bretagne": "hound/basset",
  "norwegian-elkhound": "elkhound/norwegian",
  "american-foxhound": "hound/english",
  "korean-jindo": "shiba",

  // 运动犬
  "golden-retriever": "retriever/golden",
  "labrador-retriever": "labrador",
  "cocker-spaniel": "spaniel/cocker",
  "english-springer-spaniel": "spaniel/springer",
  "vizsla": "vizsla",
  "weimaraner": "weimaraner",
  "pointer": "pointer/german",
  "brittany": "spaniel/brittany",
  "irish-setter": "setter/irish",
  "gordon-setter": "setter/gordon",
  "chesapeake-bay-retriever": "retriever/chesapeake",
  "flat-coated-retriever": "retriever/flatcoated",
  "curly-coated-retriever": "retriever/curly",
  "nova-scotia-duck-tolling-retriever": "retriever/nova",
  "american-water-spaniel": "spaniel/irish",
  "clumber-spaniel": "clumber",
  "boykin-spaniel": "spaniel/cocker",
  "field-spaniel": "spaniel/cocker",
  "english-cocker-spaniel": "spaniel/cocker",
  "wirehaired-pointing-griffon": "pointer/german",
  "german-shorthaired-pointer": "pointer/german",
  "german-wirehaired-pointer": "pointer/german",
  "barbet": "waterdog/portuguese",
  "lagotto-romagnolo": "waterdog/portuguese",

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
  "skye-terrier": "terrier/skye",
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
  "greyhound": "greyhound",
  "whippet": "whippet",
  "afghan-hound": "hound/afghan",
  "italian-greyhound": "greyhound/italian",
  "basenji": "basenji",
  "borzoi": "borzoi",
  "irish-wolfhound": "wolfhound/irish",
  "scottish-deerhound": "deerhound/scottish",
  "pharaoh-hound": "hound/afghan",
  "saluki": "saluki",
  "thai-ridgeback": "ridgeback/rhodesian"
};

// 缓存：key 用品种ID，确保不同品种各自独立存储
const imageCache = {};

function fetchBreedImage(breedId) {
  const breedPath = breedImageMap[breedId];
  if (!breedPath) return Promise.resolve(null);

  // 缓存按 breedId 存储，不再按 breedPath
  if (imageCache[breedId]) return Promise.resolve(imageCache[breedId]);

  const cached = localStorage.getItem(`dog_img_${breedId}`);
  if (cached) {
    imageCache[breedId] = cached;
    return Promise.resolve(cached);
  }

  return fetch(`https://dog.ceo/api/breed/${breedPath}/images/random`)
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
  return imageCache[breedId] || localStorage.getItem(`dog_img_${breedId}`) || null;
}

function preloadImages(breedIds) {
  breedIds.forEach(id => fetchBreedImage(id));
}