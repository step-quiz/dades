/**
 * ============================================================================
 * PROJECTE: dades (Step Quiz, vanilla JS)
 * FITXER: tests/mitjana.test.js
 * ROL: L'experiment de la mitjana i la mediana: les dades donen els nombres que diuen
 *      els textos, i cada pas accepta el que toca.
 * ÚS: node tests/mitjana.test.js
 * ============================================================================
 */
'use strict';
const { suite, ok, eq, finish } = require('./harness');
const D = require('../js/motor/mitjana.js');
const T = require('../js/ui/textos.js').mitjana;

suite('Les dades i els textos diuen el mateix');
{
    const ric = [...D.AMICS.slice(0, 8), D.AMICS[8] + D.TROBA];
    eq('nou amics: mitjana 14 i mediana 12', [D.mitjana(D.AMICS), D.mediana(D.AMICS)].join(), '14,12');
    ok('en ordre, i el pas 3 parla de l’últim', D.AMICS.every((v, i) => !i || v >= D.AMICS[i - 1]) && T.pas3.mou.includes(`de ${D.AMICS[8]} a ${ric[8]} €`));
    eq('amb 45 € més, la mitjana és 19 i la mediana no canvia', [D.mitjana(ric), D.mediana(ric)].join(), '19,12');
    ok('l’enunciat i les pistes parlen de 45 € i del punt de 12 €', T.pas3.enunciat.includes(`${D.TROBA} €`) && T.pas3.errors[1].includes(`${D.mediana(D.AMICS)} €`));
    eq('el titular és veritat: 2.400 € de mitjana', D.mitjana(D.SOUS), 2400);
    ok('i la mediana és 1.400 €', D.mediana(D.SOUS) === 1400 && T.pas5.diari.includes('2.400 €'));
    eq('només una persona cobra més de 1.600 €', D.SOUS.filter(x => x > 1600).length, 1);
    eq('un nombre parell de dades', D.mediana([4, 1, 3, 2]), 2.5);
}

suite('La balança');
{
    eq('plana només a la mitjana', Array.from({ length: 41 }, (_, s) => s).filter(s => D.inclinacio(D.AMICS, s) === 0).join(), '14');
    ok('cau cap on hi ha més pes', D.inclinacio(D.AMICS, 10) > 0 && D.inclinacio(D.AMICS, 20) < 0);
    ok('mai més de 9 graus', Math.abs(D.inclinacio(D.AMICS, 40)) === 9);
}

suite('Respostes');
[['14', true], ['14,0 €', true], ['126', 'suma'], ['12', 'mal'], ['', 'buit'], ['molts', 'buit']].forEach(([t, e]) => {
    const r = D.comprovaMitjana(t, D.AMICS);
    eq(`mitjana «${t}»`, r.ok || r.tipus, e);
});
eq('la del mig és la cinquena', [0, 3, 4, 8].map(i => D.comprovaMig(i, 9).ok).join(), 'false,false,true,false');
eq('la quarta: 3 i 5', [D.comprovaMig(3, 9).esquerra, D.comprovaMig(3, 9).dreta].join(), '3,5');
ok('repte 1: es pot fer', D.comprovaRepte1([5, 8, 10, 10, 10, 15, 18, 20, 84]).ok);
ok('repte 1: amb les dades del principi, no', !D.comprovaRepte1(D.AMICS).ok);
ok('repte 2: es pot fer', D.comprovaRepte2([5, 5, 5, 5, 5, 5, 5, 5, 90]).ok);
eq('repte 2: al principi n’hi ha 5 per sota', D.comprovaRepte2(D.AMICS).k, 5);
[['1.400', true], ['1400 €', true], ['2.400', 'mitjana'], ['1.300', 'mal'], ['', 'buit']].forEach(([t, e]) => {
    const r = D.comprovaMediana(t);
    eq(`mediana «${t}»`, r.ok || r.tipus, e);
});

suite('Estat desat');
{
    const nou = JSON.stringify(D.nou());
    [null, 3, { versio: 2 }, { versio: 1, valors: [1, 2], fets: 'x', pas: -4 }].forEach((o, i) => eq(`dades dolentes ${i + 1}`, JSON.stringify(D.valida(o)), nou));
    const bo = { versio: 1, pas: 4, fets: [true, true, true, false, false], predit: 1, valors: D.AMICS.slice(), repte: 2 };
    eq('un de bo es conserva', JSON.stringify(D.valida(JSON.parse(JSON.stringify(bo)))), JSON.stringify(bo));
    eq('sense predicció, el pas 3 no és fet', D.valida(Object.assign({}, bo, { predit: null })).fets.join(), 'true,true,false,false,false');
}
finish('MITJANA');
