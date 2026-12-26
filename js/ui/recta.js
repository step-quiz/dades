/**
 * ============================================================================
 * PROJECTE: dades (Step Quiz, vanilla JS)
 * FITXER: js/ui/recta.js
 * ROL: L'experiment «La recta entre els punts», pas a pas. Desa dades:v1:recta.
 * ARQUITECTURA: La recta de l'ordinador no es veu fins que l'alumne ha posat la seva.
 * DEPENDÈNCIES: js/ui/marc.js, js/ui/pla.js, js/motor/recta.js
 * ============================================================================
 */
(function () {
    'use strict';
    const { el, mat } = window.Comu;
    const { nombre, p, titol, boto, taulell, missatges, camp, pregunta } = window.Marc;
    const { Recta: D, Pla, Textos } = window;
    const T = Textos.recta;
    /** «y = 5,6x + 82,8» */
    const equacio = q => mat(`y = ${nombre(q.m)}x ${q.n < 0 ? '−' : '+'} ${nombre(Math.abs(q.n))}`);
    const [I10, I15] = [10, 15].map(a => D.PUNTS.findIndex(q => q[0] === a));

    /** 1 · A ull. */
    function pas1(X) {
        const t = T.pas1,
            E = X.E,
            M = missatges(),
            g = Pla.munta({}),
            on = el('div', {}),
            accions = el('div', {});
        g.punts(D.PUNTS);
        g.nora(D.NORA, E.fets[0] ? E.ull : null);
        g.descriu(T.grafic(12));
        if (E.fets[0]) {
            M.di('info', t.be);
            X.continua(1, accions, true);
        } else
            on.append(
                camp(t.diu, 'cm', v => {
                    const r = D.comprovaUll(v);
                    if (!r.ok) {
                        M.di('mal', r.tipus === 'buit' ? Textos.buit : t.lluny);
                        return false;
                    }
                    E.ull = r.valor;
                    X.fet(1);
                    g.nora(D.NORA, r.valor);
                    M.di('info', t.be);
                    X.continua(1, accions);
                    return true;
                })
            );
        return [titol(t.titol), p(t.enunciat), taulell(g.node), on, M.caixa, accions];
    }

    /** 2 · La recta de l'alumne; després de la primera prova, amb les distàncies a la vista. */
    function pas2(X) {
        const t = T.pas2,
            E = X.E,
            M = missatges(),
            compte = el('div', {}),
            accions = el('div', {});
        let provat = E.fets[1];
        const g = Pla.munta({
            quanExtrems(e) {
                E.extrems = e;
                X.guarda();
                M.di();
                pinta();
            },
        });
        function pinta() {
            const r = D.per(E.extrems);
            g.teva(E.extrems, !E.fets[1]);
            if (!provat) return;
            g.errors(D.PUNTS, r);
            compte.replaceChildren(p(t.error(nombre(D.errorMitja(D.PUNTS, r))), 'total'));
        }
        g.punts(D.PUNTS);
        g.descriu(T.grafic(12));
        const jaesta = boto(t.jaesta, () => {
            const r = D.comprovaRecta(E.extrems);
            provat = true;
            pinta();
            if (!r.ok) return M.di('info', t.mal(nombre(r.error)));
            X.fet(2);
            acaba();
        });
        function acaba(sense) {
            jaesta.remove();
            pinta();
            M.di('be', t.be(nombre(D.errorMitja(D.PUNTS, D.per(E.extrems)))));
            X.continua(2, accions, sense);
        }
        pinta();
        accions.append(jaesta);
        if (E.fets[1]) acaba(true);
        return [titol(t.titol), p(t.enunciat), taulell(g.node), compte, M.caixa, accions];
    }

    /** 3 · La de regressió, i què vol dir el pendent. */
    function pas3(X) {
        const t = T.pas3,
            M = missatges(),
            g = Pla.munta({}),
            sota = el('div', {}),
            accions = el('div', {});
        g.punts(D.PUNTS);
        g.teva(X.E.extrems);
        g.millor(D.MILLOR);
        g.descriu(T.grafic(12));
        const fila = (nom, q, classe) => el('tr', {}, el('th', { scope: 'row' }, el('span', { class: 'mostra ' + classe }), nom), el('td', {}, equacio(q)));
        const acaba = sense => {
            M.di('be', t.be);
            X.continua(3, accions, sense);
        };
        if (X.E.fets[2]) acaba(true);
        else
            sota.append(
                ...pregunta(t.pregunta(nombre(D.MILLOR.m)), t.opcions, t.errors, 1, M, () => {
                    X.fet(3);
                    acaba();
                })
            );
        return [titol(t.titol), p(t.enunciat), taulell(g.node), el('table', { class: 'rectes-taula' }, el('tbody', {}, fila(t.teva, D.per(X.E.extrems), 'teva'), fila(t.seva, D.MILLOR, 'millor'))), sota, M.caixa, accions];
    }

    /** 4 · Predir als 12 anys, i als 30. */
    function pas4(X) {
        const t = T.pas4,
            E = X.E,
            M = missatges(),
            g = Pla.munta({}),
            on = el('div', {}),
            accions = el('div', {});
        g.punts(D.PUNTS);
        g.millor(D.MILLOR);
        g.nora(D.NORA, E.calcul || E.fets[3] ? D.val(D.MILLOR, D.NORA) : null);
        g.descriu(T.grafic(12));
        const demana = (x, quanBe) =>
            camp(t.pregunta(x), 'cm', v => {
                const r = D.comprovaCalcul(v, x);
                if (!r.ok) {
                    M.di('mal', r.tipus === 'buit' ? Textos.buit : t.errorsCalcul[r.tipus](x));
                    return false;
                }
                quanBe(r.valor);
                return true;
            });
        function dotze() {
            on.replaceChildren(
                demana(D.NORA, v => {
                    E.calcul = 1;
                    X.guarda();
                    g.nora(D.NORA, v);
                    M.di('be', t.be(nombre(v), nombre(E.ull)));
                    trenta();
                })
            );
        }
        function trenta() {
            on.replaceChildren(
                demana(D.GRAN, v => {
                    E.calcul = 2;
                    X.guarda();
                    M.di('info', t.be30(nombre(v)));
                    queha();
                })
            );
        }
        function queha() {
            on.replaceChildren(
                ...pregunta(t.queha, t.opcions, t.errors, 2, M, () => {
                    X.fet(4);
                    acaba();
                })
            );
        }
        function acaba(sense) {
            M.di('be', t.final);
            X.continua(4, accions, sense);
        }
        if (E.fets[3]) acaba(true);
        else [dotze, trenta, queha][E.calcul]();
        return [titol(t.titol), el('p', { class: 'total' }, equacio(D.MILLOR)), taulell(g.node), on, M.caixa, accions];
    }

    /** 5 · Una dada mal escrita: al mig o a la punta. */
    function pas5(X) {
        const t = T.pas5,
            M = missatges(),
            compte = el('div', {}),
            sota = el('div', {}),
            accions = el('div', {}),
            P = D.PUNTS.map(q => q.slice()),
            provats = new Set();
        const g = Pla.munta({
            quanPunt(i, v) {
                P[i][1] = v;
                if (Math.abs(v - D.PUNTS[i][1]) >= 25) provats.add(i);
                pinta();
            },
        });
        function pinta() {
            const r = D.regressio(P);
            g.punts(P, [I10, I15]);
            g.millor(r);
            compte.replaceChildren(p(t.pendent(nombre(r.m)), 'total'));
        }
        g.descriu(T.grafic(12));
        pinta();
        const torna = boto(
            t.torna,
            () => {
                P.forEach((q, i) => (q[1] = D.PUNTS[i][1]));
                pinta();
            },
            'segon'
        );
        const jaesta = boto(t.jaesta, () => {
            const falta = [I10, I15].find(i => !provats.has(i));
            if (falta !== undefined) return M.di('info', t.falta(D.PUNTS[falta][0]));
            M.di();
            jaesta.remove();
            sota.replaceChildren(
                ...pregunta(t.pregunta, t.opcions, [t.error, '', t.error], 1, M, () => {
                    X.fet(5);
                    acaba();
                })
            );
        });
        function acaba() {
            jaesta.remove();
            M.di('be', t.be);
            accions.replaceChildren(boto(Textos.acaba, () => window.navega('')));
        }
        accions.append(jaesta);
        if (X.E.fets[4]) acaba();
        return [titol(t.titol), p(t.enunciat), taulell(g.node), compte, el('div', { class: 'bloc' }, torna), sota, M.caixa, accions];
    }

    window.Experiments.recta = window.Marc.experiment({ clau: 'dades:v1:recta', nom: Textos.experiments.recta[0], passos: T.passos, valida: D.valida, nou: D.nou, pantalles: [pas1, pas2, pas3, pas4, pas5] });
})();
