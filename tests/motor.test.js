/**
 * ============================================================================
 * PROJECTE: dades (Step Quiz, vanilla JS)
 * FITXER: tests/motor.test.js
 * ROL: El mostreig: que les enquestes surten com toca, que el marge d'error vol dir
 *      el que diu el web (95 de cada 100), que la franja sempre es pot trobar, el
 *      veredicte de cada pregunta i l'estat desat.
 * ÚS: node tests/motor.test.js
 * ============================================================================
 */
'use strict';
const { suite, ok, eq, finish } = require('./harness');
const D = require('../js/motor/mostreig.js');
const Atzar = require('../js/motor/atzar.js');

suite('Enquestes');
{
    eq('la mateixa llavor, el mateix resultat', D.enquestes(20, 40, Atzar.crea('a')).join(), D.enquestes(20, 40, Atzar.crea('a')).join());
    eq('40 persones, una per una', D.persones(40, Atzar.crea(5)).filter(x => x === 0 || x === 1).length, 40);
    const A = Atzar.crea(1);
    [40, 1000].forEach(n => {
        const v = D.enquestes(4000, n, A),
            m = D.mitjana(v),
            s = Math.sqrt(D.mitjana(v.map(x => (x - m) ** 2))),
            teoria = 100 * Math.sqrt((0.42 * 0.58) / n);
        ok(`4.000 enquestes de ${n}: la mitjana és 42 %`, Math.abs(m - 42) < (4 * teoria) / Math.sqrt(4000), m.toFixed(3));
        ok(`4.000 enquestes de ${n}: la desviació és la que toca`, Math.abs(s / teoria - 1) < 0.05, `${s.toFixed(2)} i ${teoria.toFixed(2)}`);
    });
}

suite('Marge d’error');
{
    // la taula de la sessió 7 de 2n (pd): 100, 400, 900, 1.600 i 2.500 persones
    eq('la taula del full de 2n', [100, 400, 900, 1600, 2500].map(n => D.marge(n).toFixed(1)).join(), '9.8,4.9,3.3,2.5,2.0');
    ok('quatre vegades més gent, la meitat de marge', Math.abs(D.marge(40) / D.marge(160) - 2) < 1e-9);
    const A = Atzar.crea(9);
    [40, 100, 400, 1000, 4000].forEach(n => {
        const v = D.enquestes(3000, n, A),
            dins = 1 - D.fallen(v, D.marge(n)).filter(Boolean).length / 3000;
        ok(`amb ${n} persones, unes 95 de cada 100 l’encerten`, dins > 0.94 && dins < 0.97, (100 * dins).toFixed(1));
    });
}

suite('La franja (pas 3)');
{
    let sense = 0,
        amples = [];
    for (let k = 1; k <= 2000; k++) {
        const v = D.nuvol(Atzar.crea(k));
        let millor = 99;
        for (let de = 10; de < 42; de++) for (let a = 43; a <= 75; a++) if (D.comprovaFranja(v, de, a).ok) millor = Math.min(millor, a - de);
        if (millor === 99) sense++;
        else amples.push(millor / 2);
    }
    eq('a 2.000 núvols de 2.000 es pot trobar', sense, 0);
    amples.sort((a, b) => a - b);
    ok('la més estreta que val fa uns ±13 %, i mai menys de ±9 %', amples[0] >= 9 && Math.abs(D.mitjana(amples) - 13) < 1.5, `${amples[0]}, ${D.mitjana(amples).toFixed(1)}, ${amples[1999]}`);
    const v = [...Array(95).fill(42.5), 10, 12.5, 70, 72.5, 75];
    eq('justa', D.comprovaFranja(v, 30, 55).ok, true);
    eq('massa ampla', D.comprovaFranja(v, 10, 75).tipus, 'ampla');
    eq('massa estreta', D.comprovaFranja(v, 45, 75).tipus, 'estreta');
    eq('un punt a la vora és a dins', D.dins([30, 55], 30, 55), 2);
}

suite('Respostes');
{
    const T = [
        ['42,5', true], ['42.5 %', true], ['43', true], ['42', true], ['17', 'compte'], ['57,5', 'no'], ['23', 'no'], ['', 'buit'], ['molts', 'buit'], ['30', 'mal'],
    ];
    T.forEach(([t, e]) => {
        const r = D.comprovaPercentatge(t, 17, 40);
        eq(`17 de 40: «${t}»`, r.ok || r.tipus, e);
    });
    eq('16 de 40 són 40 %, i no es confon amb el recompte', D.comprovaPercentatge('40', 16, 40).ok, true);
    eq('del 28 al 57: 14,5', D.comprovaMeitat('14,5', 28, 57).ok, true);
    eq('del 28 al 57: 15 també', D.comprovaMeitat('15', 28, 57).ok, true);
    eq('del 28 al 57: 29 és tota la franja', D.comprovaMeitat('29', 28, 57).tipus, 'sencera');
    eq('del 28 al 57: 42,5 és el mig', D.comprovaMeitat('42,5', 28, 57).tipus, 'mal');
    eq('1.000 persones ja són ±3 %', D.comprovaGent('1.000').ok, true);
    eq('1000 i 1 000 també', D.comprovaGent('1000').ok && D.comprovaGent('1 000').ok, true);
    eq('500 encara no', D.comprovaGent('500').tipus, 'massa');
    eq('5.000 és passar-se', D.comprovaGent('5.000').tipus, 'passat');
    ['', '10', '20.000', 'mil', '-40'].forEach(t => eq(`gent «${t}»: fora de rang`, D.comprovaGent(t).tipus, 'rang'));
    eq('43 ± 3', D.comprovaInterval('40', '46', 43).ok, true);
    eq('en l’altre ordre també', D.comprovaInterval('46', '40', 43).ok, true);
    eq('només en suma un', D.comprovaInterval('43', '46', 43).tipus, 'mal');
    eq('en falta un', D.comprovaInterval('40', '', 43).quin, 1);
}

suite('Estat desat');
{
    const V = o => D.valida(JSON.parse(JSON.stringify(o)));
    const nou = JSON.stringify(D.nou());
    [null, {}, { versio: 2 }, { versio: 1, pas: 'x', fets: 3, primera: [1], cent: 'a' }].forEach((o, i) => eq(`dades dolentes ${i + 1}: comença de nou`, JSON.stringify(D.valida(o)), nou));
    const A = Atzar.crea(4);
    const bo = { versio: 1, pas: 5, fets: [true, true, true, true, true], primera: D.persones(40, A), inici: 1, altres: D.enquestes(5, 40, A), cent: D.enquestes(100, 40, A), franja: [28, 57], marge: 14.5, provats: [500, 1000], una: 431 };
    eq('un estat bo es conserva sencer', JSON.stringify(V(bo)), JSON.stringify(Object.assign(D.nou(), bo)));
    eq('si falta la franja, el pas 3 no és fet ni els de després', V(Object.assign({}, bo, { marge: null })).fets.join(), 'true,true,false,false,false');
    eq('i torna al pas 3', V(Object.assign({}, bo, { marge: null })).pas, 3);
}
finish('MOSTREIG');
