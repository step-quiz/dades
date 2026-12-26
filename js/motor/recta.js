/**
 * ============================================================================
 * PROJECTE: dades (Step Quiz, vanilla JS)
 * FITXER: js/motor/recta.js
 * ROL: L'experiment «La recta entre els punts»: l'edat i l'alçada de dotze nens i nenes,
 *      la recta de regressió, l'error d'una recta qualsevol i el veredicte de cada pas.
 *   regressio(P)           { m, n }: mínims quadrats
 *   per(e)                 { m, n } de la recta que passa pels extrems e = [y esquerra, y dreta]
 *   errorMitja(P, r)       mitjana de les distàncies verticals, en cm
 *   comprovaX(…)           { ok, tipus, … }
 *   valida(o)              l'estat desat, o un de nou si no és bo
 * ARQUITECTURA: Pur, sense DOM. Les dades són inventades, però versemblants: ningú no hi
 *      té 12 anys, que és l'edat de la Nora.
 * DEPENDÈNCIES: cap
 * ============================================================================
 */
(function (arrel, fabrica) {
    'use strict';
    const api = fabrica();
    if (typeof module === 'object' && module.exports) module.exports = api;
    else arrel.Recta = api;
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';
    const PUNTS = [[6, 114], [7, 124], [7, 119], [8, 131], [9, 129], [9, 138], [10, 138], [11, 149], [13, 151], [13, 160], [14, 158], [15, 168]];
    const X = [5, 16], // els extrems de la recta són en aquestes edats
        Y = [90, 190];
    const NORA = 12,
        GRAN = 30,
        MARGE_ERROR = 4; // cm d'error mitjà que han de quedar per sota al pas 2

    function regressio(P) {
        const n = P.length,
            mx = P.reduce((s, p) => s + p[0], 0) / n,
            my = P.reduce((s, p) => s + p[1], 0) / n,
            sxy = P.reduce((s, p) => s + (p[0] - mx) * (p[1] - my), 0),
            sxx = P.reduce((s, p) => s + (p[0] - mx) ** 2, 0);
        return { m: sxy / sxx, n: my - (sxy / sxx) * mx };
    }
    const per = e => {
        const m = (e[1] - e[0]) / (X[1] - X[0]);
        return { m, n: e[0] - m * X[0] };
    };
    const val = (r, x) => r.m * x + r.n;
    const errorMitja = (P, r) => P.reduce((s, p) => s + Math.abs(p[1] - val(r, p[0])), 0) / P.length;
    const d1 = v => Math.round(v * 10) / 10;
    /** La recta de regressió amb una xifra decimal: la que es veu i amb què es calcula. */
    const MILLOR = (() => {
        const r = regressio(PUNTS);
        return { m: d1(r.m), n: d1(r.n) };
    })();

    const llegeix = t => {
        const m = /^\s*(\d{1,4})(?:[.,](\d{1,3}))?\s*(?:cm)?\s*$/.exec(String(t));
        return m ? Number(m[1] + '.' + (m[2] || '0')) : NaN;
    };
    /** A ull: val qualsevol alçada que no quedi lluny dels d'11 i 13 anys. */
    function comprovaUll(t) {
        const x = llegeix(t);
        if (Number.isNaN(x)) return { ok: false, tipus: 'buit' };
        return x >= 138 && x <= 168 ? { ok: true, valor: x } : { ok: false, tipus: 'lluny' };
    }
    function comprovaRecta(e) {
        const error = errorMitja(PUNTS, per(e));
        return { ok: error < MARGE_ERROR, error };
    }
    /** Quant dona la recta de l'ordinador a l'edat x. */
    function comprovaCalcul(t, x) {
        const v = llegeix(t),
            bo = d1(val(MILLOR, x));
        if (Number.isNaN(v)) return { ok: false, tipus: 'buit' };
        if (Math.abs(v - bo) <= 0.6) return { ok: true, valor: bo };
        return { ok: false, tipus: v === x ? 'edat' : 'mal' };
    }

    // ── Estat desat ─────────────────────────────────────────────────────────
    const nou = () => ({ versio: 1, pas: 1, fets: [false, false, false, false, false], ull: null, extrems: [150, 130], calcul: 0 });
    function valida(o) {
        const b = nou();
        if (!o || o.versio !== 1) return b;
        if (typeof o.ull === 'number' && o.ull >= 100 && o.ull <= 200) b.ull = o.ull;
        if (Array.isArray(o.extrems) && o.extrems.length === 2 && o.extrems.every(y => typeof y === 'number' && y >= Y[0] && y <= Y[1])) b.extrems = o.extrems;
        if ([0, 1, 2].includes(o.calcul)) b.calcul = o.calcul;
        const fet = Array.isArray(o.fets) ? o.fets.map(x => x === true) : [];
        const queda = [b.ull !== null, comprovaRecta(b.extrems).ok, true, true, true];
        for (let i = 0; i < 5 && fet[i] && queda[i]; i++) b.fets[i] = true;
        const fins = b.fets.filter(Boolean).length + 1;
        b.pas = Number.isInteger(o.pas) && o.pas >= 1 ? Math.min(o.pas, fins, 5) : 1;
        return b;
    }
    return { PUNTS, X, Y, NORA, GRAN, MARGE_ERROR, MILLOR, regressio, per, val, errorMitja, comprovaUll, comprovaRecta, comprovaCalcul, nou, valida };
});
