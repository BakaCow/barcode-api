"""Generate or check the offline release hashes embedded in the service worker."""
import argparse
import hashlib
import json
from pathlib import Path
import re

WEB = Path(__file__).resolve().parents[1] / 'web'
BEGIN = '// BEGIN GENERATED OFFLINE MANIFEST'
END = '// END GENERATED OFFLINE MANIFEST'


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true', help='Fail if web/sw.js needs regeneration')
    args = parser.parse_args()
    target = WEB / 'sw.js'
    source = target.read_text(encoding='utf-8')
    paths = json.loads(re.search(r'^const CORE_PATHS = (\[.*?^\]);', source, re.M | re.S)[1])
    if len(paths) != len(set(paths)):
        raise ValueError('Duplicate offline asset path')

    hashes = {}
    for url in paths:
        path = WEB / (url + 'index.html' if url.endswith('/') else url)
        hashes[url] = hashlib.sha256(path.read_bytes()).hexdigest()
    manifest = json.dumps(hashes, sort_keys=True, indent=2)
    revision = hashlib.sha256(manifest.encode('utf-8')).hexdigest()
    before, old = source.split(BEGIN)
    _, after = old.split(END)
    generated = (f'{before}{BEGIN}\nconst MANIFEST_REVISION = "{revision}";\n'
                 f'const CORE_HASHES = {manifest};\n{END}{after}')
    if source == generated:
        print('Offline release manifest is current.')
    elif args.check:
        raise SystemExit('Offline release manifest is stale. Run python tools/update-offline-manifest.py.')
    else:
        target.write_text(generated, encoding='utf-8', newline='\n')
        print(f'Updated {len(paths)} offline release hashes.')


if __name__ == '__main__':
    main()
