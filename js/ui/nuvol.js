/**
 * ============================================================================
 * PROJECTE: dades (Step Quiz, vanilla JS)
 * FITXER: js/ui/nuvol.js
 * ROL: El gràfic de tot l'experiment: un eix de percentatges i, a sobre, una
 *      enquesta a cada fila.
 *   munta(quan, [min, max, pas]) → {
 *     node,
 *     punts(valors, etiquetes)   cada enquesta, un punt; amb etiquetes, també el nombre
 *     franja(de, a, movible)     la franja; movible: les vores s'arrosseguen, o van amb
 *                                les fletxes, i cada canvi crida quan(de, a). Sense
 *                                arguments, l'esborra
 *     barres(valors, marge, fallen, teva, real)   cada enquesta, una franja petita
 *     descriu(text)              el que en diu un lector de pantalla
 *     enfoca()                   el focus, a la vora esquerra
 *   }
 * ARQUITECTURA: SVG de 330 d'ample; si no es diu res, l'eix va de 10 a 75 %
 *      (Mostreig.ESCALA), i el que cau fora es dibuixa a la vora. Colors a css/web.css.
 * DEPENDÈNCIES: js/ui/comu.js, js/ui/textos.js, js/motor/mostreig.js
 * ============================================================================
 */
(function () {
    'use strict';
    const { svg } = window.Comu;
    const T = window.Textos.marge;
    const W = 330,
        MARGE = 14,
        DALT = 26,
        BASE = 230,
        H = 268;
    const r = v => Math.round(v * 100) / 100;

    function munta(quan, escala) {
        const [MIN, MAX, PAS] = escala || [...window.Mostreig.ESCALA, 10];
        const x = p => MARGE + ((Math.max(MIN, Math.min(MAX, p)) - MIN) * (W - 2 * MARGE)) / (MAX - MIN);
        const capa = nom => svg('g', { class: nom });
        const [eix, banda, dades, anses] = ['escala', 'banda', 'dades', 'anses'].map(capa);
        for (let p = Math.ceil(MIN / PAS) * PAS; x(p) <= W - MARGE - 8 && p < MAX; p += PAS)
            eix.append(svg('line', { class: 'guia', x1: x(p), x2: x(p), y1: DALT - 8, y2: BASE }), svg('text', { 'class': 'num', 'x': x(p), 'y': H - 6, 'text-anchor': 'middle' }, p + ' %'));
        eix.append(svg('line', { class: 'eix', x1: x(MIN), x2: x(MAX), y1: BASE, y2: BASE }));
        const node = svg('svg', { class: 'nuvol', viewBox: `0 0 ${W} ${H}`, role: 'img' }, eix, banda, dades, anses);
        const fila = (i, n) => DALT + (i + 0.5) * Math.min(30, (BASE - DALT - 6) / n);

        function punts(v, etiquetes) {
            dades.replaceChildren(
                ...v.flatMap((p, i) => {
                    const y = r(fila(i, v.length));
                    return [svg('circle', { class: 'punt', cx: r(x(p)), cy: y, r: v.length > 10 ? 3.2 : 7 }), etiquetes ? svg('text', { class: 'num fort', x: r(x(p)) + 14, y: y + 5 }, etiquetes[i]) : null].filter(Boolean);
                })
            );
        }
        function barres(v, marge, fallen, teva, real) {
            const barra = (p, y, classe) => svg('line', { class: 'barra ' + classe, x1: r(x(p - marge)), x2: r(x(p + marge)), y1: y, y2: y });
            dades.replaceChildren(
                ...v.map((p, i) => barra(p, r(DALT + 4 + ((i + 0.5) * (BASE - DALT - 10)) / v.length), fallen[i] ? 'falla' : '')),
                svg('line', { class: 'real', x1: x(real), x2: x(real), y1: 4, y2: BASE }),
                barra(teva.valor, 14, 'teva' + (teva.falla ? ' falla' : ''))
            );
        }

        // ── La franja ───────────────────────────────────────────────────────
        const E = { v: [MIN, MAX], movible: false };
        const rect = svg('rect', { class: 'fons', y: DALT - 8, height: BASE - DALT + 8 });
        const vores = [0, 1].map(() => svg('line', { class: 'vora', y1: DALT - 8, y2: BASE }));
        const nums = [0, 1].map(k => svg('text', { 'class': 'num fort', 'y': 13, 'text-anchor': k ? 'start' : 'end' }));
        const nanses = [0, 1].map(k => {
            const g = svg('g', { 'class': 'nansa', 'role': 'slider', 'tabindex': 0, 'aria-label': T.pas3.vores[k], 'aria-valuemin': MIN, 'aria-valuemax': MAX }, svg('circle', { class: 'toc', cx: 0, cy: 0, r: 22 }), svg('circle', { class: 'boto-vora', cx: 0, cy: 0, r: 12 }), svg('path', { class: 'fletxes', d: 'M-3 -4L-7 0L-3 4M3 -4L7 0L3 4' }));
            g.addEventListener('keydown', e => {
                const d = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1, PageDown: -5, PageUp: 5 }[e.key];
                if (!d) return;
                e.preventDefault();
                mou(k, E.v[k] + d);
            });
            return g;
        });
        function pinta() {
            const [a, b] = E.v.map(x);
            rect.setAttribute('x', r(a));
            rect.setAttribute('width', r(b - a));
            [a, b].forEach((c, k) => {
                vores[k].setAttribute('x1', r(c));
                vores[k].setAttribute('x2', r(c));
                // el nombre, cap enfora si hi cap
                const cap = k ? c < W - 44 : c > 44;
                nums[k].setAttribute('x', r(c) + (cap ? 0 : k ? -4 : 4) + (k ? 3 : -3) * (cap ? 1 : 0));
                nums[k].setAttribute('text-anchor', (k === 1) === cap ? 'start' : 'end');
                nums[k].textContent = E.movible ? E.v[k] + ' %' : '';
                nanses[k].setAttribute('transform', `translate(${r(c)} ${BASE})`);
                nanses[k].setAttribute('aria-valuenow', E.v[k]);
                nanses[k].setAttribute('aria-valuetext', E.v[k] + ' %');
            });
        }
        function mou(k, valor) {
            const v = Math.round(k ? Math.max(E.v[0] + 2, Math.min(MAX, valor)) : Math.min(E.v[1] - 2, Math.max(MIN, valor)));
            if (v === E.v[k]) return;
            E.v[k] = v;
            pinta();
            quan(E.v[0], E.v[1]);
        }
        function franja(de, a, movible) {
            if (de === undefined) {
                banda.replaceChildren();
                anses.replaceChildren();
                return;
            }
            E.v = [de, a];
            E.movible = !!movible;
            node.setAttribute('role', movible ? 'group' : 'img');
            node.classList.toggle('movible', E.movible);
            banda.replaceChildren(rect, ...vores, ...nums);
            anses.replaceChildren(...(movible ? nanses : []));
            pinta();
        }
        let quina = null;
        const valor = e => {
            const c = node.getBoundingClientRect();
            return MIN + ((((e.clientX - c.left) * W) / c.width - MARGE) * (MAX - MIN)) / (W - 2 * MARGE);
        };
        node.addEventListener('pointerdown', e => {
            if (!E.movible || !anses.childNodes.length) return;
            const p = valor(e);
            quina = Math.abs(p - E.v[0]) < Math.abs(p - E.v[1]) ? 0 : 1;
            node.setPointerCapture(e.pointerId);
            mou(quina, p);
        });
        node.addEventListener('pointermove', e => quina !== null && mou(quina, valor(e)));
        ['pointerup', 'pointercancel'].forEach(t => node.addEventListener(t, () => (quina = null)));

        return { node, punts, barres, franja, descriu: text => node.setAttribute('aria-label', text), enfoca: () => nanses[0].focus({ preventScroll: true }) };
    }

    /** Les 40 persones: plens, els que han dit que sí. */
    function gent(v) {
        const si = v.filter(Boolean).length;
        return svg(
            'svg',
            { 'class': 'gent', 'viewBox': '0 0 330 132', 'role': 'img', 'aria-label': T.pas1.gent(si, v.length - si) },
            v.map((s, i) => svg('circle', { class: s ? 'si' : 'no', cx: 16.5 + 33 * (i % 10), cy: 16.5 + 33 * Math.floor(i / 10), r: 12 }))
        );
    }
    window.Nuvol = { munta, gent };
})();
