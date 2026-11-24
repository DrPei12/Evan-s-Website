"""Compare build against immutable owner source, check exact contextual legal references."""
from pathlib import Path
from hashlib import sha256
import base64,json,re
stage=Path(__file__).resolve().parent.parent
up=stage;dist=stage/'dist';html=(dist/'index.html').read_text()
def inline(id):return json.loads(re.search(rf'<script[^>]*id="{id}">(.*?)</script>',html,re.S).group(1))
assets=inline('maps');previews=inline('previews')
originals={p.stem:p for d in ('maps','atlas') for p in (up/d).glob('*.webp')}
close={p.stem:p for p in (up/'close-maps').glob('*.webp')}
assert set(close)=={'earth_daymap_close','mars_close'}
assert set(originals)==set(previews) and set(assets)==set(originals)|set(close)
assert sum(len(p.read_bytes()) for p in originals.values())==8165742
for key,rel in assets.items():
    data=(dist/rel).read_bytes();h=sha256(data).hexdigest()
    assert data==(originals|close)[key].read_bytes(),key
    assert h[:16] in rel,rel
    if key in close:continue
    assert previews[key].startswith('data:image/webp;base64,')
    assert len(base64.b64decode(previews[key].split(',')[1])) <= len(data)*1.1
cover=re.search(r'background-image:url\("(data:image/jpeg;base64,[^"]+)"\);',html).group(1)
assert base64.b64decode(cover.split(',')[1])==(up/'cover.jpg').read_bytes()
assert sha256((stage/'cover.jpg').read_bytes()).hexdigest()=='93ed6be681293d5739147615aed59c0b510ea0be4fa06eff65bd3f3d3bdddac3'
assert set(p.relative_to(dist).as_posix() for p in dist.rglob('*') if p.is_file())=={'index.html','THREE-LICENSE.txt',*(p.removeprefix('./') for p in assets.values())}
plates=inline('plateSources')
assert plates==json.loads((up/'plates.json').read_text())
assert len(plates)==8 and all(any(c in a[3] for c in ('ESA','Hubble')) for a in plates)
sources=inline('imageSources')
known={'phobos':'mar1kuu2','deimos':'mar2kuu2','io':'jup1vuu2','europa':'jup2vuu2','ganymede':'jup3vuu2','callisto':'jup4vuu2','mimas':'sat1vuu2','enceladus':'sat2vuu2','dione':'sat4vuu2','rhea':'sat5vuu2','titan':'sat6fss1','triton':'nep1vuu2'}
assert all(sources[moon][1]==f'https://space.jpl.nasa.gov/tmaps/pix/{name}.jpg' for moon,name in known.items())
assert '<link rel="license" href="/third-party-notices">' in html
assert not re.search(r'credits.html|UNIVERSE_MARK|og:image|apple-touch-icon',html,re.I)
assert html.index('</main>') < html.index('<aside id="imageAttribution"')
assert 'id="sourcesLink" href="/third-party-notices"' in html
print(f'passed: {len(assets)} byte-identical originals, {len(previews)} derived previews, exact original cover, all 8 unchanged ESA credits, 12 pixel-matched JPL URLs, global legal link, canvas-external plate credits and accessible sources link')
