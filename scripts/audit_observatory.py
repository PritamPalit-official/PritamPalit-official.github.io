"""
Static Integrity, Security Hygiene & Precache Verification for Observatory 1.0 (v17).
Checks JSON manifests, HTML duplicate IDs, sw.js disk asset reconciliation,
external anchor security, and forbidden eval/Function patterns across JS modules.
"""
import json
import re
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def main() -> int:
    errors = []

    # 1. JSON manifests
    for rel in ['manifest.json', 'data/repos_catalog.json', 'data/contributions_3d.json']:
        p = ROOT / rel
        if not p.exists():
            errors.append(f'Missing JSON file: {rel}')
        else:
            try:
                json.loads(p.read_text(encoding='utf-8'))
            except Exception as exc:
                errors.append(f'Invalid JSON in {rel}: {exc}')

    # 2. Required root markers & assets
    for req in ['.nojekyll', '404.html', 'assets/favicon.svg', 'assets/Pritam_Palit_Resume.pdf']:
        if not (ROOT / req).exists():
            errors.append(f'Missing required asset: {req}')

    # 3. Duplicate ID check & tab uniqueness in index.html
    html = (ROOT / 'index.html').read_text(encoding='utf-8')
    ids = re.findall(r'\bid="([^"]+)"', html)
    dups = [k for k, v in Counter(ids).items() if v > 1]
    if dups:
        errors.append(f'Duplicate HTML IDs: {dups}')

    wr_tabs = re.findall(r'data-wr="([^"]+)"', html)
    if len(wr_tabs) != 124 or len(set(wr_tabs)) != 124:
        errors.append(f'Expected 124 unique War-Room tabs, found {len(wr_tabs)} ({len(set(wr_tabs))} unique)')

    # 4. External target="_blank" links missing rel noopener/noreferrer
    for m in re.finditer(r'<a\b[^>]*target="_blank"[^>]*>', html):
        tag = m.group(0)
        if 'noopener' not in tag and 'noreferrer' not in tag:
            errors.append(f'Insecure target=_blank anchor missing rel guard: {tag[:80]}')

    # 5. Verify sw.js CORE_ASSETS resolve on disk
    sw_text = (ROOT / 'sw.js').read_text(encoding='utf-8')
    block = re.search(r'CORE_ASSETS\s*=\s*\[(.*?)\]', sw_text, re.S)
    if not block:
        errors.append('Could not locate CORE_ASSETS in sw.js')
    else:
        for asset in re.findall(r"'([^']+)'", block.group(1)):
            clean = asset.split('?')[0].lstrip('./')
            if clean == '':
                clean = 'index.html'
            if not (ROOT / clean).exists():
                errors.append(f'sw.js precache asset missing on disk: {asset}')

    # 6. Check JS modules for forbidden eval/new Function patterns
    for pattern in ['ascension_*.js', 'empyrean_*.js', 'tier10_*.js', 'tier12_*.js', 'supremacy_*.js', 'tier14_*.js', 'zenith_*.js', 'tier16_*.js', 'transcendence_*.js', 'tier18_*.js', 'omniscience_*.js', 'tier20_*.js', 'absolute_*.js', 'tier30_*.js', 'infinity_*.js']:
        for js_file in sorted((ROOT / 'js').glob(pattern)):
            src = js_file.read_text(encoding='utf-8')
            if re.search(r'\beval\s*\(|new\s+Function\s*\(', src):
                errors.append(f'Forbidden eval/Function found in {js_file.name}')

    # 7. Verify 150 Tier 9-10 Realms (101..250) contiguous in tier10_registry.js
    reg_src = (ROOT / 'js' / 'tier10_registry.js').read_text(encoding='utf-8')
    r_ids = [int(m) for m in re.findall(r'^\s*\[(\d+),\s*\'', reg_src, re.M)]
    if r_ids != list(range(101, 251)):
        errors.append(f'tier10_registry.js realm IDs mismatch: count={len(r_ids)}')

    # 8. Verify 200 Tier-12 Realms (251..450) contiguous in tier12_registry.js
    reg12_src = (ROOT / 'js' / 'tier12_registry.js').read_text(encoding='utf-8')
    r12_ids = [int(m) for m in re.findall(r'^\s*\[(\d+),', reg12_src, re.M)]
    if r12_ids != list(range(251, 451)):
        errors.append(f'tier12_registry.js realm IDs mismatch: count={len(r12_ids)}')

    # 9. Verify 150 Tier-14 Realms (451..600) contiguous in tier14_registry.js
    reg14_src = (ROOT / 'js' / 'tier14_registry.js').read_text(encoding='utf-8')
    r14_ids = [int(m) for m in re.findall(r'^\s*\[(\d+),', reg14_src, re.M)]
    if r14_ids != list(range(451, 601)):
        errors.append(f'tier14_registry.js realm IDs mismatch: count={len(r14_ids)}')

    # 10. Verify 400 Tier-16 Realms (601..1000) contiguous in data/observatory_100k_realms.json
    shard_path = ROOT / 'data' / 'observatory_100k_realms.json'
    if not shard_path.exists():
        errors.append('Missing data/observatory_100k_realms.json')
    else:
        shard_ids = [int(r['id']) for r in json.loads(shard_path.read_text(encoding='utf-8'))]
        if shard_ids != list(range(601, 1001)):
            errors.append(f'observatory_100k_realms.json IDs mismatch: count={len(shard_ids)}')

    # 11. Verify 500 Tier-18 Realms (1001..1500) contiguous in data/observatory_150k_realms.json
    shard18_path = ROOT / 'data' / 'observatory_150k_realms.json'
    if not shard18_path.exists():
        errors.append('Missing data/observatory_150k_realms.json')
    else:
        shard18_ids = [int(r['id']) for r in json.loads(shard18_path.read_text(encoding='utf-8'))]
        if shard18_ids != list(range(1001, 1501)):
            errors.append(f'observatory_150k_realms.json IDs mismatch: count={len(shard18_ids)}')

    # 12. Verify 500 Tier-20 Realms (1501..2000) contiguous in data/observatory_200k_realms.json
    shard20_path = ROOT / 'data' / 'observatory_200k_realms.json'
    if not shard20_path.exists():
        errors.append('Missing data/observatory_200k_realms.json')
    else:
        shard20_ids = [int(r['id']) for r in json.loads(shard20_path.read_text(encoding='utf-8'))]
        if shard20_ids != list(range(1501, 2001)):
            errors.append(f'observatory_200k_realms.json IDs mismatch: count={len(shard20_ids)}')

    # 13. Verify 3,000 Tier-30 Infinity Realms (2001..5000) across 300k/400k/500k JSON shards
    for fname, lo, hi in [
        ('observatory_300k_realms.json', 2001, 3001),
        ('observatory_400k_realms.json', 3001, 4001),
        ('observatory_500k_realms.json', 4001, 5001),
    ]:
        sp = ROOT / 'data' / fname
        if not sp.exists():
            errors.append(f'Missing data/{fname}')
        else:
            s_ids = [int(r['id']) for r in json.loads(sp.read_text(encoding='utf-8'))]
            if s_ids != list(range(lo, hi)):
                errors.append(f'{fname} IDs mismatch: count={len(s_ids)} (expected {lo}..{hi - 1})')

    print(f'HTML_IDS={len(ids)} DUPS={len(dups)} WR_TABS={len(wr_tabs)} ERRORS={len(errors)}')
    if errors:
        for err in errors:
            print('ERR:', err)
        return 1
    print('ALL STATIC INTEGRITY & PRECACHE CHECKS PASSED')
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
