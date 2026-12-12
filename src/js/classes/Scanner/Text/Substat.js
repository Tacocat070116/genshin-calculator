import { ScannerTextBase } from "./Base";

export class ScannerTextSubstat extends ScannerTextBase {
    process(text) {
        let line = this.removeNonAlnum(text);
        if (!line.length) return null;

        let parts = this.getParts(line);
        let stat  = this.getStatName(parts[0], line);
        let value = this.getStatValue(parts[1], line);

        if (!stat || !value) {
            return null;
        }

        return {
            stat: stat,
            value: value,
        };
    }

    getParts(text) {
        let parts = text.split('+');
        let value;
        let name;

        if (parts.length == 2) {
            name  = parts[0];
            value = parts[1];
        } else {
            value = text.replace(/[^0-9\.,]+/g, '');
            name  = text.replace(/\s*(\+)?\s*\d+(([,.])\d+)?/ig, '');
        }

        value = value.replace(',', '.');
        value = value.replace(/^[^\wа-я]+/ig, '');

        name = this.processName(name);

        return [name, value];
    }

    getStatName(name, line) {
        let percent = this.isPercentValue(line);
        const normalize = value => value.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
        const input = normalize(name);
        if (!input) return null;
        let best = null;
        let distance = Infinity;
        let ambiguous = false;

        for (const statName of ['atk', 'def', 'hp', 'mastery', 'recharge', 'crit_dmg', 'crit_rate']) {
            const label = normalize(UI.Lang.get('stat_artifact.' + statName));
            const difference = this.strDiff(input, label);
            if (difference < distance) {
                best = statName;
                distance = difference;
                ambiguous = false;
            } else if (difference === distance) {
                ambiguous = true;
            }
        }

        // Korean ATK/DEF labels differ by only two characters. A later fuzzy
        // match must never overwrite an exact match and change the stat type.
        const tolerance = input.length <= 3 ? 1 : 2;
        if (ambiguous || distance > tolerance) return null;
        return best + (['atk', 'def', 'hp'].includes(best) && percent ? '_percent' : '');
    }

    getStatValue(text, line) {
        let percent = this.isPercentValue(line);
        let value   = this.replaceLettersNums(text);

        if (percent) {
            value = parseFloat(value);
        } else {
            value = value.replace(/\D/g, '');
            value = parseInt(value);
        }

        return value;
    }

    isPercentValue(text) {
        return /\d\s*%/.test(text);
    }
}
