import csv
import glob
import json
import os
import re
import sys

dirname = os.path.dirname(__file__)
input_files = os.path.join(dirname, '../data/strings/**/*.csv')
out_dir = os.path.join(dirname, '../src/js/lang/')
langs = ['eng', 'rus']


def add_korean_locale(result):
    """Build an offline Korean pack without changing the upstream languages.

    English remains the per-key fallback for a future upstream addition. The
    release verifier checks coverage so missing translations are not silently
    shipped as a completed Korean release.
    """
    english = result['eng']
    korean = {category: dict(values) for category, values in english.items()}
    translated = set()
    provenance = {}
    locale_root = os.path.join(dirname, '../data/locales/ko')
    for layer in ('official', 'ui', 'names', 'mechanics', 'weapons-mechanics', 'supplement', 'features-head', 'features-tail', 'shell'):
        filename = os.path.join(locale_root, layer + '.json')
        if not os.path.isfile(filename):
            continue
        with open(filename, encoding='utf-8') as source:
            overlay = json.load(source)
        if not isinstance(overlay, dict):
            raise ValueError(f'Korean overlay must be an object: {filename}')
        for category, values in overlay.items():
            if not isinstance(values, dict):
                raise ValueError(f'Invalid Korean category {category}: {filename}')
            for key, value in values.items():
                if not isinstance(value, str) or not value.strip():
                    raise ValueError(f'Empty Korean string {category}.{key}: {filename}')
                korean.setdefault(category, {})[key] = value
                if key in english.get(category, {}):
                    translated.add((category, key))
                provenance[f'{category}.{key}'] = layer
    result['kor'] = korean
    missing = sorted(
        f'{category}.{key}' for category, values in english.items()
        for key, value in values.items()
        if value.strip() and (category, key) not in translated
    )
    metadata = {
        'locale': 'ko-KR',
        'sourceKeys': sum(len(values) for values in english.values()),
        'translatedKeys': len(translated),
        'fallbackKeys': missing,
        'layers': {layer: sum(value == layer for value in provenance.values())
                   for layer in sorted(set(provenance.values()))},
    }
    print(f'Korean coverage: {len(translated)} translated, {len(missing)} fallback keys')
    return metadata


def is_strict_release_file(filename):
    """Reject new release-localized conflicts while preserving legacy debt."""

    for part in os.path.normpath(filename).split(os.sep):
        match = re.fullmatch(r'(\d+)\.(\d+)', part)
        if match and (int(match.group(1)), int(match.group(2))) >= (7, 0):
            return True
    return False

packs = [
    {
        'name': 'base',
        'input': os.path.join(dirname, '../data/strings/**/*.csv'),
        'output': os.path.join(dirname, '../src/js/lang/%.js'),
    },
    {
        'name': 'casino',
        'input': os.path.join(dirname, '../data/strings_casino/*.csv'),
        'output': os.path.join(dirname, '../src/js/lang/casino_%.js'),
    },
    {
        'name': 'draft',
        'input': os.path.join(dirname, '../data/strings_draft/*.csv'),
        'output': os.path.join(dirname, '../draft/client/js/lang/%.js'),
    },
]

for pack in packs:
    if pack['name'] not in sys.argv:
        continue
    # glob ordering is filesystem-dependent. Compilation order must be stable
    # even while old version directories still contain intentional overrides.
    files = sorted(
        glob.glob(pack['input']),
        key=lambda filename: os.path.normcase(os.path.normpath(filename)),
    )
    items = []
    origins = {}

    for filename in files:
        with open(filename, encoding='utf-8') as csvfile:
            csv_file = csv.DictReader(
                csvfile,
                escapechar='~',
                quotechar='"',
                delimiter=';',
            )
            for row in csv_file:
                key = (row['category'], row['name'])
                values = tuple(row[lang] for lang in langs)
                previous = origins.get(key)
                if (
                    previous
                    and previous['values'] != values
                    and (
                        is_strict_release_file(filename)
                        or is_strict_release_file(previous['filename'])
                    )
                ):
                    raise ValueError(
                        'Conflicting 7.x string definition for '
                        f'{row["category"]}.{row["name"]}: '
                        f'{previous["filename"]}:{previous["line"]} != '
                        f'{filename}:{csv_file.line_num}'
                    )
                origins[key] = {
                    'filename': filename,
                    'line': csv_file.line_num,
                    'values': values,
                }
                items.append(row)

    result = {}
    for lang in langs:
        result[lang] = {}

    for item in items:
        for lang in langs:
            if not item['category'] in result[lang]:
                result[lang][item['category']] = {}

            result[lang][item['category']][item['name']] = item[lang]

    korean_metadata = add_korean_locale(result) if pack['name'] == 'base' else None

    for lang in result:
        out_name = pack['output'].replace('%', lang)
        f = open(out_name, 'w', encoding='utf-8')
        f.write('window.lang_name = "' + lang + '";\n')
        f.write('window.lang_strings = ')
        f.write(json.dumps(result[lang], sort_keys=True, indent=1, ensure_ascii=False))
        f.write(';\n')
        if lang == 'kor':
            f.write('window.lang_meta = ')
            f.write(json.dumps(korean_metadata, sort_keys=True, ensure_ascii=False))
            f.write(';\n')
        f.close()
    print(f"Generated {pack['name']} strings: {len(files)} CSV files, {len(items)} entries, {len(result)} languages")
