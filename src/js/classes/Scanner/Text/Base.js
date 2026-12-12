const levenshtein = require('js-levenshtein');

export class ScannerTextBase {
    removeNonAlnum(text) {
        let result = text.normalize('NFKC').replace(/^[^\p{L}\p{N}_]+/gu, '');
        result = result.replace(/[^\p{L}\p{N}_%]+$/gu, '').toLowerCase();

        return result;
    }

    processName(text) {
        return text.normalize('NFKC').replace(/[^\p{L}\p{N}_]+$/gu, '').toLowerCase();
    }

    strDiff(str1, str2) {
        return levenshtein(str1, str2);
    }

    replaceLettersNums(text) {
        let result = text;

        result = result.replace(/[oо]/ig, '0');
        result = result.replace(/[iltт]/ig, '1');
        result = result.replace(/[з]/ig, '3');
        result = result.replace(/[bб]/ig, '6');

        result = result.replace(/[^\d\.\,]/g, '');
        result = result.replace(/[,\.]+/g, '.');

        return result;
    }
}
