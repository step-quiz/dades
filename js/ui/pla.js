/**
 * ============================================================================
 * PROJECTE: dades (Step Quiz, vanilla JS)
 * FITXER: js/ui/pla.js
 * ROL: El gràfic de punts de «La recta entre els punts»: edat a l'eix horitzontal i
 *      alçada al vertical.
 *   munta({ quanExtrems(e), quanPunt(i, y) }) → {
 *     node,
 *     punts(P, mobils)      els punts; mobils = números dels que es poden estirar
 *     teva(e, movible)      la recta de l'alumne, pels extrems e = [y esquerra, y dreta]
 *     millor(r)             la de regressió { m, n }; null, l'esborra
 *     errors(P, r)          les distàncies verticals dels punts a la recta; sense res, les esborra
 *     nora(x, y)            una ratlla a l'edat x i, si hi ha y, un punt a l'alçada y
 *     descriu(text)
 *   }
 * ARQUITECTURA: SVG de 330 × 280. S'arrossega cap amunt i cap avall; amb el teclat, les
 *      fletxes (1 cm) i RePàg i AvPàg (5 cm). Colors a css/web.css.
 * DEPENDÈNCIES: js/ui/comu.js, js/ui/textos.js, js/motor/recta.js
 * ============================================================================
 */
(function () {
    'use strict';
    const { svg } = window.Comu;
    const T = window.Textos.recta;
    const { X, Y } = window.Recta;
    const W = 330,
        H = 280,
        [ESQ, DRETA, DALT, BAIX] = [38, 312, 22, 238];
    const r = v => Math.round(v * 100) / 100;
    const x = v => ESQ + ((v - X[0]) * (DRETA - ESQ)) / (X[1] - X[0]);
    const y = v => BAIX - ((v - Y[0]) * (BAIX - DALT)) / (Y[1] - Y[0]);

    function munta(op) {
        const capa = nom => svg('g', { class: nom });
        const [graella, errors, rectes, noia, dades, anses] = ['escala', 'errors', 'rectes', 'nora', 'dades', 'anses'].map(capa);
        for (let v = X[0]; v <= X[1]; v++) graella.append(svg('line', { class: 'guia', x1: x(v), x2: x(v), y1: DALT, y2: BAIX }), v % 2 ? '' : svg('text', { 'class': 'num', 'x': x(v), 'y': BAIX + 16, 'text-anchor': 'middle' }, String(v)));
        for (let v = 100; v <= 180; v += 20) graella.append(svg('line', { class: 'guia', x1: ESQ, x2: DRETA, y1: y(v), y2: y(v) }), svg('text', { 'class': 'num', 'x': ESQ - 6, 'y': y(v) + 4, 'text-anchor': 'end' }, String(v)));
        graella.append(
            svg('path', { class: 'eix', d: `M${ESQ} ${DALT}V${BAIX}H${DRETA}` }),
            svg('text', { 'class': 'num', 'x': DRETA, 'y': BAIX + 33, 'text-anchor': 'end' }, T.eixos[0]),
            svg('text', { 'class': 'num', 'x': ESQ - 32, 'y': DALT - 9 }, T.eixos[1])
        );
        const node = svg('svg', { class: 'pla', viewBox: `0 0 ${W} ${H}`, role: 'group' }, graella, errors, rectes, noia, dades, anses);
        const E = { P: [], mobils: [], e: null };

        const linia = (r1, classe) => svg('line', { class: 'recta ' + classe, x1: x(X[0]), y1: r(y(r1.m * X[0] + r1.n)), x2: x(X[1]), y2: r(y(r1.m * X[1] + r1.n)) });
        let blava = null,
            taronja = null;
        const refes = () => rectes.replaceChildren(...[blava, taronja].filter(Boolean));

        /** Una cosa que puja i baixa: amb el dit o amb les fletxes. */
        function corredor(g, nom, valor, quan) {
            Object.entries({ 'role': 'slider', 'tabindex': 0, 'aria-orientation': 'vertical', 'aria-label': nom, 'aria-valuemin': Y[0], 'aria-valuemax': Y[1] }).forEach(([k, v]) => g.setAttribute(k, v));
            const posa = v => {
                g.setAttribute('aria-valuenow', v);
                g.setAttribute('aria-valuetext', v + ' cm');
            };
            const mou = v => quan(Math.max(Y[0], Math.min(Y[1], Math.round(v))));
            let agafat = false;
            g.addEventListener('pointerdown', e => {
                e.preventDefault();
                agafat = true;
                g.setPointerCapture(e.pointerId);
            });
            g.addEventListener('pointermove', e => {
                if (!agafat) return;
                const c = node.getBoundingClientRect();
                mou(Y[0] + ((BAIX - ((e.clientY - c.top) * H) / c.height) * (Y[1] - Y[0])) / (BAIX - DALT));
            });
            ['pointerup', 'pointercancel'].forEach(t => g.addEventListener(t, () => (agafat = false)));
            g.addEventListener('keydown', e => {
                const d = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1, PageUp: 5, PageDown: -5 }[e.key];
                if (!d) return;
                e.preventDefault();
                mou(valor() + d);
            });
            posa(valor());
            return posa;
        }

        const cercles = [];
        function punts(P, mobils) {
            E.P = P.map(q => q.slice());
            const nous = (mobils || []).join() !== E.mobils.join() || !cercles.length;
            if (nous) {
                E.mobils = mobils || [];
                cercles.length = 0;
                E.P.forEach((q, i) => {
                    const mobil = E.mobils.includes(i);
                    const g = svg('g', { class: 'dada' + (mobil ? ' nansa' : '') }, mobil ? svg('circle', { class: 'toc', cx: 0, cy: 0, r: 22 }) : null, svg('circle', { class: mobil ? 'boto-vora' : 'punt', cx: 0, cy: 0, r: mobil ? 9 : 5 }), mobil ? svg('path', { class: 'fletxes', d: 'M-3 -2L0 -5L3 -2M-3 2L0 5L3 2' }) : null);
                    const posa = mobil ? corredor(g, T.punt(q[0], q[1]), () => E.P[i][1], v => op.quanPunt(i, v)) : null;
                    cercles.push({ g, posa });
                });
                dades.replaceChildren(...cercles.map(c => c.g));
            }
            cercles.forEach(({ g, posa }, i) => {
                g.setAttribute('transform', `translate(${r(x(E.P[i][0]))} ${r(y(E.P[i][1]))})`);
                if (posa) posa(E.P[i][1]);
            });
        }

        let nanses = null;
        function teva(e, movible) {
            E.e = e.slice();
            const m = (e[1] - e[0]) / (X[1] - X[0]);
            blava = linia({ m, n: e[0] - m * X[0] }, 'teva');
            refes();
            if (movible && !nanses) {
                nanses = [0, 1].map(k => {
                    const g = svg('g', { class: 'nansa' }, svg('circle', { class: 'toc', cx: 0, cy: 0, r: 24 }), svg('circle', { class: 'boto-vora', cx: 0, cy: 0, r: 12 }), svg('path', { class: 'fletxes', d: 'M-4 -3L0 -7L4 -3M-4 3L0 7L4 3' }));
                    return {
                        g,
                        posa: corredor(g, T.extrems[k], () => E.e[k], v => {
                            const nou = E.e.slice();
                            nou[k] = v;
                            op.quanExtrems(nou);
                        }),
                    };
                });
                anses.replaceChildren(...nanses.map(n => n.g));
            }
            if (!movible) {
                nanses = null;
                anses.replaceChildren();
            }
            if (nanses)
                nanses.forEach(({ g, posa }, k) => {
                    g.setAttribute('transform', `translate(${x(X[k])} ${r(y(E.e[k]))})`);
                    posa(E.e[k]);
                });
        }
        return {
            node,
            punts,
            teva,
            millor(r1) {
                taronja = r1 ? linia(r1, 'millor') : null;
                refes();
            },
            errors: (P, r1) => errors.replaceChildren(...(P || []).map(q => svg('line', { class: 'error', x1: x(q[0]), x2: x(q[0]), y1: r(y(q[1])), y2: r(y(r1.m * q[0] + r1.n)) }))),
            nora: (a, b) => noia.replaceChildren(svg('line', { class: 'ratlla-nora', x1: x(a), x2: x(a), y1: DALT, y2: BAIX }), svg('text', { 'class': 'num fort', 'x': x(a), 'y': DALT - 6, 'text-anchor': 'middle' }, 'Nora'), ...(b === undefined || b === null ? [] : [svg('circle', { class: 'punt-nora', cx: x(a), cy: r(y(b)), r: 6.5 })])),
            descriu: text => node.setAttribute('aria-label', text),
        };
    }
    window.Pla = { munta };
})();
