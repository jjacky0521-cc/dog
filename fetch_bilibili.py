#!/usr/bin/env python3
"""抓取B站犬种视频描述，生成 bilibili_data.js 供小狗网站使用"""
import urllib.request, urllib.parse, json, time, os, re, random

OUTPUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'js', 'bilibili_data.js')
HEADERS = {
    'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    'Referer': 'https://www.bilibili.com',
}

def fetch_json(url, retries=2):
    for attempt in range(retries):
        try:
            req = urllib.request.Request(url, headers=HEADERS)
            resp = urllib.request.urlopen(req, timeout=15)
            return json.loads(resp.read().decode('utf-8'))
        except Exception as e:
            if attempt == retries - 1:
                raise
            time.sleep(1 + random.random() * 2)

def fetch_breed_videos(keyword, max_results=8):
    encoded = urllib.parse.quote(keyword)
    url = f'https://api.bilibili.com/x/web-interface/search/type?search_type=video&keyword={encoded}&page=1'
    data = fetch_json(url)
    if data['code'] != 0:
        return []
    videos = data['data']['result'][:max_results]
    results = []
    for v in videos:
        desc = re.sub(r'<[^>]+>', '', v.get('description', '')).strip()
        if not desc or desc == '-':
            continue
        results.append({
            'bvid': v['bvid'],
            'title': re.sub(r'<[^>]+>', '', v['title']),
            'author': v['author'],
            'pic': ('https:' + v['pic']) if v['pic'].startswith('//') else v['pic'],
            'play': v['play'],
            'desc': desc[:400],
        })
    return results

def fetch_video_desc(bvid):
    url = f'https://api.bilibili.com/x/web-interface/view?bvid={bvid}'
    try:
        data = fetch_json(url)
        if data['code'] == 0:
            return data['data'].get('desc', '')
    except:
        pass
    return ''

# 读取品种数据
data_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'js', 'data.js')
with open(data_path, 'r', encoding='utf-8') as f:
    content = f.read()

breeds = []
for m in re.finditer(r'\{id:"([^"]+)",name:"([^"]+)"', content):
    breeds.append((m.group(1), m.group(2)))

# 读取已有数据
all_data = {}
if os.path.exists(OUTPUT):
    with open(OUTPUT, 'r', encoding='utf-8') as f:
        for line in f:
            m = re.match(r'\s*"([^"]+)":\s*(\[.*\])[,]?', line)
            if m:
                all_data[m.group(1)] = json.loads(m.group(2))

done_ids = {bid for bid, reviews in all_data.items() if reviews}
todo = [(bid, name) for bid, name in breeds if bid not in done_ids]

print(f'总品种: {len(breeds)}, 已有数据: {len(done_ids)}, 待抓取: {len(todo)}\n')

if not todo:
    print('全部完成！')
else:
    success = 0
    for idx, (bid, name) in enumerate(todo):
        keyword = name if name.endswith('犬') else name + '犬'
        print(f'[{idx+1}/{len(todo)}] {name}...', end=' ', flush=True)

        try:
            videos = fetch_breed_videos(keyword, max_results=6)
            if videos:
                videos.sort(key=lambda x: x['play'], reverse=True)
                for v in videos[:3]:
                    full_desc = fetch_video_desc(v['bvid'])
                    if full_desc and len(full_desc) > len(v['desc']):
                        v['desc'] = full_desc[:400]

                all_data[bid] = [{
                    'title': v['title'], 'author': v['author'],
                    'pic': ('https:' + v['pic']) if v['pic'].startswith('//') else v['pic'], 'play': v['play'], 'desc': v['desc'], 'bvid': v['bvid'],
                } for v in videos if v.get('desc') and len(v['desc']) > 20]
            else:
                all_data[bid] = []

            if all_data[bid]:
                print(f'✅ {len(all_data[bid])}条')
                success += 1
            else:
                print('❌ 无评价')
                all_data[bid] = []
        except Exception as e:
            print(f'⚠️ 失败: {e}')
            all_data[bid] = []

        delay = 0.3 + random.random() * 0.6
        if idx % 15 == 14:
            delay = 2 + random.random() * 2
        time.sleep(delay)

    print(f'\n本轮新增: {success}/{len(todo)}')

# 输出
with open(OUTPUT, 'w', encoding='utf-8') as f:
    f.write('// B站UP主评价数据 — 自动生成\nconst bilibiliReviews = {\n')
    for bid, reviews in sorted(all_data.items()):
        f.write(f'  "{bid}": {json.dumps(reviews, ensure_ascii=False, indent=None)},\n')
    f.write('};\n')

total = sum(1 for r in all_data.values() if r)
print(f'总成功: {total}/{len(breeds)} 个品种')
print(f'文件: {OUTPUT} ({os.path.getsize(OUTPUT)/1024:.1f}KB)')
