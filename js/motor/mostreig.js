/**
 * ============================================================================
 * PROJECTE: dades (Step Quiz, vanilla JS)
 * FITXER: js/motor/mostreig.js
 * ROL: L'experiment «Què vol dir ±3 %?»: una ciutat amb una proporció que ningú no
 *      sap, enquestes a n persones, el marge d'error, i el veredicte de tot el que
 *      escriu o mou l'alumne.
 *   enquesta(n, atzar)       quantes persones de n han dit que sí
 *   enquestes(k, n, atzar)   k enquestes de n persones, en percentatges
 *   nuvol(atzar)             les 100 enquestes de 40 persones del pas 3
 *   marge(n)                 98/√n, en punts percentuals
 *   comprovaX(…)             { ok, tipus, … } per a cada pregunta
 *   valida(o)                l'estat desat, o un de nou si no és bo
 * ARQUITECTURA: Pur, sense DOM. L'atzar entra de fora (js/motor/atzar.js).
 * DEPENDÈNCIES: cap
 * ============================================================================
 */
(function (arrel, fabrica) {
    'use strict';
    const api = fabrica();
    if (typeof module === 'object' && module.exports) module.exports = api;
    else arrel.Mostreig = api;
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';
    /** El valor que es busca. No surt a la pantalla fins al pas 5. És el de l'exemple de la sessió 5 de 2n. */
    const CIUTAT = { persones: 500000, si: 0.42 };
    const POCS = 40, // gent de cada enquesta als passos 1, 2 i 3
        ENQUESTES = 100, // punts de cada núvol
        GENT = 1000, // gent de l'enquesta del pas 5
        MAXIM = 10000,
        ESCALA = [10, 75]; // el gràfic no comença al 0

    // Amb reposició: amb 500.000 persones no es nota si algú surt dos cops.
    const persones = (n, atzar) => Array.from({ length: n }, () => (atzar.real() < CIUTAT.si ? 1 : 0));
    function enquesta(n, atzar) {
        let k = 0;
        for (let i = 0; i < n; i++) if (atzar.real() < CIUTAT.si) k++;
        return k;
    }
    const enquestes = (k, n, atzar) => Array.from({ length: k }, () => (100 * enquesta(n, atzar)) / n);

    /** Marge d'error (95 %), en punts: la fórmula del full de 2n, =0,98/ARREL(n), per a un resultat del 50 %. */
    const marge = n => 98 / Math.sqrt(n);
    const mitjana = v => v.reduce((s, x) => s + x, 0) / v.length;
    const dins = (v, de, a) => v.filter(x => x >= de - 1e-9 && x <= a + 1e-9).length;
    /** Quines franges resultat ± m no agafen el valor de la ciutat. */
    const fallen = (v, m) => v.map(x => Math.abs(x - 100 * CIUTAT.si) > m + 1e-9);

    // ── El que escriu l'alumne ──────────────────────────────────────────────
    /** «42,5», «42.5», «42,5 %» → 42.5 */
    function decimal(t) {
        const m = /^\s*(\d{1,3})(?:[.,](\d{1,3}))?\s*%?\s*$/.exec(String(t));
        return m ? Number(m[1] + '.' + (m[2] || '0')) : NaN;
    }
    /** «1.000», «1000», «1 000» → 1000 */
    function enter(t) {
        const s = String(t).replace(/[\s.]/g, '');
        return /^\d{1,7}$/.test(s) ? Number(s) : NaN;
    }
    const prop = (a, b, d) => Math.abs(a - b) <= (d || 0.5) + 1e-9;

    function comprovaPercentatge(t, si, n) {
        const x = decimal(t),
            p = (100 * si) / n;
        if (Number.isNaN(x)) return { ok: false, tipus: 'buit' };
        if (prop(x, p)) return { ok: true };
        if (x === si) return { ok: false, tipus: 'compte' };
        if (prop(x, 100 - p) || x === n - si) return { ok: false, tipus: 'no' };
        return { ok: false, tipus: 'mal' };
    }
    /** A dins n'hi ha d'haver unes 95 de 100: de 93 a 97. */
    function comprovaFranja(v, de, a) {
        const k = dins(v, de, a);
        return k > 97 ? { ok: false, tipus: 'ampla', k } : k < 93 ? { ok: false, tipus: 'estreta', k } : { ok: true, k };
    }
    /** El núvol del pas 3. Un de cada 2.000 no tindria cap franja que valgués: aquell es torna a fer. */
    function nuvol(atzar) {
        const val = v => {
            for (let de = ESCALA[0]; de < 42; de++) for (let a = 43; a <= ESCALA[1]; a++) if (comprovaFranja(v, de, a).ok) return true;
            return false;
        };
        let v;
        do v = enquestes(ENQUESTES, POCS, atzar);
        while (!val(v));
        return v;
    }
    function comprovaMeitat(t, de, a) {
        const x = decimal(t),
            m = (a - de) / 2;
        if (Number.isNaN(x)) return { ok: false, tipus: 'buit' };
        if (prop(x, m)) return { ok: true, marge: m, mig: (a + de) / 2 };
        return { ok: false, tipus: prop(x, 2 * m) ? 'sencera' : 'mal' };
    }
    /** Al pas 4: ±3 % vol dir de 2,9 a 3,1 un cop arrodonit a una xifra. */
    function comprovaGent(t) {
        const n = enter(t);
        if (!(n >= POCS && n <= MAXIM)) return { ok: false, tipus: 'rang' };
        const m = Math.round(marge(n) * 10) / 10;
        return { ok: m >= 2.9 && m <= 3.1, tipus: m > 3.1 ? 'massa' : 'passat', n, marge: m };
    }
    /** Els dos extrems de p ± 3, en l'ordre que sigui. */
    function comprovaInterval(t1, t2, p) {
        const v = [decimal(t1), decimal(t2)];
        if (v.some(Number.isNaN)) return { ok: false, tipus: 'buit', quin: v.findIndex(Number.isNaN) };
        v.sort((a, b) => a - b);
        const be = [prop(v[0], p - 3, 0.6), prop(v[1], p + 3, 0.6)];
        return be[0] && be[1] ? { ok: true } : { ok: false, tipus: 'mal', quin: be[0] ? 1 : 0 };
    }

    // ── Estat desat ─────────────────────────────────────────────────────────
    const nou = () => ({ versio: 1, pas: 1, fets: [false, false, false, false, false], primera: null, inici: null, altres: [], cent: null, franja: ESCALA.slice(), marge: null, provats: [], una: null });
    const percentatge = x => typeof x === 'number' && x >= 0 && x <= 100;
    function valida(o) {
        const b = nou();
        if (!o || o.versio !== 1) return b;
        const fet = Array.isArray(o.fets) ? o.fets.map(x => x === true) : [];
        if (Array.isArray(o.primera) && o.primera.length === POCS && o.primera.every(x => x === 0 || x === 1)) b.primera = o.primera;
        if ([0, 1, 2].includes(o.inici)) b.inici = o.inici;
        if (Array.isArray(o.altres) && o.altres.length <= 5 && o.altres.every(percentatge)) b.altres = o.altres;
        if (Array.isArray(o.cent) && o.cent.length === ENQUESTES && o.cent.every(percentatge)) b.cent = o.cent;
        if (Array.isArray(o.franja) && o.franja.length === 2 && o.franja.every(Number.isInteger) && ESCALA[0] <= o.franja[0] && o.franja[0] < o.franja[1] && o.franja[1] <= ESCALA[1]) b.franja = o.franja;
        if (typeof o.marge === 'number' && o.marge > 0 && o.marge <= 50) b.marge = o.marge;
        if (Array.isArray(o.provats) && o.provats.length <= 50 && o.provats.every(n => Number.isInteger(n) && n >= POCS && n <= MAXIM)) b.provats = o.provats;
        if (Number.isInteger(o.una) && o.una >= 0 && o.una <= GENT) b.una = o.una;
        // un pas només és fet si hi ha el que n'ha de quedar, i si ho són tots els d'abans
        const queda = [b.primera && b.inici !== null, b.altres.length === 5, b.cent && b.marge, b.provats.some(n => comprovaGent(n).ok), b.una !== null];
        for (let i = 0; i < 5 && fet[i] && queda[i]; i++) b.fets[i] = true;
        const fins = b.fets.filter(Boolean).length + 1;
        b.pas = Number.isInteger(o.pas) && o.pas >= 1 ? Math.min(o.pas, fins, 5) : 1;
        return b;
    }
    return { CIUTAT, POCS, ENQUESTES, GENT, MAXIM, ESCALA, persones, enquesta, enquestes, marge, mitjana, dins, fallen, decimal, enter, comprovaPercentatge, nuvol, comprovaFranja, comprovaMeitat, comprovaGent, comprovaInterval, nou, valida };
});
