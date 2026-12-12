#!/usr/bin/env python3
"""Build a Korean overlay from matching English/Korean game TextMap hashes.

Only existing calculator keys are emitted.  Exact strings, game attribute
labels, and unambiguous numeric substitutions are accepted automatically.
Unmatched calculator prose is reported for a separately labelled translation;
it is never passed off as a quotation from the game.
"""

from __future__ import annotations

import argparse
from collections import Counter, defaultdict
import csv
from decimal import Decimal, InvalidOperation
import hashlib
import html
import json
from pathlib import Path
import re
import sys
import unicodedata


ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'bin' / 'import'))
from source_config import load_text_map, resolve_data_source  # noqa: E402

PH = re.compile(r'%\{[^{}]+\}')
SIGNED_PH = re.compile(r'[+-]?%\{[^{}]+\}')
NUM = re.compile(r'(?<![\w#])[-+]?\d+(?:,\d{3})*(?:\.\d+)?%?')
CALC_TAG = re.compile(r'(name|skill|value|pyro|hydro|cryo|electro|geo|anemo|dendro)\{([^{}]*)\}')
SKILL_REF = re.compile(r'skill\{(skill|burst|attack|other|n\d+):([^{}]*)\}')
GAME_CATEGORIES = {
    'char_name', 'weapon_name', 'artifact_set', 'set_bonus', 'set_descr',
    'talent_name', 'talent_descr', 'food_name', 'enemy_name', 'elements',
}
COLORS = {
    '99FFFFFF': 'cryo', 'FFE699FF': 'geo', 'FF9999FF': 'pyro',
    '80C0FFFF': 'hydro', 'FFACFFFF': 'electro', '80FFD7FF': 'anemo',
    '99FF88FF': 'dendro', 'FFD780FF': 'name',
}


def calculator_rows(root: Path):
    """Use the same deterministic last-definition-wins order as the compiler."""
    rows = {}
    for path in sorted((root / 'data' / 'strings').rglob('*.csv')):
        with path.open(encoding='utf-8', newline='') as handle:
            reader = csv.DictReader(handle, delimiter=';', escapechar='~')
            for row in reader:
                row['_origin'] = str(path.relative_to(root))
                row['_line'] = reader.line_num
                rows[(row['category'], row['name'])] = row
    return rows


def convert_id(text: str, remove_semicolon=False):
    text = unicodedata.normalize('NFKD', text).encode('ascii', 'ignore').decode()
    if remove_semicolon:
        text = re.sub(r'^.*:\s*', '', text)
    return re.sub(r'[^a-z0-9]+', '_', text.replace("'", '').lower()).strip('_')


def source_text(text: str, proud_by_id=None):
    text = (text or '').replace('{NON_BREAK_SPACE}', ' ').replace('<<color=', '<color=')
    text = re.sub(r'\{M#([^{}]*)\}', r'\1', text)
    text = re.sub(r'\{F#[^{}]*\}', '', text)
    text = re.sub(r'\{LAYOUT_PC#([^{}]*)\}', r'\1', text)
    text = re.sub(r'\{LAYOUT_\w+#[^{}]*\}', '', text)
    if proud_by_id is not None:
        def param(match):
            proud = proud_by_id.get(int(match[1]))
            if not proud:
                raise ValueError(f'Missing source ProudSkill {match[1]}')
            value = proud['paramList'][int(match[2]) - 1] * int(match[3])
            if match[4] == 'I':
                return str(round(value))
            if match[4] not in (None, ''):
                raise ValueError(f'Unsupported source PARAM format {match[4]}')
            return f'{value:.4f}'.rstrip('0').rstrip('.')
        text = re.sub(r'\{PARAM#P(\d+)\|(\d+)S(\d+)(?::(\w+))?\}', param, text)
    return text.lstrip('#')


def plain(text: str):
    text = source_text(text)
    text = re.sub(r'\{LINK#[^{}]+\}', '', text).replace('{/LINK}', '')
    previous = None
    while previous != text:
        previous = text
        def unwrap(match):
            value = match[2]
            if match[1] == 'skill' and ':' in value:
                prefix, suffix = value.split(':', 1)
                if prefix in ('skill', 'burst', 'attack') or re.fullmatch(r'n\d+', prefix):
                    return suffix
            return value
        text = CALC_TAG.sub(unwrap, text)
    text = re.sub(r'</?(?:p|br|h\d)[^>]*>', ' ', text)
    text = re.sub(r'<[^>]+>', '', text)
    text = html.unescape(text).replace('\\n', ' ').replace('\n', ' ')
    text = text.replace('\u00a0', ' ')
    text = text.translate(str.maketrans({'’': "'", '‘': "'", '“': '"', '”': '"', '—': '-', '–': '-'}))
    text = re.sub(r'\s+', ' ', text).strip()
    text = re.sub(r'\s*([·])\s*', r'\1', text)
    return text


def normalized(text: str):
    return plain(text).casefold()


def render_source(text: str, proud_by_id):
    text = source_text(text, proud_by_id)
    text = re.sub(r'\{LINK#N(\d+)\}(.*?)\{/LINK\}', r'skill{n\1:\2}', text, flags=re.S)
    text = re.sub(r'\{LINK#[^{}]+\}(.*?)\{/LINK\}', r'\1', text, flags=re.S)
    def color(match):
        key = match[1].upper()
        if len(key) == 6:
            key += 'FF'
        return COLORS.get(key, 'name') + '{' + match[2] + '}'
    text = re.sub(r'<color=#([0-9a-fA-F]+)>(.*?)</color>', color, text, flags=re.S)
    text = re.sub(r"<color style='color:#([0-9a-fA-F]+);'>(.*?)</color>", color, text, flags=re.S)
    text = re.sub(r'<(?!/?(?:i|b|br|p)(?:\s|>|/))[^>]+>', '', text)
    text = text.replace('\\n', '<br>').replace('\n', '<br>')
    # The source can color the whole glossary link, or vice versa.
    text = re.sub(r'(skill\{n\d+:)(?:name|skill|pyro|hydro|cryo|electro|geo|anemo|dendro)\{([^{}]+)\}\}', r'\1\2}', text)
    text = re.sub(r'(?:name|skill)\{(skill\{n\d+:[^{}]+\})\}', r'\1', text)
    if re.search(r'\{(?:PARAM|LINK|LAYOUT|M#|F#|PLURAL|GENDER)', text):
        raise ValueError('Unresolved game layout/parameter token')
    return text.strip()


def number_key(text: str):
    percent = text.endswith('%')
    try:
        return (str(Decimal(text.rstrip('%').replace(',', '')).normalize()), percent)
    except InvalidOperation:
        return None


def description_pattern(text: str):
    chunks = []
    tokens = []
    pos = 0
    for match in PH.finditer(text):
        chunks.append(re.escape(text[pos:match.start()]))
        chunks.append(r'([-+]?\d+(?:,\d{3})*(?:\.\d+)?%?)')
        tokens.append(match[0])
        pos = match.end()
    chunks.append(re.escape(text[pos:]))
    return re.compile(''.join(chunks), re.I), tokens


def parameterized_translation(calculator: str, english: str, korean: str, proud_by_id):
    """Replace only numbers with an unambiguous same-value bilingual match.

    English and Korean often place numbers in a different order.  Positional
    replacement would silently exchange durations, stacks, and multipliers.
    This routine refuses repeated-value ambiguity instead.
    """
    calc = plain(calculator)
    en = plain(source_text(english, proud_by_id))
    pattern, tokens = description_pattern(calc)
    match = pattern.fullmatch(en)
    if not match:
        return None
    bindings = defaultdict(list)
    for token, number in zip(tokens, match.groups()):
        bindings[number_key(number)].append(token)
    en_counts = Counter(number_key(m[0]) for m in NUM.finditer(en))
    rendered = render_source(korean, proud_by_id)
    ko_counts = Counter(number_key(m[0]) for m in NUM.finditer(rendered))
    for key, occurrences in bindings.items():
        if len(set(occurrences)) != 1:
            return None
        if en_counts[key] != len(occurrences) or ko_counts[key] != len(occurrences):
            return None
    def replace(match):
        values = bindings.get(number_key(match[0]))
        return values[0] if values else match[0]
    result = NUM.sub(replace, rendered)
    if Counter(PH.findall(result)) != Counter(PH.findall(calculator)):
        raise ValueError('Numeric substitution changed calculator placeholders')
    return result


def source_sentences(text: str, proud_by_id):
    text = source_text(text, proud_by_id).replace('\\n', '\n')
    # Keep the original words and punctuation.  Decimal points are not sentence
    # boundaries.  Counts and numeric signatures are checked in both languages.
    return [part.strip() for part in re.split(r'(?<=[.!?])\s+(?=[^0-9])|\n+', text) if plain(part).strip()]


def aligned_fragment_translation(calculator: str, english: str, korean: str, proud_by_id):
    en_parts = source_sentences(english, proud_by_id)
    ko_parts = source_sentences(korean, proud_by_id)
    if len(en_parts) != len(ko_parts) or len(en_parts) < 2:
        return None
    for en_part, ko_part in zip(en_parts, ko_parts):
        en_numbers = Counter(number_key(m[0]) for m in NUM.finditer(plain(en_part)))
        ko_numbers = Counter(number_key(m[0]) for m in NUM.finditer(plain(ko_part)))
        if en_numbers != ko_numbers:
            return None
    candidates = set()
    target = plain(calculator)
    for first in range(len(en_parts)):
        for last in range(first + 1, len(en_parts) + 1):
            source_en = ' '.join(en_parts[first:last])
            if len(plain(source_en)) > len(target) + 150:
                break
            source_ko = ' '.join(ko_parts[first:last])
            if PH.search(calculator):
                translated = parameterized_translation(calculator, source_en, source_ko, proud_by_id)
            else:
                translated = render_source(source_ko, proud_by_id) if normalized(source_en) == normalized(calculator) else None
            if translated:
                candidates.add(translated)
    return next(iter(candidates)) if len(candidates) == 1 else None


def load_tables(source):
    tables = {}
    for path in sorted(source.excel_dir.glob('*.json')):
        tables[path.stem] = json.loads(path.read_text(encoding='utf-8'))
    return tables


def verified_manifest(source_root: Path):
    """Validate the pinned source files before recording their provenance."""
    manifest_path = source_root / 'manifest.json'
    if not manifest_path.exists():
        raise ValueError('A source manifest.json with pinned Git blob hashes is required')
    manifest = json.loads(manifest_path.read_text(encoding='utf-8'))
    recorded = set()
    for item in manifest.get('files', []):
        path = (source_root / item['path']).resolve()
        if not path.is_relative_to(source_root.resolve()):
            raise ValueError(f'Source path escapes data root: {item["path"]}')
        data = path.read_bytes()
        blob = hashlib.sha1(b'blob ' + str(len(data)).encode() + b'\0' + data).hexdigest()
        if len(data) != item['bytes'] or blob != item['gitBlob']:
            raise ValueError(f'Source content does not match pinned manifest: {item["path"]}')
        recorded.add(path)
    consumed = set((source_root / 'ExcelBinOutput').glob('*.json'))
    for pattern in ('TextMapEN*.json', 'TextMapKR*.json', 'TextMap_MediumEN*.json', 'TextMap_MediumKR*.json'):
        consumed.update((source_root / 'TextMap').glob(pattern))
    missing = [str(path.relative_to(source_root)) for path in consumed if path.resolve() not in recorded]
    if missing:
        raise ValueError(f'Source files missing from manifest: {", ".join(sorted(missing))}')
    return manifest


def reviewed_name(overrides, key, english, en, ko, proud_by_id, tables=None):
    """Apply explicitly reviewed aliases/term fragments, never loose matching."""
    entry = overrides.get(key)
    if not entry:
        return None
    if entry['calculatorEnglish'] != english:
        raise ValueError(f'Reviewed calculator name changed: {key}')
    source_hash = str(entry['hash'])
    if en.get(source_hash) != entry['sourceEnglish']:
        raise ValueError(f'Reviewed source name changed: {key}')
    if entry.get('sourceTable'):
        id_field, hash_field = {
            'MonsterDescribeExcelConfigData': ('id', 'nameTextMapHash'),
            'MonsterTitleExcelConfigData': ('titleID', 'titleNameTextMapHash'),
            'MaterialExcelConfigData': ('id', 'nameTextMapHash'),
        }[entry['sourceTable']]
        records = (tables or {}).get(entry['sourceTable'], [])
        matching = [row for row in records if row.get(id_field) == entry['sourceId']]
        if len(matching) != 1 or str(matching[0].get(hash_field)) != source_hash:
            raise ValueError(f'Reviewed source ID no longer matches the name hash: {key}')
    if 'koreanFragment' in entry:
        if entry['englishFragment'] not in en[source_hash] or entry['koreanFragment'] not in ko[source_hash]:
            raise ValueError(f'Reviewed bilingual term is absent from source: {key}')
        text = render_source(entry['koreanFragment'], proud_by_id)
        method = 'reviewed-same-hash-official-term-fragment'
    else:
        text = render_source(ko[source_hash], proud_by_id)
        method = 'reviewed-game-name-alias'
    return text, source_hash, method


def collect_metadata(tables, en, root):
    descriptions_by_title = defaultdict(set)
    preferred_names = defaultdict(lambda: defaultdict(set))
    attribute_hashes = set()
    named_tables = {
        'AvatarExcelConfigData': 'char_name',
        'WeaponExcelConfigData': 'weapon_name',
        'MonsterExcelConfigData': 'enemy_name',
        'MaterialExcelConfigData': 'food_name',
    }
    registered_weapons = set()
    for path in (root / 'src' / 'js' / 'db' / 'Weapon').rglob('*.js'):
        registered_weapons.update(int(value) for value in re.findall(r'gameId:\s*(\d+)', path.read_text()))
    for table_name, category in named_tables.items():
        for row in tables.get(table_name, []):
            if table_name == 'WeaponExcelConfigData' and row.get('id') not in registered_weapons:
                continue
            name_hash = str(row.get('nameTextMapHash', 0))
            if en.get(name_hash):
                preferred_names[category][normalized(en[name_hash])].add(name_hash)
    set_affixes = {
        row.get('equipAffixId', row.get('EquipAffixId'))
        for row in tables.get('ReliquarySetExcelConfigData', [])
    }
    for row in tables.get('EquipAffixExcelConfigData', []):
        name_hash = str(row.get('nameTextMapHash', 0))
        if row.get('id') in set_affixes and en.get(name_hash):
            preferred_names['artifact_set'][normalized(en[name_hash])].add(name_hash)
    for table_name in ('AvatarSkillExcelConfigData', 'AvatarTalentExcelConfigData', 'ProudSkillExcelConfigData', 'EquipAffixExcelConfigData', 'HyperLinkNameExcelConifgData'):
        for row in tables.get(table_name, []):
            name_hash = str(row.get('nameTextMapHash', 0))
            if en.get(name_hash):
                preferred_names['talent_name'][normalized(en[name_hash])].add(name_hash)
            for field in ('descTextMapHash', 'extraDescTextMapHash', 'LEFEPLAGMHH', 'uniqueDescTextMapHash'):
                desc_hash = str(row.get(field, 0))
                if en.get(name_hash) and en.get(desc_hash):
                    descriptions_by_title[normalized(en[name_hash])].add(desc_hash)
            attribute_hashes.update(str(v) for v in row.get('paramDescList', []) if v)
    proud_by_id = {row['proudSkillId']: row for row in tables.get('ProudSkillExcelConfigData', [])}
    return descriptions_by_title, attribute_hashes, proud_by_id, preferred_names


def preserve_skill_references(original: str, translated: str, korean_names):
    """Keep calculator navigation IDs while translating their visible labels."""
    original_refs = SKILL_REF.findall(original)
    needed = Counter(key for key, _ in original_refs)
    kept = Counter()
    def filter_source_ref(match):
        key, label = match.groups()
        if kept[key] < needed[key]:
            kept[key] += 1
            return match[0]
        return f'skill{{{label}}}'
    translated = SKILL_REF.sub(filter_source_ref, translated)
    for key, label in original_refs:
        if kept[key]:
            kept[key] -= 1
            continue
        labels = korean_names.get(normalized(label), set())
        if len(labels) != 1:
            return None
        localized = next(iter(labels))
        replacement = f'skill{{{key}:{localized}}}'
        wrapped = re.compile(r'(?:name|skill)\{' + re.escape(localized) + r'\}')
        if wrapped.search(translated):
            translated = wrapped.sub(lambda _: replacement, translated, count=1)
        elif localized in translated:
            translated = translated.replace(localized, replacement, 1)
        else:
            return None
    if Counter(key for key, _ in SKILL_REF.findall(translated)) != needed:
        return None
    return translated


def flatten_dynamic_styles(text: str):
    """The runtime markup parser cannot nest a display wrapper around %{...}."""
    wrapper = re.compile(r'(?:name|skill|value|pyro|hydro|cryo|electro|geo|anemo|dendro)\{((?:[^{}]|%\{[^{}]*\})*)\}')
    previous = None
    while text != previous:
        previous = text
        text = wrapper.sub(lambda match: match[1] if PH.search(match[1]) else match[0], text)
    return text


def preserve_placeholder_signs(original: str, translated: str):
    """Preserve the calculator's signed display tokens across Korean grammar.

    A leading + controls runtime number formatting.  Korean game text can use
    "ATK +20%" where the calculator says "increases ATK by 20%", or vice versa.
    Keep the original display token and express a removed operator in words.
    Mixed signs for the same repeated placeholder are refused when ambiguous.
    """
    if Counter(PH.findall(original)) != Counter(PH.findall(translated)):
        return None
    expected = Counter(SIGNED_PH.findall(original))
    if expected == Counter(SIGNED_PH.findall(translated)):
        return translated
    required = defaultdict(set)
    for match in re.finditer(r'([+-]?)(%\{[^{}]+\})', original):
        required[match[2]].add(match[1])
    failed = False

    def replace(match):
        nonlocal failed
        sign, token, unit = match.groups()
        unit = unit or ''
        possibilities = required[token]
        if len(possibilities) != 1:
            failed = True
            return match[0]
        desired = next(iter(possibilities))
        if sign == desired:
            return match[0]
        if desired:
            return desired + token + unit
        # The game uses compact Korean "stat+value" labels.  Removing the +
        # alone would lose the fact that this is a bonus, so spell it out.
        following = translated[match.end():]
        preceding = translated[:match.start()]
        word = '증가' if sign == '+' else '감소'
        gap = '' if preceding.endswith((' ', '\n', '\t')) else ' '
        if re.match(r'\s*(?:<br\s*/?>|$|[.!?])', following):
            return gap + token + unit + ' ' + word
        if re.match(r'\s*' + word, following):
            return gap + token + unit
        failed = True
        return match[0]

    result = re.sub(r'([+-]?)(%\{[^{}]+\})(pt)?', replace, translated)
    if failed or Counter(SIGNED_PH.findall(result)) != expected:
        return None
    return result


def generate(root: Path, source_root: Path, output_dir: Path):
    manifest = verified_manifest(source_root)
    source = resolve_data_source(source_root)
    en = load_text_map('EN', source=source)
    ko = load_text_map('KR', source=source)
    rows = calculator_rows(root)
    tables = load_tables(source)
    overrides_path = root / 'data' / 'locales' / 'ko' / 'official-name-overrides.json'
    overrides = json.loads(overrides_path.read_text(encoding='utf-8')) if overrides_path.exists() else {}
    desc_by_title, attribute_hashes, proud_by_id, preferred_names = collect_metadata(tables, en, root)
    targets = {normalized(row['eng']) for row in rows.values() if not PH.search(row['eng'])}
    targets.update(normalized(label) for row in rows.values() for _, label in SKILL_REF.findall(row['eng']))
    exact = defaultdict(list)
    attributes = defaultdict(list)
    for key, value in en.items():
        if not value or not ko.get(key):
            continue
        try:
            norm = normalized(source_text(value, proud_by_id))
        except (ValueError, IndexError):
            continue
        if norm in targets:
            exact[norm].append(key)
        if value.startswith('Normal Attack: '):
            shortened = normalized(value[len('Normal Attack: '):])
            if shortened in targets:
                exact[shortened].append(key)
    for key in attribute_hashes:
        if en.get(key) and ko.get(key) and '|' in en[key] and '|' in ko[key]:
            attributes[normalized(en[key].split('|', 1)[0])].append(key)
    korean_names = {}
    for norm, hashes in exact.items():
        preferred = preferred_names['talent_name'].get(norm)
        korean_names[norm] = {plain(ko[h]) for h in (preferred or hashes) if ko.get(h)}

    output = defaultdict(dict)
    provenance = {}
    unmatched = []
    names = {key: row for key, row in rows.items() if key[0] == 'talent_name'}
    sorted_name_keys = sorted((key[1] for key in names), key=len, reverse=True)
    descriptions = {key for values in desc_by_title.values() for key in values}
    description_norms = {}
    for key in descriptions:
        if ko.get(key):
            description_norms[key] = plain(source_text(en[key], proud_by_id))

    def accept(category, name, text, hashes, method, row):
        if not text.strip():
            return False
        text = preserve_skill_references(row['eng'], text, korean_names)
        if text is None:
            return False
        text = flatten_dynamic_styles(text)
        before_signs = text
        text = preserve_placeholder_signs(row['eng'], text)
        if text is None:
            return False
        if Counter(PH.findall(text)) != Counter(PH.findall(row['eng'])):
            raise ValueError(f'Placeholder mismatch at {category}.{name}')
        if Counter(SIGNED_PH.findall(text)) != Counter(SIGNED_PH.findall(row['eng'])):
            raise ValueError(f'Signed placeholder mismatch at {category}.{name}')
        output[category][name] = text
        provenance[f'{category}.{name}'] = {
            'hashes': sorted(set(hashes)), 'method': method,
            'calculatorSource': row['_origin'], 'calculatorLine': row['_line'],
        }
        if text != before_signs:
            provenance[f'{category}.{name}']['renderingAdjustments'] = ['calculator-placeholder-signs']
        return True

    for (category, name), row in sorted(rows.items()):
        if category not in GAME_CATEGORIES and not category.startswith('feature_'):
            continue
        reviewed = reviewed_name(overrides, f'{category}.{name}', row['eng'], en, ko, proud_by_id, tables)
        if reviewed:
            text, source_hash, method = reviewed
            if accept(category, name, text, [source_hash], method, row):
                continue
        norm = normalized(row['eng'])
        candidates = set()
        for h in preferred_names.get(category, {}).get(norm, set()) or exact.get(norm, []):
            candidates.add(h)
        rendered = {}
        for h in candidates:
            try:
                text = render_source(ko[h], proud_by_id)
                if en[h].startswith('Normal Attack: ') and not row['eng'].startswith('Normal Attack: '):
                    text = re.sub(r'^일반 공격[·:：]\s*', '', text)
                rendered.setdefault(text, []).append(h)
            except (ValueError, IndexError):
                pass
        if len(rendered) == 1:
            text, hashes = next(iter(rendered.items()))
            if accept(category, name, text, hashes, 'same-textmap-hash', row):
                continue
        if not PH.search(row['eng']):
            labels = {}
            for h in attributes.get(norm, []):
                label = render_source(ko[h].split('|', 1)[0], proud_by_id)
                labels.setdefault(label, []).append(h)
            if len(labels) == 1:
                text, hashes = next(iter(labels.items()))
                if accept(category, name, text, hashes, 'same-hash-attribute-label', row):
                    continue

        desc_candidates = set()
        if category == 'talent_descr':
            for name_key in sorted_name_keys:
                if name == name_key or name.startswith(name_key + '_'):
                    title = names[('talent_name', name_key)]['eng']
                    desc_candidates.update(desc_by_title.get(normalized(title), []))
                    break
        elif category == 'set_descr':
            for (candidate_category, candidate_name), candidate in rows.items():
                if candidate_category == 'artifact_set' and name.startswith(candidate_name + '_'):
                    desc_candidates.update(desc_by_title.get(normalized(candidate['eng']), []))
        elif category == 'set_bonus':
            for (candidate_category, candidate_name), candidate in rows.items():
                if candidate_category != 'artifact_set' or not name.startswith(candidate_name + '_'):
                    continue
                source_hashes = preferred_names['artifact_set'].get(normalized(candidate['eng'])) or exact.get(normalized(candidate['eng']), [])
                localized = {plain(ko[h]) for h in source_hashes}
                pieces = name[len(candidate_name) + 1:]
                if len(localized) == 1 and pieces in ('1', '2', '4'):
                    text = f'{next(iter(localized))} ({pieces}세트)'
                    if accept(category, name, text, source_hashes, 'official-name-calculator-set-label', row):
                        break
            if name in output.get(category, {}):
                continue
        if desc_candidates:
            values = {}
            for h in sorted(desc_candidates):
                if not en.get(h) or not ko.get(h):
                    continue
                try:
                    result = parameterized_translation(row['eng'], en[h], ko[h], proud_by_id) if PH.search(row['eng']) else None
                    method = 'same-hash-unambiguous-numeric-substitution'
                    if not result:
                        result = aligned_fragment_translation(row['eng'], en[h], ko[h], proud_by_id)
                        method = 'same-hash-aligned-sentence-fragment'
                except (ValueError, IndexError):
                    result = None
                if result:
                    values.setdefault((result, method), []).append(h)
            if len(values) == 1:
                (text, method), hashes = next(iter(values.items()))
                if accept(category, name, text, hashes, method, row):
                    continue
        unmatched.append({
            'key': f'{category}.{name}', 'english': row['eng'],
            'placeholders': PH.findall(row['eng']), 'calculatorSource': row['_origin'],
            'candidateSourceHashes': sorted(desc_candidates),
            'candidateKorean': {h: ko[h] for h in sorted(desc_candidates) if ko.get(h)},
        })
    output_dir.mkdir(parents=True, exist_ok=True)
    def dump(filename, data):
        (output_dir / filename).write_text(json.dumps(data, ensure_ascii=False, indent=2, sort_keys=True) + '\n', encoding='utf-8')
    dump('official.json', dict(output))
    provenance_document = {
        'source': manifest,
        'description': 'Official Korean game text matched through the same EN/KR TextMap hash. Calculator labels and unambiguous numeric substitutions are identified per entry.',
        'textMapEntries': {'EN': len(en), 'KR': len(ko)},
        'counts': {category: len(items) for category, items in sorted(output.items())},
        'entries': provenance,
        'reviewedNameOverrides': overrides,
    }
    dump('official-provenance.json', provenance_document)
    dump('official-unmatched.json', unmatched)
    print(json.dumps({'official': sum(map(len, output.values())), 'unmatched': len(unmatched), 'categories': provenance_document['counts'], 'methods': dict(Counter(v['method'] for v in provenance.values()))}, ensure_ascii=False, indent=2))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--data-root', required=True, type=Path)
    parser.add_argument('--project-root', default=ROOT, type=Path)
    parser.add_argument('--output-dir', default=ROOT / 'data' / 'locales' / 'ko', type=Path)
    args = parser.parse_args()
    generate(args.project_root.resolve(), args.data_root.resolve(), args.output_dir.resolve())


if __name__ == '__main__':
    main()
