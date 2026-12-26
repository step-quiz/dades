/**
 * ============================================================================
 * PROJECTE: dades (Step Quiz, vanilla JS)
 * FITXER: js/ui/linia.js
 * ROL: Nou persones sobre una recta d'euros: la balança del pas 1, i els punts que es
 *      toquen o s'arrosseguen als altres.
 *   munta({ valors, max, balanca, movibles, tocables, quan(valors), quanToca(i), quanSuport(s) }) → {
 *     node,
 *     valors(v)          canvia els valors
 *     suport(s, graus)   el suport, i quant s'inclina la balança (0: plana)
 *     marques(si)        ensenya la mitjana i la mediana
 *     tria(i, classe)    pinta una persona: 'be', 'mal' o ''
 *     descriu(text)      el que en diu un lector de pantalla
 *   }
 * ARQUITECTURA: SVG de 330 d'ample. Els punts que no hi caben l'un al costat de l'altre es
 *      posen a sobre. S'agafa el punt més proper al dit, encara que sigui petit. Colors a
 *      css/web.css. La balança gira amb l'atribut transform (la CSP no deixa posar style).
 * DEPENDÈNCIES: js/ui/comu.js, js/ui/textos.js, js/motor/mitjana.js
 * ============================================================================
 */
(function () {
    'use strict';
    const { svg } = window.Comu;
    const T = window.Textos.mitjana;
    const D = window.Mitjana;
    const W = 330,
        M = 18,
        R = 7.5;
    const r = v => Math.round(v * 100) / 100;

    function munta(op) {
        const H = op.balanca ? 210 : op.max > 50 ? 184 : 140, // amb la mitjana i la mediana a sota, si s'han de veure
            Y = op.balanca ? 122 : 104;
        const x = v => M + (v * (W - 2 * M)) / op.max;
        const E = { v: op.valors.slice(), s: null, marques: false };
        const pas = op.max > 50 ? 20 : 10;
        const ticks = Array.from({ length: Math.floor(op.max / pas) + 1 }, (_, i) => i * pas);
        const punts = E.v.map((v, i) =>
            svg('g', { 'class': 'persona' + (op.movibles || op.tocables ? ' activa' : ''), 'data-i': i }, svg('circle', { r: R, cx: 0, cy: 0 }))
        );
        const mitjana = svg('g', { class: 'marca mitjana' }, svg('path', { d: 'M0 3L-8 17H8Z' }), svg('text', { 'y': 32, 'text-anchor': 'middle' }, 'mitjana'));
        const mediana = svg('g', { class: 'marca mediana' }, svg('path', { d: 'M0 3V35' }), svg('text', { 'y': 50, 'text-anchor': 'middle' }, 'mediana'));
        const cos = svg(
            'g',
            {},
            svg('rect', { class: 'post', x: M - 12, y: Y, width: W - 2 * M + 24, height: 5, rx: 2.5 }),
            ticks.map(t => [svg('line', { class: 'eix', x1: x(t), x2: x(t), y1: Y + 5, y2: Y + 10 }), svg('text', { 'class': 'num', 'x': x(t), 'y': Y + 23, 'text-anchor': 'middle' }, t + ' €')]),
            punts
        );
        const suport = op.balanca
            ? svg('g', { 'class': 'nansa suport', 'role': 'slider', 'tabindex': 0, 'aria-label': T.pas1.suport, 'aria-valuemin': 0, 'aria-valuemax': op.max }, svg('circle', { class: 'toc', cx: 0, cy: 22, r: 26 }), svg('path', { class: 'boto-vora', d: 'M0 1L-15 34H15Z' }), svg('path', { class: 'fletxes', d: 'M-3 22L-7 26L-3 30M3 22L7 26L3 30' }))
            : null;
        const peus = op.balanca ? svg('g', { class: 'peus' }, svg('path', { d: `M${M - 6} ${Y + 5}V${H - 12}M${W - M + 6} ${Y + 5}V${H - 12}` })) : null;
        const node = svg('svg', { 'class': 'linia-punts' + (op.movibles || op.balanca ? ' movible' : ''), 'viewBox': `0 0 ${W} ${H}`, 'role': op.movibles || op.tocables || op.balanca ? 'group' : 'img' }, peus, cos, suport, mitjana, mediana);

        /** A quina alçada va cada punt: el primer nivell on no en toca cap altre. */
        function nivells() {
            const ordre = E.v.map((v, i) => [x(v), i]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
            const posats = [],
                n = [];
            ordre.forEach(([a, i]) => {
                let k = 0;
                while (posats.some(q => q.k === k && Math.abs(q.a - a) < 2 * R + 1)) k++;
                posats.push({ a, k });
                n[i] = k;
            });
            return n;
        }
        function pinta() {
            const n = nivells();
            punts.forEach((g, i) => {
                g.setAttribute('transform', `translate(${r(x(E.v[i]))} ${r(Y - R - 1 - n[i] * (2 * R + 1.5))})`);
                g.setAttribute('aria-label', T.persona(i + 1, E.v[i]));
                if (op.movibles) {
                    g.setAttribute('aria-valuenow', E.v[i]);
                    g.setAttribute('aria-valuetext', E.v[i] + ' €');
                }
            });
            const [a, b] = [D.mitjana(E.v), D.mediana(E.v)];
            [[mitjana, a], [mediana, b]].forEach(([g, v]) => {
                g.setAttribute('visibility', E.marques ? 'visible' : 'hidden');
                g.setAttribute('transform', `translate(${r(Math.max(28, Math.min(W - 28, x(v))))} ${Y + 24})`);
            });
        }
        const limita = v => Math.max(0, Math.min(op.max, Math.round(v)));
        function mou(i, v) {
            const q = limita(v);
            if (q === E.v[i]) return;
            E.v[i] = q;
            pinta();
            op.quan(E.v.slice());
        }
        const px = e => {
            const c = node.getBoundingClientRect();
            return [((e.clientX - c.left) * W) / c.width, ((e.clientY - c.top) * H) / c.height];
        };
        const deX = a => ((a - M) * op.max) / (W - 2 * M);
        const proper = e => {
            const [a, b] = px(e),
                n = nivells();
            let millor = null,
                cost = 26;
            E.v.forEach((v, i) => {
                const d = Math.hypot(x(v) - a, Y - R - 1 - n[i] * (2 * R + 1.5) - b);
                if (d < cost) [millor, cost] = [i, d];
            });
            return millor;
        };

        if (op.movibles) {
            let quin = null;
            node.addEventListener('pointerdown', e => {
                quin = proper(e);
                if (quin !== null) node.setPointerCapture(e.pointerId);
            });
            node.addEventListener('pointermove', e => quin !== null && mou(quin, deX(px(e)[0])));
            ['pointerup', 'pointercancel'].forEach(t => node.addEventListener(t, () => (quin = null)));
        }
        if (op.tocables)
            node.addEventListener('click', e => {
                const i = proper(e);
                if (i !== null) op.quanToca(i);
            });
        punts.forEach((g, i) => {
            if (!op.movibles && !op.tocables) return;
            g.setAttribute('tabindex', '0');
            g.setAttribute('role', op.movibles ? 'slider' : 'button');
            if (op.movibles) {
                g.setAttribute('aria-valuemin', 0);
                g.setAttribute('aria-valuemax', op.max);
            }
            g.addEventListener('keydown', e => {
                const d = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1, PageDown: -10, PageUp: 10 }[e.key];
                if (op.movibles && d) {
                    e.preventDefault();
                    mou(i, E.v[i] + d);
                } else if (op.tocables && (e.key === 'Enter' || e.key === ' ')) {
                    e.preventDefault();
                    op.quanToca(i);
                }
            });
        });
        function posaSuport(s, graus) {
            E.s = s;
            suport.setAttribute('transform', `translate(${r(x(s))} ${Y + 5})`);
            suport.setAttribute('aria-valuenow', s);
            suport.setAttribute('aria-valuetext', s + ' €');
            cos.setAttribute('transform', graus ? `rotate(${r(graus)} ${r(x(s))} ${Y + 5})` : '');
            peus.setAttribute('visibility', graus === undefined ? 'visible' : 'hidden');
        }
        if (suport) {
            let agafat = false;
            const mouSuport = v => {
                const q = limita(v);
                if (q !== E.s) op.quanSuport(q);
            };
            node.addEventListener('pointerdown', e => {
                agafat = true;
                node.setPointerCapture(e.pointerId);
                mouSuport(deX(px(e)[0]));
            });
            node.addEventListener('pointermove', e => agafat && mouSuport(deX(px(e)[0])));
            ['pointerup', 'pointercancel'].forEach(t => node.addEventListener(t, () => (agafat = false)));
            suport.addEventListener('keydown', e => {
                const d = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1, PageDown: -5, PageUp: 5 }[e.key];
                if (!d) return;
                e.preventDefault();
                mouSuport(E.s + d);
            });
        }
        pinta();
        return {
            node,
            valors(v) {
                E.v = v.slice();
                pinta();
            },
            suport: posaSuport,
            marques(si) {
                E.marques = si;
                pinta();
            },
            tria: (i, classe) => punts.forEach((g, k) => ['be', 'mal'].forEach(c => g.classList.toggle(c, k === i && c === classe))),
            descriu: text => node.setAttribute('aria-label', text),
        };
    }
    window.Linia = { munta };
})();
