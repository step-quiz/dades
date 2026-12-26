/**
 * ============================================================================
 * PROJECTE: dades (Step Quiz, vanilla JS)
 * FITXER: js/ui/mitjana.js
 * ROL: L'experiment «La mitjana i la mediana», pas a pas. Desa dades:v1:mitjana.
 * ARQUITECTURA: La balança només es mou quan l'alumne la deixa anar i mou el suport.
 * DEPENDÈNCIES: js/ui/marc.js, js/ui/linia.js, js/motor/mitjana.js
 * ============================================================================
 */
(function () {
    'use strict';
    const { el } = window.Comu;
    const { nombre, p, titol, boto, taulell, focus, missatges, camp, pregunta } = window.Marc;
    const { Mitjana: D, Linia, Textos } = window;
    const T = Textos.mitjana;
    const euros = v => v.map(x => nombre(x)).join(' · ') + ' €';
    const ambUn = () => [...D.AMICS.slice(0, 8), D.AMICS[8] + D.TROBA];

    /** 1 · La balança: el punt d'equilibri és la mitjana. */
    function pas1(X) {
        const t = T.pas1,
            M = missatges(),
            bona = D.mitjana(D.AMICS),
            sota = el('div', {}),
            accions = el('div', {});
        let anada = X.E.fets[0],
            lloc = anada ? bona : 20;
        const g = Linia.munta({ valors: D.AMICS, max: D.FINS[0], balanca: true, quanSuport: posa });
        g.descriu(T.grafic(D.AMICS.join(', ')));
        function posa(s) {
            if (sota.childNodes.length) return; // ja és plana, i es calcula
            lloc = s;
            const graus = D.inclinacio(D.AMICS, s);
            g.suport(s, anada ? graus : undefined);
            if (!anada) return;
            if (graus) return M.di('info', graus > 0 ? t.dreta : t.esquerra);
            M.di('be', t.plana(nombre(s)));
            calcula();
        }
        function calcula() {
            sota.replaceChildren(
                p(euros(D.AMICS), 'llista'),
                camp(t.calcula, '€', v => {
                    const r = D.comprovaMitjana(v, D.AMICS);
                    if (!r.ok) {
                        M.di('mal', t.errors[r.tipus] || Textos.buit);
                        return false;
                    }
                    M.di('be', t.be(nombre(bona)));
                    X.fet(1);
                    X.continua(1, accions);
                    return true;
                })
            );
        }
        g.suport(lloc, anada ? 0 : undefined);
        const deixa = boto(t.deixa, () => {
            anada = true;
            deixa.remove();
            posa(lloc);
        });
        if (X.E.fets[0]) {
            sota.append(p(euros(D.AMICS), 'llista'));
            M.di('be', t.be(nombre(bona)));
            X.continua(1, accions, true);
        }
        return [titol(t.titol), p(t.enunciat), taulell(g.node), X.E.fets[0] ? null : deixa, sota, M.caixa, accions];
    }

    /** 2 · La persona del mig és la mediana. */
    function pas2(X) {
        const t = T.pas2,
            M = missatges(),
            accions = el('div', {});
        const g = Linia.munta({
            valors: D.AMICS,
            max: D.FINS[0],
            tocables: true,
            quanToca(i) {
                if (accions.childNodes.length) return;
                const r = D.comprovaMig(i, 9);
                g.tria(i, r.ok ? 'be' : 'mal');
                if (!r.ok) return M.di('mal', t.mal(r.esquerra, r.dreta));
                M.di('be', t.be(D.AMICS[i]));
                X.fet(2);
                X.continua(2, accions);
            },
        });
        g.descriu(T.grafic(D.AMICS.join(', ')));
        if (X.E.fets[1]) {
            g.tria(4, 'be');
            M.di('be', t.be(D.AMICS[4]));
            X.continua(2, accions, true);
        }
        return [titol(t.titol), p(t.enunciat), taulell(g.node), M.caixa, accions];
    }

    const resum = v => T.resum(nombre(D.mitjana(v)), nombre(D.mediana(v)));

    /** 3 · Una persona es troba 45 €: què canvia més. */
    function pas3(X) {
        const t = T.pas3,
            E = X.E,
            M = missatges(),
            compte = el('div', {}),
            sota = el('div', {}),
            accions = el('div', {});
        const mira = v => compte.replaceChildren(p(resum(v), 'total'));
        let demanat = false;
        const g = Linia.munta({
            valors: E.fets[2] ? ambUn() : D.AMICS,
            max: D.FINS[1],
            movibles: E.predit !== null,
            quan(v) {
                mira(v);
                if (!demanat && !E.fets[2] && v[8] >= D.AMICS[8] + D.TROBA) demana();
            },
        });
        function demana() {
            demanat = true;
            sota.replaceChildren(
                ...pregunta(t.pregunta, t.perque, t.errors, 2, M, () => {
                    X.fet(3);
                    acaba();
                })
            );
        }
        function acaba() {
            M.di('be', t.be);
            accions.replaceChildren(p(T.havies(t.opcions[E.predit]), 'dit'));
            X.continua(3, accions, E.fets[3]);
        }
        const primera = E.predit === null;
        if (primera)
            sota.append(
                ...pregunta(t.enunciat, t.opcions, null, null, M, i => {
                    E.predit = i;
                    X.guarda();
                    X.pas(3); // ara ja es poden moure els punts
                })
            );
        else {
            g.marques(true);
            mira(E.fets[2] ? ambUn() : D.AMICS);
            if (E.fets[2]) acaba();
        }
        return [titol(t.titol), primera ? null : p(t.mou), taulell(g.node), compte, sota, M.caixa, accions];
    }

    /** 4 · Dos reptes movent els nou punts. */
    function pas4(X) {
        const t = T.pas4,
            E = X.E,
            M = missatges(),
            text = el('p', { class: 'pregunta' }),
            compte = el('div', {}),
            accions = el('div', {});
        if (!E.valors) E.valors = D.AMICS.slice();
        const g = Linia.munta({
            valors: E.valors,
            max: D.FINS[1],
            movibles: true,
            quan(v) {
                E.valors = v;
                X.guarda();
                compte.replaceChildren(p(resum(v), 'total'));
                M.di();
            },
        });
        g.marques(true);
        compte.append(p(resum(E.valors), 'total'));
        const diu = () => (text.textContent = E.repte === 1 ? t.r1 : t.r2);
        const comprova = boto(Textos.comprova, () => {
            if (E.repte === 1) {
                const r = D.comprovaRepte1(E.valors);
                if (!r.ok) return M.di('mal', t.mal1(nombre(r.mitjana), nombre(r.mediana)));
                E.repte = 2;
                X.guarda();
                diu();
                return M.di('be', t.be1);
            }
            const r = D.comprovaRepte2(E.valors);
            if (!r.ok) return M.di('mal', t.mal2(r.k));
            X.fet(4);
            acaba();
        });
        function acaba(sense) {
            M.di('be', t.be2);
            comprova.remove();
            X.continua(4, accions, sense);
        }
        diu();
        accions.append(comprova);
        if (E.fets[3]) acaba(true);
        return [titol(t.titol), text, taulell(g.node), compte, M.caixa, accions];
    }

    /** 5 · Un titular que és veritat i enganya. */
    function pas5(X) {
        const t = T.pas5,
            M = missatges(),
            sota = el('div', {}),
            accions = el('div', {});
        function mediana() {
            sota.replaceChildren(
                camp(t.calcula, '€', v => {
                    const r = D.comprovaMediana(v);
                    if (!r.ok) {
                        M.di('mal', t.errorsMediana[r.tipus] || Textos.buit);
                        return false;
                    }
                    X.fet(5);
                    acaba();
                    return true;
                })
            );
            focus(sota.querySelector('.camp'));
        }
        function acaba() {
            sota.replaceChildren();
            M.di('be', t.be);
            accions.replaceChildren(boto(Textos.acaba, () => window.navega('')));
        }
        if (X.E.fets[4]) acaba();
        else
            sota.append(
                ...pregunta(t.pregunta, t.opcions, t.errors, 2, M, () => {
                    M.di('be', t.bona);
                    mediana();
                })
            );
        return [titol(t.titol), el('blockquote', { class: 'titular' }, t.diari), p(t.sous), p(euros(D.SOUS), 'llista'), sota, M.caixa, accions];
    }

    window.Experiments.mitjana = window.Marc.experiment({ clau: 'dades:v1:mitjana', nom: Textos.experiments.mitjana[0], passos: T.passos, valida: D.valida, nou: D.nou, pantalles: [pas1, pas2, pas3, pas4, pas5] });
})();
