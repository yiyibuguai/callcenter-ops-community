"""Check that exactly the reviewed community files are in the downloadable ZIP."""
from hashlib import sha256
from pathlib import Path
import re
import zipfile

root = Path(__file__).resolve().parents[1]
docs = root / 'docs'
downloads = docs / 'downloads'
source = root / 'trial'
version = (root / 'VERSION').read_text().strip()
files = {'tokens.css', 'settings.js', 'trial.css', 'trial.js', 'index.html'}
package = downloads / 'callcenter-ops-trial.zip'
digest = sha256(package.read_bytes()).hexdigest()


def require(ok, message):
    if not ok:
        raise SystemExit(message)


require(re.fullmatch(r'\d+\.\d+\.\d+(?:-rc\.\d+)?', version), 'Invalid VERSION')
for file in (root / 'README.md', docs / 'index.html', root / 'CHANGELOG.md'):
    value = re.search(r'v(\d+\.\d+\.\d+(?:-rc\.\d+)?)', file.read_text())
    require(value and value[1] == version, f'Version mismatch in {file.name}')

require(package.with_suffix('.zip.sha256').read_text().split() == [digest, package.name],
        'Incorrect ZIP checksum or filename')
for file in (root / 'README.md', docs / 'index.html'):
    require(digest in file.read_text(), f'Checksum mismatch in {file.name}')

require({p.name for p in source.iterdir()} == files, 'Unexpected trial file set')
with zipfile.ZipFile(package) as bundle:
    require(len(bundle.namelist()) == len(files) and set(bundle.namelist()) == files,
            'Unexpected ZIP entries')
    for name in files:
        require(bundle.read(name) == (source / name).read_bytes(), f'Source differs from ZIP for {name}')
settings = (source / 'settings.js').read_text()
require('const hasProjectWorkspace = false;' in settings and 'const serviceosProductUrl = "";' in settings,
        'Community trial must be standalone and unlinked')
assets = {'headset.webp', 'sample.png', 'mark.svg', 'wave.svg'}
samples = {'inbound': '语音呼入', 'outbound': '语音呼出', 'online': '线上服务'}
allowed = {'.nojekyll', 'index.html', 'site.js', 'site.css', 'tokens.css'}
# Both standalone and Pages must use the same unmodified Fluent 2 generated sheet.
for base in (source, docs):
    require(sha256((base/'tokens.css').read_bytes()).hexdigest() ==
            '9798e86451441dd14914a4abaf6401068e8e6f683998ecac7cbb42e42d569311', 'Unexpected token stylesheet')
    require('href="tokens.css"' in (base/'index.html').read_text(), 'Missing token stylesheet link')
allowed.update('assets/' + name for name in assets)
allowed.update('downloads/' + name for name in [package.name, package.name + '.sha256'])
for channel, label in samples.items():
    sample = downloads / (channel + '.txt')
    data = sample.read_text(encoding='utf-8-sig')
    require(label in data and '合成示例结果' in data, f'Unverified sample {channel}')
    allowed.add('downloads/' + sample.name)
require(not any(p.is_symlink() for base in (source, docs) for p in base.rglob('*')), 'No linked files allowed')
require({p.relative_to(docs).as_posix() for p in docs.rglob('*') if p.is_file()} == allowed,
        'Check Pages file list. Only approved static assets are allowed')
for page in (docs / 'index.html', source / 'index.html'):
    html = page.read_text()
    require("connect-src 'none'" in html and "form-action 'none'" in html, f'Check privacy policy in {page}')
print(f'PASS v{version} · {len(files)} matching trial files · {len(allowed)} Pages files · {digest}')
