/**
 * ============================================================================
 * PROJECTE: dades (Step Quiz, vanilla JS)
 * FITXER: js/ui/app.js
 * ROL: La portada, amb una targeta per a cada experiment, i les adreces (#marge…).
 * ARQUITECTURA: Els experiments s'han posat sols a window.Experiments en carregar-se. L'ordre
 *      i els noms de les targetes són a Textos.experiments.
 * DEPENDÈNCIES: tots els altres scripts (vegeu l'ordre a index.html).
 * ============================================================================
 */
(function () {
    'use strict';
    const { $, el } = window.Comu;
    const { mostra, titol, p } = window.Marc;
    const T = window.Textos,
        X = window.Experiments;

    function portada() {
        mostra(
            null,
            titol(T.inici.titol),
            p(T.inici.lema),
            el(
                'div',
                { class: 'targes' },
                Object.entries(T.experiments).map(([id, [nom, pregunta]]) =>
                    el('button', { type: 'button', class: 'targa', onclick: () => navega(id) }, el('b', {}, nom.replace(/ %/g, '\u00a0%')), el('span', {}, pregunta), el('small', {}, X[id].fet() ? T.inici.fet : ''))
                )
            )
        );
    }

    let on = null;
    function ruta(id) {
        const nou = Object.prototype.hasOwnProperty.call(X, id) ? id : '';
        if (nou === on) return;
        on = nou;
        if (nou) X[nou].obre();
        else portada();
    }
    /** Canvia l'adreça i la pantalla. No espera el hashchange: hi ha visors que no l'envien. */
    function navega(id) {
        try {
            location.hash = id;
        } catch (e) {
            // sense adreça també funciona
        }
        ruta(id);
    }
    const deAdreca = () => {
        try {
            return decodeURIComponent(location.hash.slice(1));
        } catch (e) {
            return '';
        }
    };
    window.navega = navega; // els experiments tornen a la portada en acabar
    $('torna').textContent = T.torna;
    $('torna').addEventListener('click', () => navega(''));
    window.addEventListener('hashchange', () => ruta(deAdreca()));
    ruta(deAdreca());
})();
