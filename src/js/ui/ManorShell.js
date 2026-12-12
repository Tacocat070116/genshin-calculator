// Presentation and navigation only. Existing tabs own all calculator state.
const LABELS = {
    kor: {
        brand: '원신 성유물 계산기', skip: '계산 화면으로 건너뛰기', navigation: '계산기 메뉴',
        build: '설정', analysis: '분석', library: '보관함', language: '언어',
        theme_mint: '민트', theme_dark: '다크', switch_mint: '밝은 테마로 전환', switch_dark: '어두운 테마로 전환',
        guide: '한국어 사용 안내', import_good: 'GOOD 가져오기', optimize: '성유물 추천',
        workspace: '캐릭터 설정과 계산 결과', active: '선택됨', opened: '화면을 열었습니다.',
        theme_temporary: '테마를 이 창에 적용했습니다. 브라우저 설정으로 저장할 수 없습니다.',
        tab_char: '캐릭터', tab_weapon: '무기', tab_artifacts: '성유물', tab_buffs: '파티·버프',
        tab_enemy: '적 설정', tab_food: '음식', tab_stats: '능력치', tab_features: '피해량',
        tab_bestart: '성유물 추천', tab_rotation: '로테이션', tab_compare: '빌드 비교',
        tab_weapon_suggest: '무기 비교', tab_sets: '성유물 세트 비교', tab_substats: '부가 옵션 비교',
        tab_generator: '성유물 생성', tab_storage: '성유물 보관함', tab_share: '저장·공유', tab_settings: '백업·환경 설정',
    },
    eng: {
        brand: 'Genshin Calculator', skip: 'Skip to calculator', navigation: 'Calculator navigation',
        build: 'Build', analysis: 'Analysis', library: 'Library', language: 'Language',
        theme_mint: 'Mint', theme_dark: 'Dark', switch_mint: 'Switch to light theme', switch_dark: 'Switch to dark theme',
        guide: 'Korean guide', import_good: 'Import GOOD', optimize: 'Optimize artifacts',
        workspace: 'Character setup and calculation results', active: 'Selected', opened: 'view opened.',
        theme_temporary: 'Theme applied to this window. Your browser did not allow saving the preference.',
        tab_char: 'Character', tab_weapon: 'Weapon', tab_artifacts: 'Artifacts', tab_buffs: 'Party & buffs',
        tab_enemy: 'Enemy', tab_food: 'Food', tab_stats: 'Stats', tab_features: 'Damage',
        tab_bestart: 'Artifact optimizer', tab_rotation: 'Rotation', tab_compare: 'Compare builds',
        tab_weapon_suggest: 'Compare weapons', tab_sets: 'Compare artifact sets', tab_substats: 'Compare substats',
        tab_generator: 'Artifact generator', tab_storage: 'Artifact inventory', tab_share: 'Save & share', tab_settings: 'Backup & settings',
    },
    rus: {
        brand: 'Калькулятор Genshin', skip: 'Перейти к расчётам', navigation: 'Меню калькулятора',
        build: 'Сборка', analysis: 'Расчёты', library: 'Хранилище', language: 'Язык',
        theme_mint: 'Светлая', theme_dark: 'Тёмная', switch_mint: 'Включить светлую тему', switch_dark: 'Включить тёмную тему',
        guide: 'Руководство на корейском', import_good: 'Импорт GOOD', optimize: 'Подбор артефактов',
        workspace: 'Настройка персонажа и результаты расчётов', active: 'Выбрано', opened: 'открыто.',
        theme_temporary: 'Тема применена к этому окну. Браузер не разрешил сохранить настройку.',
        tab_char: 'Персонаж', tab_weapon: 'Оружие', tab_artifacts: 'Артефакты', tab_buffs: 'Отряд и усиления',
        tab_enemy: 'Противник', tab_food: 'Еда', tab_stats: 'Характеристики', tab_features: 'Урон',
        tab_bestart: 'Подбор артефактов', tab_rotation: 'Ротация', tab_compare: 'Сравнение сборок',
        tab_weapon_suggest: 'Сравнение оружия', tab_sets: 'Сравнение комплектов', tab_substats: 'Сравнение доп. свойств',
        tab_generator: 'Генератор артефактов', tab_storage: 'Инвентарь артефактов', tab_share: 'Сохранить и поделиться', tab_settings: 'Копии и настройки',
    },
};

const ICONS = {
    build: '<path d="M4 7h16M4 17h16M8 4v6m8 4v6"/>',
    analysis: '<path d="M4 20V4m0 16h16M9 16v-5m5 5V7m5 9V4"/>',
    library: '<path d="M4 8h16v12H4zM3 4h18v4H3zm6 8h6"/>',
    char: '<circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/>',
    weapon: '<path d="m5 19 4-4m-3-3 6 6m-2-8 8-7 3 0 0 3-7 8z"/>',
    artifacts: '<path d="m12 3 9 9-9 9-9-9zM8 12h8m-4-4v8"/>',
    buffs: '<circle cx="8" cy="8" r="3"/><path d="M2 20v-3a6 6 0 0 1 12 0v3m2-15a3 3 0 0 1 0 6m2 3a5 5 0 0 1 4 5v1"/>',
    enemy: '<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3"/>',
    food: '<path d="M5 3v7a3 3 0 0 0 6 0V3M8 3v18m10-18v18m0-18c-4 2-4 8 0 9"/>',
    features: '<path d="m13 2-9 12h7l-1 8 10-13h-8z"/>',
    bestart: '<path d="m12 3 2.4 5.6L20 11l-5.6 2.4L12 19l-2.4-5.6L4 11l5.6-2.4zM20 2v4m-2-2h4"/>',
    rotation: '<path d="M20 7v5h-5M4 17v-5h5M6 7a7 7 0 0 1 12-1l2 3M4 15l2 3a7 7 0 0 0 12-1"/>',
    compare: '<path d="M3 4h7v16H3zm11 0h7v16h-7"/>',
    generator: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M12 8v8m-4-4h8"/>',
    share: '<path d="M5 14v6h14v-6M12 16V3m-5 5 5-5 5 5"/>',
    settings: '<path d="M4 7h16M4 17h16M8 4v6m8 4v6"/>',
    moon: '<path d="M20 14a8 8 0 0 1-10-10 8 8 0 1 0 10 10Z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
};

const TABS = {
    char: ['build', 'tab_char', 'char'], weapon: ['build', 'tab_weapon', 'weapon'],
    artifacts: ['build', 'tab_artifacts', 'artifacts'], buffs: ['build', 'tab_buffs', 'buffs'],
    enemy: ['build', 'tab_enemy', 'enemy'], food: ['build', 'tab_food', 'food'],
    stats: ['analysis', 'tab_stats', 'analysis'], features: ['analysis', 'tab_features', 'features'],
    bestart: ['analysis', 'tab_bestart', 'bestart'], rotation: ['analysis', 'tab_rotation', 'rotation'],
    compare: ['analysis', 'tab_compare', 'compare'], 'suggest-weapon': ['analysis', 'tab_weapon_suggest', 'weapon'],
    suggestset: ['analysis', 'tab_sets', 'artifacts'], suggestsubstat: ['analysis', 'tab_substats', 'settings'],
    artifacts_gen: ['analysis', 'tab_generator', 'generator'],
    'artifacts-pool': ['library', 'tab_storage', 'library'], share: ['library', 'tab_share', 'share'],
    settings: ['library', 'tab_settings', 'settings'],
};

const LANGUAGE_NAMES = {kor: '한국어', eng: 'English', rus: 'Русский'};

function icon(name) {
    return '<svg class="manor-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">'+ (ICONS[name] || ICONS.analysis) +'</svg>';
}

function setPreference(name, value) {
    try {
        window.localStorage.setItem(name, value);
        return true;
    } catch (_) {
        return false;
    }
}

export class ManorShell {
    constructor(layout) {
        this.layout = layout;
        this.tabs = new Map();
        this.groups = new Map();
    }

    text(key) {
        const lang = window.lang_name || window.__calculatorLocale || 'eng';
        return window.lang_strings?.shell?.[key] || LABELS[lang]?.[key] || LABELS.eng[key] || key;
    }

    tabLabel(id) {
        return this.text(TABS[id]?.[1] || id);
    }

    init() {
        this.header = document.querySelector('.manor-header');
        this.navigation = document.getElementById('manor-navigation');
        if (!this.navigation) return;

        const lang = window.lang_name || window.__calculatorLocale || 'eng';
        document.documentElement.lang = {kor: 'ko', rus: 'ru', eng: 'en'}[lang] || 'en';
        document.title = this.text('brand') + ' · Tacocat';
        document.querySelectorAll('[data-shell-text]').forEach((node) => {
            node.textContent = this.text(node.dataset.shellText);
        });
        document.querySelectorAll('[data-shell-label]').forEach((node) => {
            node.setAttribute('aria-label', this.text(node.dataset.shellLabel));
        });
        document.querySelectorAll('.manor-current-language').forEach((node) => {node.textContent = LANGUAGE_NAMES[lang] || LANGUAGE_NAMES.eng;});
        document.querySelectorAll('.gi-lang-switch[data-lang]').forEach((button) => {
            button.setAttribute('aria-pressed', String(button.dataset.lang === lang));
            button.addEventListener('click', () => this.changeLanguage(button.dataset.lang));
        });

        for (const group of ['build', 'analysis', 'library']) {
            const details = document.createElement('details');
            details.className = 'manor-nav-group';
            details.dataset.group = group;
            const summary = document.createElement('summary');
            summary.innerHTML = icon(group);
            const label = document.createElement('span');
            label.textContent = this.text(group);
            summary.append(label);
            const chevron = document.createElement('span');
            chevron.className = 'manor-chevron';
            chevron.setAttribute('aria-hidden', 'true');
            summary.append(chevron);
            const panel = document.createElement('div');
            panel.className = 'manor-nav-panel';
            const heading = document.createElement('p');
            heading.className = 'manor-menu-heading';
            heading.textContent = this.text(group);
            const items = document.createElement('div');
            items.className = 'manor-nav-items';
            panel.append(heading, items);
            details.append(summary, panel);
            this.navigation.append(details);
            this.groups.set(group, {details, items});
        }

        document.querySelectorAll('.manor-header details, .manor-toolbar details').forEach((details) => {
            details.addEventListener('toggle', () => {
                if (details.open) this.closeMenus(details);
            });
            details.addEventListener('keydown', (event) => {
                if (event.key === 'Escape') {
                    details.open = false;
                    details.querySelector('summary').focus();
                    event.stopPropagation();
                }
            });
        });
        document.addEventListener('click', (event) => {
            if (!event.target.closest('.manor-nav-group, .manor-language-menu')) this.closeMenus();
        });
        this.navigation.addEventListener('click', (event) => {
            const button = event.target.closest('[data-shell-tab]');
            if (!button) return;
            const group = button.closest('details');
            this.layout.showTab(button.dataset.shellTab);
            this.closeMenus();
            group?.querySelector('summary').focus();
            this.announce(this.tabLabel(button.dataset.shellTab) + ' ' + this.text('opened'));
        });
        this.navigation.addEventListener('keydown', (event) => {
            if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
            const group = event.target.closest('.manor-nav-group');
            if (!group) return;
            group.open = true;
            const buttons = Array.from(group.querySelectorAll('[data-shell-tab]'));
            if (!buttons.length) return;
            const current = buttons.indexOf(document.activeElement);
            const index = event.key === 'Home' ? 0 : event.key === 'End' ? buttons.length - 1 :
                event.key === 'ArrowDown' ? (current + 1) % buttons.length :
                current < 0 ? buttons.length - 1 : (current - 1 + buttons.length) % buttons.length;
            buttons[index].focus();
            event.preventDefault();
        });
        document.querySelectorAll('.manor-quick-actions [data-shell-tab]').forEach((button) => {
            button.addEventListener('click', () => this.layout.showTab(button.dataset.shellTab));
        });
        document.querySelector('[data-shell-action="import"]')?.addEventListener('click', () => {
            this.closeMenus();
            UI.WindowGood.show();
        });
        document.getElementById('manor-theme-toggle')?.addEventListener('click', () => {
            const theme = document.documentElement.dataset.theme === 'dark' ? 'mint' : 'dark';
            this.applyTheme(theme);
            if (!setPreference('genshin-theme', theme)) this.announce(this.text('theme_temporary'));
        });
        this.applyTheme(document.documentElement.dataset.theme === 'dark' ? 'dark' : 'mint');
    }

    registerTab(id, side) {
        if (!this.navigation || this.tabs.has(id)) return;
        const definition = TABS[id] || ['analysis', id, 'analysis'];
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'manor-tab-button';
        button.dataset.shellTab = id;
        button.dataset.side = side;
        button.setAttribute('aria-pressed', 'false');
        button.setAttribute('aria-controls', 'panel-' + id);
        button.innerHTML = icon(definition[2]);
        const label = document.createElement('span');
        label.textContent = this.tabLabel(id);
        button.append(label);
        this.groups.get(definition[0]).items.append(button);
        this.tabs.set(id, button);
    }

    updateActive() {
        const narrow = document.body.classList.contains('narrow');
        const active = new Set();
        document.querySelectorAll('.gi-layout-left-tabs .gi-tab-item.active').forEach((tab) => {
            if (narrow || !tab.classList.contains('tab-narrow')) active.add(tab.dataset.tab);
        });
        if (!narrow) document.querySelectorAll('.gi-layout-right-tabs .gi-tab-item.active').forEach((tab) => active.add(tab.dataset.tab));
        for (const [id, button] of this.tabs) {
            const selected = active.has('gi-' + id + '-tab');
            button.classList.toggle('active', selected);
            button.setAttribute('aria-pressed', String(selected));
        }
        for (const {details, items} of this.groups.values()) {
            details.classList.toggle('has-active', !!items.querySelector('.active'));
        }
        for (const side of ['left', 'right']) {
            const panel = document.querySelector('.gi-layout-' + side + '-container');
            if (!panel) continue;
            const visible = Array.from(panel.querySelectorAll('.gi-tab-container')).some((tab) => tab.style.display && tab.style.display !== 'none');
            panel.classList.toggle('manor-panel-inactive', narrow && !visible);
        }
    }

    applyTheme(theme) {
        document.documentElement.dataset.theme = theme;
        const toggle = document.getElementById('manor-theme-toggle');
        if (toggle) {
            toggle.setAttribute('aria-pressed', String(theme === 'dark'));
            toggle.setAttribute('aria-label', this.text(theme === 'dark' ? 'switch_mint' : 'switch_dark'));
            toggle.title = toggle.getAttribute('aria-label');
            toggle.innerHTML = icon(theme === 'dark' ? 'moon' : 'sun');
            const label = document.createElement('span');
            label.textContent = this.text('theme_' + theme);
            toggle.append(label);
        }
        const meta = document.querySelector('meta[name="theme-color"]');
        if (meta) meta.content = theme === 'dark' ? '#101e19' : '#e9f1ed';
        document.dispatchEvent(new CustomEvent('calculator-theme-change', {detail: {theme}}));
    }

    changeLanguage(lang) {
        if (!Object.hasOwn(LANGUAGE_NAMES, lang)) return;
        setPreference('lang', lang);
        // The URL also keeps language switching usable if browser storage is blocked.
        // Preserve every existing query parameter and the serialized build hash.
        const url = new URL(window.location.href);
        url.searchParams.set('lang', lang);
        window.location.assign(url.href);
    }

    closeMenus(except) {
        document.querySelectorAll('.manor-header details[open], .manor-toolbar details[open]').forEach((details) => {
            if (details !== except) details.open = false;
        });
    }

    announce(message) {
        const region = document.getElementById('manor-announcement');
        if (region) region.textContent = message;
    }
}
