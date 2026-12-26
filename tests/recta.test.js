/**
 * ============================================================================
 * PROJECTE: dades (Step Quiz, vanilla JS)
 * FITXER: tests/recta.test.js
 * ROL: L'experiment de la recta: la regressió, l'error d'una recta, i que els textos
 *      diguin els mateixos nombres que les dades.
 * ÚS: node tests/recta.test.js
 * ============================================================================
 */
'use strict';
const { suite, ok, eq, finish } = require('./harness');
const D = require('../js/motor/recta.js');
const T = require('../js/ui/textos.js').recta;
const coma = v => String(v).replace('.', ',');

suite('La recta de regressió');
{
    const r = D.regressio([[0, 1], [1, 3], [2, 5]]);
    eq('tres punts alineats', [r.m, r.n].join(), '2,1');
    const q = D.regressio(D.PUNTS),
        quadrats = s => D.PUNTS.reduce((t, p) => t + (p[1] - D.val(s, p[0])) ** 2, 0);
    ok('cap recta veïna té menys error quadràtic', [[0.01, 0], [-0.01, 0], [0, 0.1], [0, -0.1], [0.1, -1], [-0.1, 1]].every(([a, b]) => quadrats({ m: q.m + a, n: q.n + b }) > quadrats(q)));
    eq('pels extrems', JSON.stringify(D.per([100, 155])), '{"m":5,"n":75}');
    eq('error mitjà: la distància vertical', D.errorMitja([[0, 0], [1, 4]], { m: 0, n: 1 }), 2);
}

suite('Els textos diuen els nombres de les dades');
{
    eq('la recta de l’ordinador', [D.MILLOR.m, D.MILLOR.n].join(), '5.6,82.8');
    ok('el pendent dels textos del pas 3', [...T.pas3.opcions, T.pas3.be].filter(t => t.includes(coma(D.MILLOR.m) + ' cm')).length === 4);
    ok('ningú no té 12 anys, i n’hi ha d’11 i de 13', !D.PUNTS.some(p => p[0] === 12) && D.PUNTS.some(p => p[0] === 11) && D.PUNTS.some(p => p[0] === 13));
    ok('els 30 anys donen dos metres i mig', Math.abs(D.val(D.MILLOR, 30) - 250) < 2);
    ok('les edats van de 6 a 15', D.PUNTS[0][0] === 6 && D.PUNTS[11][0] === 15);
    ok(`l’error demanat, ${D.MARGE_ERROR} cm, és el del text i es pot aconseguir`, T.pas2.mal('X').includes(`menys de ${D.MARGE_ERROR} cm`) && D.errorMitja(D.PUNTS, D.regressio(D.PUNTS)) < D.MARGE_ERROR - 0.5);
}

suite('Un punt mal escrit');
{
    const m0 = D.regressio(D.PUNTS).m;
    const amb = (edat, dif) => D.regressio(D.PUNTS.map(p => (p[0] === edat ? [p[0], p[1] + dif] : p))).m;
    ok('a la punta canvia molt el pendent, i al mig gairebé gens', Math.abs(amb(15, -40) - m0) > 1.5 && Math.abs(amb(10, -40) - m0) < 0.15, `${amb(15, -40).toFixed(2)}, ${amb(10, -40).toFixed(2)}`);
}

suite('Respostes');
[['150', true], ['155,5 cm', true], ['120', 'lluny'], ['1,5', 'lluny'], ['', 'buit']].forEach(([t, e]) => {
    const r = D.comprovaUll(t);
    eq(`a ull «${t}»`, r.ok || r.tipus, e);
});
[['150', 12, true], ['150,0', 12, true], ['12', 12, 'edat'], ['88,4', 12, 'mal'], ['250,8', 30, true], ['251', 30, true], ['30', 30, 'edat'], ['x', 30, 'buit']].forEach(([t, x, e]) => {
    const r = D.comprovaCalcul(t, x);
    eq(`als ${x} anys «${t}»`, r.ok || r.tipus, e);
});
ok('la recta del principi no val', !D.comprovaRecta(D.nou().extrems).ok);
ok('la de l’ordinador, sí', D.comprovaRecta([D.val(D.MILLOR, 5), D.val(D.MILLOR, 16)]).ok);

suite('Estat desat');
{
    const nou = JSON.stringify(D.nou());
    [null, 3, { versio: 2 }, { versio: 1, extrems: [1], fets: 'x', ull: 900 }].forEach((o, i) => eq(`dades dolentes ${i + 1}`, JSON.stringify(D.valida(o)), nou));
    const bo = { versio: 1, pas: 4, fets: [true, true, true, false, false], ull: 148, extrems: [111, 172], calcul: 1 };
    eq('un de bo es conserva', JSON.stringify(D.valida(JSON.parse(JSON.stringify(bo)))), JSON.stringify(bo));
    eq('amb una recta dolenta, el pas 2 no és fet', D.valida(Object.assign({}, bo, { extrems: [150, 130] })).fets.join(), 'true,false,false,false,false');
}
finish('RECTA');
