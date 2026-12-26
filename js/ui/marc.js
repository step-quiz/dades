/**
 * ============================================================================
 * PROJECTE: dades (Step Quiz, vanilla JS)
 * FITXER: js/ui/marc.js
 * ROL: El que comparteixen tots els experiments: escriure nombres, botons, missatges,
 *      camps amb «Comprova», preguntes amb tres frases, i la barra dels cinc passos.
 *   experiment({ clau, passos, valida, nou, pantalles }) → { obre(), fet() }
 *      pantalles: cinc funcions; cada una rep X i torna els nodes de la pantalla.
 *      X = { E (l'estat desat), guarda(), pas(k), fet(k), continua(k, on, sense), reinicia() }
 * ARQUITECTURA: Cada experiment desa el seu estat amb la seva clau (dades:v1:<id>), i
 *      l'estat té sempre { versio, pas, fets: [5 booleans] }.
 * DEPENDÈNCIES: js/ui/comu.js, js/ui/textos.js
 * ============================================================================
 */
(function () {
    'use strict';
    const { $, el, frase, avis, anuncia, llegeix, desa, enter } = window.Comu;
    const T = window.Textos;

    /** 42.5 → «42,5»; 35 → «35»; 1000 → «1.000»; −3 → «−3». Una xifra decimal, si no es diu altra cosa. */
    function nombre(v, xifres) {
        const k = 10 ** (xifres === undefined ? 1 : xifres),
            [e, d] = String(Math.abs(Math.round(v * k) / k)).split('.');
        return (Math.round(v * k) < 0 ? '−' : '') + e.replace(/\B(?=(\d{3})+(?!\d))/g, '.') + (d ? ',' + d : '');
    }
    /** Que «42 %», «12 €» i «± 3» no es parteixin al final de la línia. */
    const junt = text => String(text).replace(/ (%|€|cm)/g, '\u00a0$1').replace(/± /g, '±\u00a0');
    const p = (text, classe) => el('p', { class: classe }, frase(junt(text)));
    const titol = text => el('h1', { tabindex: -1 }, text);
    const boto = (text, quan, classe) => el('button', { type: 'button', class: 'boto ' + (classe || ''), onclick: quan }, text);
    const taulell = node => el('div', { class: 'taulell' }, node);
    const tactil = window.matchMedia && matchMedia('(pointer: coarse)').matches;
    /** Amb pantalla tàctil no s'obre el teclat sol: taparia el gràfic. */
    const focus = b => (!tactil || b.tagName !== 'INPUT') && b.focus({ preventScroll: true });

    let vist = false;
    /** nom: el de l'experiment; sense, és la portada. */
    function mostra(nom, ...nodes) {
        const cos = $('cos');
        cos.replaceChildren(...nodes.flat(Infinity).filter(Boolean));
        $('torna').hidden = !nom;
        $('nom').textContent = nom || T.titol;
        window.scrollTo(0, 0);
        const t = cos.querySelector('h1');
        if (t && vist) t.focus({ preventScroll: true });
        vist = true;
    }
    function missatges() {
        const caixa = el('div', { class: 'avis' });
        return {
            caixa,
            di(tipus, text) {
                avis(caixa, tipus, text ? frase(junt(text)) : null);
                anuncia(caixa.textContent);
                if (text) caixa.scrollIntoView({ block: 'nearest' });
            },
        };
    }
    /** Un camp numèric amb la seva pregunta i un botó («Comprova», si no se'n diu cap altre). quan(valor) → true si és bo. */
    function camp(nom, unitat, quan, accio) {
        const c = enter(el('input', { 'class': 'camp', 'type': 'text', 'inputmode': 'decimal', 'autocomplete': 'off', 'maxlength': 8, 'aria-label': nom }), envia);
        function envia() {
            const be = quan(c.value);
            c.classList.toggle('mal', !be);
            if (be) node.remove();
            else focus(c);
        }
        const node = el('div', { class: 'bloc' }, el('p', { class: 'pregunta' }, junt(nom)), el('div', { class: 'linia' }, c, el('span', { class: 'unitat' }, unitat)), boto(accio || T.comprova, envia));
        return node;
    }
    /** Frases per triar: la bona obre el que ve després. bona = null: és una predicció i val qualsevol. */
    function pregunta(text, opcions, errors, bona, M, quanBe) {
        const caixa = el('div', { class: 'opcions' });
        opcions.forEach((o, i) =>
            caixa.append(
                el(
                    'button',
                    {
                        type: 'button',
                        class: 'opcio',
                        onclick(ev) {
                            if (caixa.classList.contains('fet')) return;
                            const be = bona === null || i === bona;
                            ev.currentTarget.classList.add(bona === null ? 'triada' : be ? 'be' : 'mal');
                            if (!be) return M.di('mal', errors[i]);
                            caixa.classList.add('fet');
                            quanBe(i);
                        },
                    },
                    junt(o)
                )
            )
        );
        return [el('p', { class: 'pregunta' }, junt(text)), caixa];
    }

    /** «Torna a començar», a sota de tot: primer pregunta, perquè esborra el que s'ha fet. */
    function peu(reinicia) {
        const lloc = el('div', { class: 'peu-pas' });
        const tanca = () => lloc.replaceChildren(el('button', { type: 'button', class: 'boto-text', onclick: demana }, T.reinicia));
        function demana() {
            const no = boto(T.no, tanca, 'segon');
            lloc.replaceChildren(p(T.segur, 'pregunta'), el('div', { class: 'dos' }, no, boto(T.si, reinicia, 'segon')));
            focus(no);
            lloc.scrollIntoView({ block: 'nearest' });
        }
        tanca();
        return lloc;
    }

    function experiment(op) {
        const X = {
            E: op.valida(llegeix(op.clau)),
            guarda: () => desa(op.clau, X.E),
            pas(k) {
                X.E.pas = k;
                X.guarda();
                const barra = el(
                    'ol',
                    { 'class': 'passos', 'aria-label': 'Passos' },
                    op.passos.map((n, i) =>
                        el(
                            'li',
                            {},
                            el(
                                'button',
                                {
                                    'type': 'button',
                                    'class': i + 1 === k ? 'ara' : X.E.fets[i] ? 'fet' : '',
                                    'disabled': i > 0 && !X.E.fets[i - 1],
                                    'aria-current': i + 1 === k ? 'step' : null,
                                    'aria-label': `${i + 1}. ${n}${X.E.fets[i] ? ' (fet)' : ''}`,
                                    'onclick': () => X.pas(i + 1),
                                },
                                X.E.fets[i] && i + 1 !== k ? '✓' : String(i + 1)
                            )
                        )
                    )
                );
                mostra(op.nom, barra, op.pantalles[k - 1](X), X.E.fets.some(Boolean) ? peu(X.reinicia) : null);
            },
            fet(k) {
                X.E.fets[k - 1] = true;
                X.guarda();
            },
            continua(k, on, sense) {
                const b = boto(T.continua, () => X.pas(k + 1));
                on.append(b);
                if (!sense) focus(b);
            },
            reinicia() {
                X.E = op.nou();
                X.pas(1);
            },
        };
        return { obre: () => X.pas(X.E.pas), fet: () => X.E.fets.every(Boolean) };
    }
    window.Marc = { nombre, junt, p, titol, boto, taulell, tactil, focus, mostra, missatges, camp, pregunta, experiment };
    window.Experiments = {}; // cada fitxer js/ui/<id>.js hi posa el seu
})();
