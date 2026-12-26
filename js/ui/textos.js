/**
 * ============================================================================
 * PROJECTE: dades (Step Quiz, vanilla JS)
 * FITXER: js/ui/textos.js
 * ROL: Tots els textos que veu l'alumne. Curts (≤ 40 paraules, ho comprova
 *      tests/repo.test.js) i en segona persona. ESBORRANY: l'usuari els ha de
 *      revisar frase per frase (docs/STATE.md).
 * ARQUITECTURA: Dades pures: el que és comú i, a sota, un apartat per a cada experiment.
 *      **negreta** la posa Comu.frase.
 * DEPENDÈNCIES: cap
 * ============================================================================
 */
(function (arrel, fabrica) {
    'use strict';
    const api = fabrica();
    if (typeof module === 'object' && module.exports) module.exports = api;
    else arrel.Textos = api;
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';
    return {
        titol: 'Dades',
        torna: '‹ Experiments',
        continua: 'Continua',
        comprova: 'Comprova',
        buit: 'Escriu un nombre.',
        acaba: 'Torna als experiments',
        reinicia: 'Torna a començar',
        segur: 'S’esborrarà tot el que has fet en aquest experiment.',
        si: 'Esborra-ho',
        no: 'No, deixa-ho',
        inici: { titol: 'Tria un experiment', lema: 'Primer digues què et penses. Després, prova-ho.', fet: 'Fet ✓' },
        experiments: {
            mitjana: ['La mitjana i la mediana', 'Per què no diuen el mateix?'],
            recta: ['La recta entre els punts', 'Es pot endevinar l’alçada amb l’edat?'],
            marge: ['Què vol dir ±3 %?', 'A quanta gent ha de preguntar una enquesta?'],
        },

        // ── La mitjana i la mediana ─────────────────────────────────────────────
        mitjana: {
            passos: ['La balança', 'La del mig', 'Un de ric', 'Dos reptes', 'El titular'],
            persona: (i, v) => `Persona ${i}: ${v} €`,
            grafic: v => `Nou persones: ${v} €`,
            resum: (a, b) => `Mitjana: **${a} €** · Mediana: **${b} €**`,
            havies: t => `Havies dit: «${t}»`,
            pas1: {
                titol: 'On s’equilibra?',
                enunciat: 'Nou amics i els diners que porta cada un. Mou el suport fins on creguis que la balança quedarà plana.',
                suport: 'Suport de la balança',
                deixa: 'Deixa anar la balança',
                dreta: 'Cau cap a la dreta. Mou el suport.',
                esquerra: 'Cau cap a l’esquerra. Mou el suport.',
                plana: v => `Plana! El suport és a ${v} €.`,
                calcula: 'Ara calcula-ho. Si ho ajunten tot i ho reparteixen a parts iguals, quants euros toquen a cada un?',
                errors: { suma: 'Això és tot el que tenen junts. Falta repartir-ho entre nou.', mal: 'Suma els nou nombres i divideix entre 9.' },
                be: v => `Sí: ${v} €. És la **mitjana**, i és el punt on s’equilibra la balança.`,
            },
            pas2: {
                titol: 'Qui queda al mig?',
                enunciat: 'Ara estan en ordre, de qui en té menys a qui en té més. Toca la persona del mig.',
                mal: (e, d) => `A l’esquerra n’hi ha ${e} i a la dreta, ${d}. La del mig n’ha de tenir tants a cada banda.`,
                be: v => `Sí: ${v} €. És la **mediana**. En té quatre a cada banda.`,
            },
            pas3: {
                titol: 'I si un es troba 45 €?',
                enunciat: 'La persona que en té més es troba 45 €. Què canviarà més?',
                opcions: ['La mitjana', 'La mediana', 'Totes dues igual'],
                mou: 'Prova-ho: arrossega l’últim punt cap a la dreta, de 28 a 73 €.',
                pregunta: 'Per què la mediana no s’ha mogut?',
                perque: ['Perquè 45 € no són gaires diners.', 'Perquè la mediana no canvia mai.', 'Perquè la persona del mig continua sent la mateixa.'],
                errors: ['Posa’l encara més lluny. Es mou, la mediana?', 'Mou el punt de 12 €. I ara?', ''],
                be: 'Exacte. A la mitjana hi compten tots els euros. A la mediana, només l’ordre.',
            },
            pas4: {
                titol: 'Dos reptes',
                r1: 'Mou els punts fins que la mitjana sigui 20 € i la mediana, 10 €.',
                r2: 'Ara fes que 8 de les 9 persones tinguin menys diners que la mitjana.',
                mal1: (a, b) => `Ara la mitjana és ${a} € i la mediana, ${b} €.`,
                mal2: k => (k === 1 ? 'Ara n’hi ha 1 per sota de la mitjana.' : `Ara n’hi ha ${k} per sota de la mitjana.`),
                be1: 'Fet! Han quedat ben lluny l’una de l’altra.',
                be2: 'Fet! Gairebé tothom pot estar per sota de la mitjana.',
            },
            pas5: {
                titol: 'Què en penses, del titular?',
                diari: '«En aquesta empresa es cobren 2.400 € de mitjana.»',
                sous: 'Els nou sous d’aquesta empresa són aquests:',
                pregunta: 'Què en penses?',
                opcions: ['És mentida: gairebé tothom cobra molt menys.', 'És veritat, i per tant gairebé tothom cobra uns 2.400 €.', 'És veritat, però no diu què cobra la majoria.'],
                errors: ['Suma’ls i divideix entre 9. Quant fa?', 'Quantes persones cobren més de 1.600 €?', ''],
                bona: 'Sí. Un sou molt alt ha estirat la mitjana.',
                calcula: 'Quina és la mediana?',
                errorsMediana: { mitjana: 'Aquesta és la mitjana.', mal: 'Ja estan en ordre. Quin queda al mig?' },
                be: 'Exacte. Quan hi ha un valor molt allunyat, la mediana descriu millor el grup.',
            },
        },

        // ── La recta entre els punts ────────────────────────────────────────────
        recta: {
            passos: ['A ull', 'La recta', 'La millor', 'Endevina', 'Un punt estrany'],
            eixos: ['edat (anys)', 'alçada (cm)'],
            grafic: n => `${n} punts: l’edat i l’alçada de cada nen o nena`,
            punt: (x, y) => `${x} anys, ${y} cm`,
            extrems: ['Extrem esquerre de la recta', 'Extrem dret de la recta'],
            pas1: {
                titol: 'Quant deu fer la Nora?',
                enunciat: 'Cada punt és un nen o una nena: la seva edat i la seva alçada. La Nora té 12 anys i no hi és. Quants centímetres creus que fa?',
                diu: 'La Nora deu fer',
                lluny: 'Mira els que tenen 11 anys i els que en tenen 13.',
                be: 'D’acord, queda apuntat. Ara ho buscarem amb una recta.',
            },
            pas2: {
                titol: 'Posa-hi una recta',
                enunciat: 'Estira els dos extrems fins que la recta passi tan a prop dels punts com puguis.',
                jaesta: 'Ja està',
                error: e => `Error mitjà: **${e} cm**`,
                mal: e => `Les ratlles són el que s’equivoca la recta amb cada punt. De mitjana, ${e} cm. Baixa-ho a menys de 4 cm.`,
                be: e => `Molt bé: de mitjana només s’equivoca de ${e} cm.`,
            },
            pas3: {
                titol: 'La teva i la de l’ordinador',
                enunciat: 'La taronja és la que calcula un ordinador. Se’n diu **recta de regressió**.',
                teva: 'La teva',
                seva: 'La de l’ordinador',
                pregunta: m => `Què vol dir el ${m}?`,
                opcions: ['Que un nadó fa 5,6 cm.', 'Que cada any es creix uns 5,6 cm.', 'Que la recta s’equivoca de 5,6 cm.'],
                errors: ['En un nadó, la x val 0. Què en queda, de la fórmula?', '', 'Mira la fórmula: què multiplica, aquest nombre?'],
                be: 'Sí. És el **pendent**: per cada any de més, uns 5,6 cm de més.',
            },
            pas4: {
                titol: 'Fes-la servir',
                pregunta: x => `Segons la recta, quant fa la Nora quan té ${x} anys?`,
                errorsCalcul: { edat: x => `Canvia la x per ${x} i fes el càlcul.`, mal: x => `Canvia la x per ${x}. Primer la multiplicació.` },
                be: (v, a) => `Sí: ${v} cm. A ull havies dit ${a} cm.`,
                trenta: 'I quan en tingui 30?',
                be30: v => `Això diu la recta: ${v} cm.`,
                queha: 'Dos metres i mig! Què ha passat?',
                opcions: ['Que la recta està mal feta.', 'Que la Nora serà altíssima.', 'Que la recta només val per a edats com les dels punts.'],
                errors: ['Entre els 6 i els 15 anys, s’equivoca gaire?', 'Coneixes algú que faci dos metres i mig?', ''],
                final: 'Exacte. Lluny dels punts, la recta ja no prediu res.',
            },
            pas5: {
                titol: 'Una dada mal escrita',
                enunciat: 'Estira ben avall el punt de 10 anys i mira què fa la recta. Després torna’l a lloc i estira el de 15.',
                pendent: m => `Pendent: **${m}**`,
                torna: 'Torna els punts a lloc',
                falta: x => `Encara has de provar el de ${x} anys.`,
                jaesta: 'Ja ho he provat',
                pregunta: 'Quin dels dos punts canvia més el pendent de la recta?',
                opcions: ['El de 10 anys, que és al mig.', 'El de 15 anys, que és a la punta.', 'Tots dos igual.'],
                error: 'Torna-ho a provar, i mira el pendent.',
                be: 'Sí. Una dada mal escrita a la punta estira molt la recta. Per això, abans de calcular res, mira sempre el gràfic.',
            },
        },

        // ── Què vol dir ±3 %? ───────────────────────────────────────────────────
        marge: {
            passos: ['Una enquesta', 'Cinc més', 'La franja', 'Més gent', 'Què vol dir'],
            grafic: (n, min, max) => `${n} enquestes: la més baixa, ${min} %; la més alta, ${max} %.`,
            pas1: {
                titol: 'Què diu una enquesta?',
                enunciat: 'En una ciutat hi viuen 500.000 persones. Quina part vol que la biblioteca obri els diumenges? No ho pots preguntar a tothom.',
                fes: 'Pregunta-ho a 40 persones',
                plens: 'Els cercles plens han dit que sí.',
                gent: (si, no) => `40 persones: ${si} cercles plens i ${no} de buits`,
                percentatge: 'Quin percentatge ha dit que sí?',
                errors: {
                    compte: 'Aquestes són les persones. Quin percentatge són de 40?',
                    no: 'Has comptat els que han dit que no?',
                    mal: 'Compta els cercles plens. Quina part són de 40?',
                },
                be: p => `Sí: el ${p} % d’aquestes 40 persones.`,
                pregunta: 'I de tota la ciutat, què en pots dir?',
                opcions: [p => `Que exactament el ${p} % hi vol la biblioteca oberta.`, p => `Que més o menys el ${p} % hi vol la biblioteca oberta.`, () => 'Res: 40 persones són massa poques.'],
                apuntat: 'D’acord, queda apuntat. Ara ho provaràs.',
            },
            pas2: {
                titol: 'I si ho tornes a preguntar?',
                enunciat: 'Fes la mateixa pregunta a 40 persones més, triades a l’atzar. Fes-ho cinc vegades.',
                fes: 'Pregunta-ho a 40 més',
                surt: p => `Aquesta vegada, el ${p} %.`,
                pregunta: 'La ciutat no ha canviat. Per què no surt sempre el mateix?',
                opcions: ['Perquè algú ha respost malament.', 'Perquè cada vegada has preguntat a persones diferents.', 'Perquè la gent ha canviat d’opinió.'],
                errors: ['Tothom ha dit el que pensa. Què canvia d’una enquesta a l’altra?', '', 'Ningú no ha canviat d’opinió. Són les mateixes 40 persones?'],
                be: 'Sí. Cada **mostra** és diferent, i el resultat també.',
            },
            pas3: {
                titol: 'On cauen gairebé totes?',
                enunciat: 'Fes 100 enquestes de 40 persones. Cada punt serà una enquesta.',
                fes: 'Fes-ne 100',
                mou: 'Mou les dues vores fins que en quedin unes 95 a dins de la franja.',
                compte: (dins, fora) => `A dins: ${dins} · A fora: ${fora}`,
                vores: ['Vora esquerra', 'Vora dreta'],
                jaesta: 'Ja està',
                ampla: k => `N’hi ha ${k} a dins. Estreny la franja.`,
                estreta: k => `Només n’hi ha ${k} a dins. Eixampla la franja.`,
                pregunta: (de, a) => `La teva franja va del ${de} % al ${a} %. Quant hi ha del mig a cada vora?`,
                errors: {
                    sencera: 'Això és de vora a vora. Quant hi ha només del mig a una vora?',
                    mal: 'Quant fa la franja de vora a vora? Has de trobar-ne la meitat.',
                },
                be: (mig, marge) => `S’escriu ${mig} % ± ${marge} %. Aquest ${marge} % és el **marge d’error** d’una enquesta de 40 persones.`,
            },
            pas4: {
                titol: 'A quanta gent has de preguntar?',
                enunciat: 'Amb 40 persones el marge és massa gran. Troba quantes en calen perquè sigui de ±3 %.',
                persones: 'Persones',
                marge: 'Marge d’error',
                prova: 'Prova-ho',
                rang: 'Escriu un nombre de 40 a 10.000.',
                franja: 'Són 100 enquestes. Ara la franja la posa el web, amb unes 95 a dins.',
                massa: (n, m) => `Amb ${n} persones el marge és de ±${m} %. Encara és massa gran.`,
                passat: (n, m) => `Amb ${n} persones el marge és de ±${m} %. T’has passat: amb menys gent n’hi ha prou.`,
                be: (n, m) => `Amb ${n} persones el marge és de ±${m} %. I la ciutat en té 500.000!`,
                surt: (n, m) => `Amb ${n} persones el marge és de ±${m} %.`,
                pregunta: 'I per tenir la meitat de marge, ±1,5 %, quantes en calen?',
                opcions: ['El doble: 2.000 persones.', 'Quatre vegades més: 4.000 persones.', 'Deu vegades més: 10.000 persones.'],
                errors: ['Prova-ho a dalt amb 2.000 persones.', '', 'Prova-ho a dalt amb 10.000 persones.'],
                meitat: 'Sí. Per tenir la meitat de marge cal quatre vegades més gent. Per això moltes enquestes en pregunten unes 1.000.',
            },
            pas5: {
                titol: 'Què vol dir ±3 %?',
                enunciat: 'De debò només se’n fa una. Fes la teva, amb 1.000 persones.',
                fes: 'Fes l’enquesta',
                surt: p => `Resultat: **${p} % ± 3 %**. Entre quins valors deu ser el de tota la ciutat?`,
                entre: ['del', '% al', '%'],
                extrems: ['Extrem més petit', 'Extrem més gran'],
                mal: 'Per trobar-ne un, resta el marge. Per trobar l’altre, suma’l.',
                interval: (p, de, a) => `Resultat: **${p} % ± 3 %**, és a dir, del ${de} % al ${a} %.`,
                cent: 'Fes-ne 100 més i destapa la ciutat',
                altres: 'Fes-ne 100 més',
                ratlla: v => `La ratlla és el valor de tota la ciutat: **${v} %**. Cada franja és una enquesta. La de dalt de tot és la teva.`,
                fallen: k => (k === 0 ? 'Aquesta vegada totes toquen la ratlla. Fes-ne 100 més.' : k === 1 ? 'N’hi ha 1 que no toca la ratlla.' : `N’hi ha ${k} que no toquen la ratlla.`),
                tevaFalla: 'La teva tampoc. Amb una sola enquesta no ho hauries sabut.',
                grafic: (k, teva) => `100 enquestes de 1.000 persones. ${k} franges no toquen la ratlla. La teva ${teva ? 'sí' : 'no'} que la toca.`,
                pregunta: p => `Així doncs, què vol dir ${p} % ± 3 %?`,
                opcions: [
                    () => 'Que un 3 % ha respost malament.',
                    (de, a) => `Que el valor de la ciutat és entre el ${de} % i el ${a} %, segur.`,
                    (de, a) => `Que és molt probable que el valor de la ciutat sigui entre el ${de} % i el ${a} %.`,
                ],
                errors: ['Ningú no s’ha equivocat. Per què les franges no són totes al mateix lloc?', 'Mira les franges taronges: toquen la ratlla?', ''],
                be: 'Exacte. Unes 95 de cada 100 enquestes l’encerten, i unes 5 no. Quan només en fas una, no saps quina t’ha tocat.',
                inici: t => `Al principi havies dit: «${t}»`,
            },
        },
    };
});
