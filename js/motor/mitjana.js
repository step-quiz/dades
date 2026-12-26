/**
 * ============================================================================
 * PROJECTE: dades (Step Quiz, vanilla JS)
 * FITXER: js/motor/mitjana.js
 * ROL: L'experiment «La mitjana i la mediana»: les dades, els càlculs i el veredicte de
 *      cada pas.
 *   mitjana(v)  mediana(v)
 *   inclinacio(v, s)       graus que cau la balança amb el suport a s (positiu: dreta)
 *   comprovaX(…)           { ok, tipus, … }
 *   valida(o)              l'estat desat, o un de nou si no és bo
 * ARQUITECTURA: Pur, sense DOM.
 * DEPENDÈNCIES: cap
 * ============================================================================
 */
(function (arrel, fabrica) {
    'use strict';
    const api = fabrica();
    if (typeof module === 'object' && module.exports) module.exports = api;
    else arrel.Mitjana = api;
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';
    const AMICS = [5, 8, 10, 10, 12, 15, 18, 20, 28]; // mitjana 14, mediana 12
    const TROBA = 45, // el que es troba l'última persona al pas 3
        FINS = [40, 100]; // l'eix, als passos 1 i 2 i als altres
    const SOUS = [1200, 1200, 1300, 1300, 1400, 1400, 1500, 1600, 10700]; // mitjana 2.400, mediana 1.400

    const suma = v => v.reduce((s, x) => s + x, 0);
    const mitjana = v => suma(v) / v.length;
    function mediana(v) {
        const o = v.slice().sort((a, b) => a - b),
            m = o.length >> 1;
        return o.length % 2 ? o[m] : (o[m - 1] + o[m]) / 2;
    }
    /** La balança cau cap on hi ha més moment: suma de (valor − suport). Fins a 9 graus. */
    function inclinacio(v, s) {
        const d = mitjana(v) - s;
        return Math.abs(d) < 0.26 ? 0 : Math.max(-9, Math.min(9, d * 1.2));
    }

    const llegeix = t => {
        const m = /^\s*(\d{1,3}(?:\.\d{3})+|\d{1,6})(?:[.,](\d{1,2}))?\s*€?\s*$/.exec(String(t));
        return m ? Number(m[1].replace(/\./g, '') + '.' + (m[2] || '0')) : NaN;
    };
    function comprovaMitjana(t, v) {
        const x = llegeix(t);
        if (Number.isNaN(x)) return { ok: false, tipus: 'buit' };
        if (Math.abs(x - mitjana(v)) < 0.06) return { ok: true };
        return { ok: false, tipus: x === suma(v) ? 'suma' : 'mal' };
    }
    /** La i-èsima persona, amb totes en ordre: quantes en té a cada banda. */
    const comprovaMig = (i, n) => ({ ok: i === (n - 1) / 2, esquerra: i, dreta: n - 1 - i });
    const comprovaRepte1 = v => ({ ok: Math.abs(mitjana(v) - 20) <= 0.5 && mediana(v) === 10, mitjana: mitjana(v), mediana: mediana(v) });
    function comprovaRepte2(v) {
        const k = v.filter(x => x < mitjana(v)).length;
        return { ok: k === v.length - 1, k };
    }
    function comprovaMediana(t) {
        const x = llegeix(t);
        if (Number.isNaN(x)) return { ok: false, tipus: 'buit' };
        if (x === mediana(SOUS)) return { ok: true };
        return { ok: false, tipus: x === mitjana(SOUS) ? 'mitjana' : 'mal' };
    }

    // ── Estat desat ─────────────────────────────────────────────────────────
    const nou = () => ({ versio: 1, pas: 1, fets: [false, false, false, false, false], predit: null, valors: null, repte: 1 });
    function valida(o) {
        const b = nou();
        if (!o || o.versio !== 1) return b;
        if ([0, 1, 2].includes(o.predit)) b.predit = o.predit;
        if (Array.isArray(o.valors) && o.valors.length === 9 && o.valors.every(x => Number.isInteger(x) && x >= 0 && x <= FINS[1])) b.valors = o.valors;
        if (o.repte === 2) b.repte = 2;
        const fet = Array.isArray(o.fets) ? o.fets.map(x => x === true) : [];
        for (let i = 0; i < 5 && fet[i]; i++) b.fets[i] = true;
        if (b.fets[2] && b.predit === null) b.fets[2] = b.fets[3] = b.fets[4] = false;
        const fins = b.fets.filter(Boolean).length + 1;
        b.pas = Number.isInteger(o.pas) && o.pas >= 1 ? Math.min(o.pas, fins, 5) : 1;
        return b;
    }
    return { AMICS, TROBA, FINS, SOUS, suma, mitjana, mediana, inclinacio, comprovaMitjana, comprovaMig, comprovaRepte1, comprovaRepte2, comprovaMediana, nou, valida };
});
