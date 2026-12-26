/**
 * ============================================================================
 * PROJECTE: dades (Step Quiz, vanilla JS)
 * FITXER: js/ui/marge.js
 * ROL: L'experiment «Què vol dir ±3 %?», pas a pas. Desa dades:v1:marge.
 * ARQUITECTURA: El valor de la ciutat no es veu enlloc fins al pas 5. Res no es mou sol:
 *      el gràfic només canvia quan l'alumne prem un botó o mou una vora.
 * DEPENDÈNCIES: js/ui/marc.js, js/ui/nuvol.js, js/motor/mostreig.js, js/motor/atzar.js
 * ============================================================================
 */
(function () {
    'use strict';
    const { el, frase, anuncia, enter } = window.Comu;
    const { nombre, junt, p, titol, boto, taulell, tactil, focus, missatges, camp, pregunta } = window.Marc;
    const { Mostreig: D, Atzar, Nuvol, Textos } = window;
    const T = Object.assign({}, Textos, Textos.marge);
    const llavor = window.crypto && crypto.getRandomValues ? crypto.getRandomValues(new Uint32Array(1))[0] : Date.now() >>> 0;
    const atzar = Atzar.crea(llavor);

    const primera = E => (100 * E.primera.filter(Boolean).length) / D.POCS;

    /** 1 · Quaranta persones, i què se'n pot dir. */
    function pas1(X) {
        const E = X.E,
            M = missatges(),
            t = T.pas1,
            on = el('div', {}),
            sota = el('div', {}),
            M2 = missatges(),
            accions = el('div', {});
        function gent() {
            on.replaceChildren(taulell(Nuvol.gent(E.primera)), p(t.plens));
            if (E.fets[0]) return acaba(true);
            const si = E.primera.filter(Boolean).length;
            on.append(
                camp(t.percentatge, '%', v => {
                    const r = D.comprovaPercentatge(v, si, D.POCS);
                    if (r.ok) {
                        M.di('be', t.be(nombre(primera(E))));
                        prediccio();
                    } else M.di('mal', t.errors[r.tipus] || T.buit);
                    return r.ok;
                })
            );
        }
        const opcions = () => t.opcions.map(f => f(nombre(primera(E))));
        function prediccio() {
            sota.replaceChildren(
                ...pregunta(t.pregunta, opcions(), null, null, M2, i => {
                    E.inici = i;
                    X.fet(1);
                    M2.di('info', t.apuntat);
                    X.continua(1, accions);
                })
            );
            focus(sota.querySelector('.opcio'));
        }
        function acaba() {
            on.append(p(t.be(nombre(primera(E)))));
            sota.replaceChildren(el('p', { class: 'pregunta' }, t.pregunta), p('«' + opcions()[E.inici] + '»', 'dit'));
            X.continua(1, accions, true);
        }
        if (E.primera) gent();
        else
            on.append(
                boto(t.fes, () => {
                    E.primera = D.persones(D.POCS, atzar);
                    X.guarda();
                    gent();
                    focus(on.querySelector('.camp'));
                })
            );
        return [titol(t.titol), p(t.enunciat), on, M.caixa, sota, M2.caixa, accions];
    }

    /** 2 · Cinc enquestes més: per què no surt sempre el mateix. */
    function pas2(X) {
        const E = X.E,
            M = missatges(),
            t = T.pas2,
            g = Nuvol.munta(),
            sota = el('div', {});
        function pinta() {
            const v = [primera(E), ...E.altres];
            g.punts(
                v,
                v.map(x => nombre(x) + ' %')
            );
            g.descriu(v.map(x => nombre(x) + ' %').join(', '));
        }
        const boto5 = boto(t.fes, () => {
            E.altres.push(D.enquestes(1, D.POCS, atzar)[0]);
            X.guarda();
            pinta();
            anuncia(t.surt(nombre(E.altres[E.altres.length - 1])));
            if (E.altres.length === 5) {
                demana();
                focus(sota.querySelector('.opcio'));
            }
        });
        function demana() {
            boto5.remove();
            sota.replaceChildren(
                ...pregunta(t.pregunta, t.opcions, t.errors, 1, M, () => {
                    X.fet(2);
                    M.di('be', t.be);
                    X.continua(2, accions);
                })
            );
        }
        const accions = el('div', {});
        pinta();
        if (E.fets[1]) {
            M.di('be', t.be);
            X.continua(2, accions, true);
        } else if (E.altres.length === 5) demana();
        else sota.append(boto5);
        return [titol(t.titol), p(t.enunciat), taulell(g.node), sota, M.caixa, accions];
    }

    const descripcio = v => T.grafic(v.length, nombre(Math.min(...v)), nombre(Math.max(...v)));

    /** 3 · Cent enquestes: la franja on cauen gairebé totes, i el marge. */
    function pas3(X) {
        const E = X.E,
            M = missatges(),
            t = T.pas3,
            text = p(t.enunciat),
            compte = el('p', { 'class': 'total', 'aria-live': 'polite' }),
            sota = el('div', {});
        const g = Nuvol.munta((de, a) => {
            E.franja = [de, a];
            X.guarda();
            M.di();
            conta();
        });
        const conta = () => {
            const k = D.dins(E.cent, E.franja[0], E.franja[1]);
            compte.textContent = t.compte(k, D.ENQUESTES - k);
        };
        function nuvol() {
            g.punts(E.cent);
            g.descriu(descripcio(E.cent));
            conta();
            if (E.fets[2]) {
                g.franja(E.franja[0], E.franja[1]);
                M.di('be', t.be(nombre((E.franja[0] + E.franja[1]) / 2), nombre(E.marge)));
                return X.continua(3, sota, true);
            }
            g.franja(E.franja[0], E.franja[1], true);
            text.replaceChildren(...frase(t.mou));
            sota.replaceChildren(
                boto(t.jaesta, () => {
                    const r = D.comprovaFranja(E.cent, E.franja[0], E.franja[1]);
                    if (!r.ok) return M.di('mal', t[r.tipus](r.k));
                    M.di();
                    demana();
                })
            );
        }
        function demana() {
            const [de, a] = E.franja;
            g.franja(de, a);
            sota.replaceChildren(
                camp(t.pregunta(de, a), '', v => {
                    const r = D.comprovaMeitat(v, de, a);
                    if (!r.ok) {
                        M.di('mal', t.errors[r.tipus] || T.buit);
                        return false;
                    }
                    E.marge = r.marge;
                    X.fet(3);
                    M.di('be', t.be(nombre(r.mig), nombre(r.marge)));
                    X.continua(3, sota);
                    return true;
                })
            );
            focus(sota.querySelector('.camp'));
        }
        if (E.cent) nuvol();
        else
            sota.append(
                boto(t.fes, () => {
                    E.cent = D.nuvol(atzar);
                    E.franja = D.ESCALA.slice();
                    X.guarda();
                    nuvol();
                    g.enfoca();
                })
            );
        return [titol(t.titol), text, taulell(g.node), compte, M.caixa, sota];
    }

    /** 4 · Quantes persones calen per a ±3 %. */
    function pas4(X) {
        const E = X.E,
            M = missatges(),
            t = T.pas4,
            g = Nuvol.munta(),
            peu = p('', 'petit'),
            cos = el('tbody', {}),
            sota = el('div', {}),
            accions = el('div', {}),
            M2 = missatges();
        const c = enter(el('input', { 'class': 'camp', 'id': 'gent', 'type': 'text', 'inputmode': 'numeric', 'autocomplete': 'off', 'maxlength': 7 }), envia);
        function taula(ara) {
            const files = [[D.POCS, E.marge], ...E.provats.filter(n => n !== D.POCS).map(n => [n, D.marge(n)])].sort((a, b) => a[0] - b[0]);
            cos.replaceChildren(...files.map(([n, m]) => el('tr', { class: n === ara ? 'ara' : null }, el('td', {}, nombre(n)), el('td', {}, `±${nombre(m)} %`))));
        }
        function dibuixa(n) {
            const v = D.enquestes(D.ENQUESTES, n, atzar),
                mig = D.mitjana(v),
                m = D.marge(n);
            g.punts(v);
            g.franja(mig - m, mig + m);
            g.descriu(descripcio(v));
            peu.replaceChildren(...frase(t.franja));
        }
        function envia() {
            const r = D.comprovaGent(c.value);
            c.classList.toggle('mal', r.tipus === 'rang');
            if (r.tipus === 'rang') return M.di('mal', t.rang);
            E.provats = [...E.provats.filter(n => n !== r.n), r.n].slice(-8);
            // el que ja val no es pot perdre de la llista
            if (E.fets[3] && !E.provats.some(n => D.comprovaGent(n).ok)) E.provats.unshift(D.GENT);
            X.guarda();
            const teva = r.n === D.POCS, // aquesta ja la va fer al pas 3, amb la seva franja
                m = nombre(teva ? E.marge : r.marge);
            if (teva) dePas3();
            else dibuixa(r.n);
            taula(r.n);
            if (r.ok) {
                M.di('be', t.be(nombre(r.n), m));
                if (!sota.childNodes.length && !E.fets[3]) demana();
            } else M.di('info', t[sota.childNodes.length || E.fets[3] ? 'surt' : r.tipus](nombre(r.n), m));
            if (!tactil) c.select();
        }
        function demana() {
            sota.replaceChildren(
                ...pregunta(t.pregunta, t.opcions, t.errors, 1, M2, () => {
                    X.fet(4);
                    M2.di('be', t.meitat);
                    X.continua(4, accions);
                })
            );
        }
        function dePas3() {
            g.punts(E.cent);
            g.descriu(descripcio(E.cent));
            g.franja(E.franja[0], E.franja[1]);
            peu.replaceChildren();
        }
        dePas3();
        taula(D.POCS);
        if (E.fets[3]) {
            M2.di('be', t.meitat);
            X.continua(4, accions, true);
        } else if (E.provats.some(n => D.comprovaGent(n).ok)) demana();
        return [
            titol(t.titol),
            p(t.enunciat),
            taulell(g.node),
            peu,
            el('div', { class: 'linia prova' }, el('label', { for: 'gent' }, t.persones), c, boto(t.prova, envia, 'curt')),
            M.caixa,
            el('table', { class: 'provats' }, el('thead', {}, el('tr', {}, el('th', { scope: 'col' }, t.persones), el('th', { scope: 'col' }, t.marge))), cos),
            sota,
            M2.caixa,
            accions,
        ];
    }

    /** 5 · Una sola enquesta, i després el valor de la ciutat. */
    function pas5(X) {
        const E = X.E,
            M = missatges(),
            t = T.pas5,
            on = el('div', {}),
            sota = el('div', {}),
            accions = el('div', {});
        const real = 100 * D.CIUTAT.si;
        const valor = () => (100 * E.una) / D.GENT,
            rodo = () => Math.round(valor()),
            extrems = () => [rodo() - 3, rodo() + 3];
        function resultat() {
            const camps = t.extrems.map(nom => enter(el('input', { 'class': 'camp', 'type': 'text', 'inputmode': 'decimal', 'autocomplete': 'off', 'maxlength': 6, 'aria-label': nom }), envia));
            function envia() {
                const r = D.comprovaInterval(camps[0].value, camps[1].value, rodo());
                camps.forEach((c, i) => c.classList.toggle('mal', !r.ok && r.quin === i));
                if (!r.ok) {
                    M.di('mal', r.tipus === 'buit' ? T.buit : t.mal);
                    return focus(camps[r.quin]);
                }
                M.di();
                destapa(false);
            }
            on.replaceChildren(p(t.surt(rodo())), el('div', { class: 'linia interval' }, t.entre[0], camps[0], t.entre[1], camps[1], t.entre[2]), el('div', { class: 'bloc' }, boto(T.comprova, envia)));
        }
        function destapa(ja) {
            const g = Nuvol.munta(null, [32, 52, 5]), // més a prop: les franges fan 6 punts
                text = el('div', {});
            on.replaceChildren(p(t.interval(rodo(), ...extrems())), text);
            const fes = boto(ja ? t.altres : t.cent, () => {
                const v = D.enquestes(D.ENQUESTES, D.GENT, atzar),
                    m = D.marge(D.GENT),
                    f = D.fallen(v, m),
                    k = f.filter(Boolean).length,
                    teva = !D.fallen([valor()], m)[0];
                g.barres(v, m, f, { valor: valor(), falla: !teva }, real);
                g.descriu(t.grafic(k, teva));
                text.replaceChildren(taulell(g.node), p(t.ratlla(nombre(real))), p(t.fallen(k), 'total'), teva || !k ? '' : p(t.tevaFalla));
                fes.textContent = t.altres;
                fes.classList.add('segon');
                anuncia(t.fallen(k));
                if (k && !sota.childNodes.length && !E.fets[4]) demana();
            });
            on.append(el('div', { class: 'bloc' }, fes));
            if (ja) fes.click();
            else focus(fes);
        }
        function demana() {
            sota.replaceChildren(
                ...pregunta(
                    t.pregunta(rodo()),
                    t.opcions.map(f => f(...extrems())),
                    t.errors,
                    2,
                    M,
                    () => {
                        X.fet(5);
                        M.di('be', t.be);
                        acaba();
                    }
                )
            );
        }
        function acaba() {
            accions.replaceChildren(
                p(t.inici(T.pas1.opcions[E.inici](nombre(primera(E)))), 'dit'),
                boto(Textos.acaba, () => window.navega(''))
            );
        }
        if (E.fets[4]) {
            destapa(true);
            M.di('be', t.be);
            acaba();
        } else if (E.una !== null) resultat();
        else
            on.append(
                p(t.enunciat),
                boto(t.fes, () => {
                    E.una = D.enquesta(D.GENT, atzar);
                    X.guarda();
                    resultat();
                    focus(on.querySelector('.camp'));
                })
            );
        return [titol(t.titol), on, sota, M.caixa, accions];
    }
    window.Experiments.marge = window.Marc.experiment({ clau: 'dades:v1:marge', nom: T.experiments.marge[0], passos: T.passos, valida: D.valida, nou: D.nou, pantalles: [pas1, pas2, pas3, pas4, pas5] });
})();
