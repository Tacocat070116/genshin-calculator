"""Regression checks for game-text mapping without downloading game data."""

import hashlib
import importlib.util
import json
from pathlib import Path
import tempfile
import unittest


SPEC = importlib.util.spec_from_file_location(
    'korean_official', Path(__file__).resolve().parents[1] / 'generate_korean_official.py'
)
G = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(G)


class KoreanOfficialMappingTest(unittest.TestCase):
    def test_numbers_follow_meaning_when_korean_reorders_them(self):
        translated = G.parameterized_translation(
            'Damage %{bonus} for %{duration} seconds.',
            'Damage 12% for 6 seconds.',
            '6초 동안 피해가 12% 증가한다.', {},
        )
        self.assertEqual(translated, '%{duration}초 동안 피해가 %{bonus} 증가한다.')

    def test_different_parameters_with_same_number_are_refused(self):
        self.assertIsNone(G.parameterized_translation(
            'Gain %{first} and %{second}.', 'Gain 12% and 12%.',
            '12% 및 12% 증가한다.', {},
        ))

    def test_fixed_number_cannot_be_mistaken_for_variable(self):
        self.assertIsNone(G.parameterized_translation(
            'Gain %{bonus} for 12 seconds.', 'Gain 12% for 12 seconds.',
            '12초 동안 12% 증가하고 추가로 12% 증가한다.', {},
        ))

    def test_fragment_alignment_requires_matching_numeric_signatures(self):
        self.assertEqual(G.aligned_fragment_translation(
            'Gain 12%.', 'Gain 12%. Lasts 6 seconds.',
            '12% 증가한다. 지속 시간은 6초다.', {},
        ), '12% 증가한다.')
        self.assertIsNone(G.aligned_fragment_translation(
            'Gain 12%.', 'Gain 12%. Lasts 6 seconds.',
            '6초 동안 지속된다. 12% 증가한다.', {},
        ))

    def test_navigation_id_survives_translation(self):
        translated = G.preserve_skill_references(
            'Use skill{burst:Test Burst}.', 'skill{시험 폭발}을 사용한다.',
            {'test burst': {'시험 폭발'}},
        )
        self.assertEqual(translated, 'skill{burst:시험 폭발}을 사용한다.')
        self.assertIsNone(G.preserve_skill_references(
            'Use skill{burst:Test Burst}.', '모호한 설명이다.',
            {'test burst': {'시험 폭발'}},
        ))

    def test_dynamic_placeholder_does_not_nest_in_style_braces(self):
        self.assertEqual(
            G.flatten_dynamic_styles('name{%{bonus}} 및 name{공격력}, pyro{%{damage} 피해}'),
            '%{bonus} 및 name{공격력}, %{damage} 피해',
        )

    def test_positive_display_flag_is_restored_after_korean_reordering(self):
        self.assertEqual(G.preserve_placeholder_signs(
            'Gain +%{attack} ATK for %{duration} seconds.',
            '%{duration}초 동안 공격력이 %{attack} 증가한다.',
        ), '%{duration}초 동안 공격력이 +%{attack} 증가한다.')

    def test_game_plus_not_in_calculator_is_expressed_without_changing_token(self):
        self.assertEqual(G.preserve_placeholder_signs(
            'Increases HP by %{hp}.', 'HP 최대치+%{hp}pt',
        ), 'HP 최대치 %{hp}pt 증가')
        self.assertEqual(G.preserve_placeholder_signs(
            'Increases DEF by %{def}.', '효과<br>·방어력+%{def}<br>·추가 효과',
        ), '효과<br>·방어력 %{def} 증가<br>·추가 효과')

    def test_mixed_signs_for_same_placeholder_are_not_assigned_by_position(self):
        self.assertIsNone(G.preserve_placeholder_signs(
            'Use %{value} and +%{value}.', '%{value} 및 %{value}',
        ))
        self.assertEqual(G.preserve_placeholder_signs(
            'Use -%{value} and +%{value}.', '+%{value} 및 -%{value}',
        ), '+%{value} 및 -%{value}')

    def test_reviewed_alias_is_bound_to_both_source_and_calculator(self):
        entry = {'talent_name.test': {
            'calculatorEnglish': 'Old state alias', 'hash': '123',
            'sourceEnglish': 'New state is active.',
            'englishFragment': 'New state', 'koreanFragment': '새 상태',
        }}
        self.assertEqual(G.reviewed_name(
            entry, 'talent_name.test', 'Old state alias',
            {'123': 'New state is active.'}, {'123': '새 상태가 활성화된다.'}, {},
        )[0], '새 상태')
        with self.assertRaisesRegex(ValueError, 'calculator name changed'):
            G.reviewed_name(entry, 'talent_name.test', 'Changed meaning', {}, {}, {})
        with self.assertRaisesRegex(ValueError, 'absent from source'):
            G.reviewed_name(
                entry, 'talent_name.test', 'Old state alias',
                {'123': 'New state is active.'}, {'123': '관련 없는 텍스트'}, {},
            )

    def test_pinned_source_hash_detects_changed_content(self):
        with tempfile.TemporaryDirectory() as temp:
            root = Path(temp)
            (root / 'TextMap').mkdir()
            (root / 'ExcelBinOutput').mkdir()
            source = root / 'TextMap' / 'TextMapEN.json'
            data = b'{"1":"test"}'
            source.write_bytes(data)
            manifest = {'files': [{
                'path': 'TextMap/TextMapEN.json', 'bytes': len(data),
                'gitBlob': hashlib.sha1(b'blob ' + str(len(data)).encode() + b'\0' + data).hexdigest(),
            }]}
            (root / 'manifest.json').write_text(json.dumps(manifest))
            self.assertEqual(G.verified_manifest(root), manifest)
            source.write_bytes(b'{"1":"changed"}')
            with self.assertRaisesRegex(ValueError, 'does not match pinned manifest'):
                G.verified_manifest(root)

    def test_enemy_alias_requires_the_reviewed_monster_id(self):
        entry = {'enemy_name.test': {
            'calculatorEnglish': 'Enemy alias', 'hash': '123',
            'sourceEnglish': 'Enemy name', 'sourceTable': 'MonsterDescribeExcelConfigData',
            'sourceId': 1001,
        }}
        tables = {'MonsterDescribeExcelConfigData': [{'id': 1001, 'nameTextMapHash': 123}]}
        self.assertEqual(G.reviewed_name(
            entry, 'enemy_name.test', 'Enemy alias',
            {'123': 'Enemy name'}, {'123': '적 이름'}, {}, tables,
        )[0], '적 이름')
        tables['MonsterDescribeExcelConfigData'][0]['nameTextMapHash'] = 456
        with self.assertRaisesRegex(ValueError, 'source ID no longer matches'):
            G.reviewed_name(
                entry, 'enemy_name.test', 'Enemy alias',
                {'123': 'Enemy name'}, {'123': '적 이름'}, {}, tables,
            )


if __name__ == '__main__':
    unittest.main()
