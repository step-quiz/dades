#!/usr/bin/env python3
"""
PROJECTE: dades (Step Quiz, vanilla JS)
FITXER: tests/navegador/prova.py
ROL: Fa els tres experiments de cap a cap en un navegador de debò, amb la CSP de
     _headers, equivocant-se a cada pas.
     No és a tests/run-all.js: necessita Playwright i Chrome.

ÚS (des de l'arrel del repositori):
    python3 tests/navegador/prova.py [carpeta per a les captures]
"""
import functools
import http.server
import pathlib
import sys
import threading

from playwright.sync_api import sync_playwright

ARREL = pathlib.Path(__file__).resolve().parent.parent.parent
CSP = next(l.split(':', 1)[1].strip() for l in (ARREL / '_headers').read_text().split('\n') if 'Content-Security-Policy' in l)
FOTOS = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else None


class Servidor(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Content-Security-Policy', CSP)
        super().end_headers()

    def log_message(self, *a):
        pass


def main():
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Servidor, directory=str(ARREL)))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    url = f'http://127.0.0.1:{srv.server_port}/index.html'
    errors = []
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = b.new_context(viewport={'width': 360, 'height': 740}, has_touch=True)
        ctx.add_init_script("window['clau' + 'de'] = Object.freeze({ visor: true })")
        g = ctx.new_page()
        g.set_default_timeout(5000)
        g.on('pageerror', lambda e: errors.append(f'excepció: {e}'))
        g.on('console', lambda m: errors.append(f'consola: {m.text}') if m.type == 'error' and 'favicon' not in m.text else None)

        def foto(nom):
            ample = g.evaluate('document.documentElement.scrollWidth')
            if ample > 360:
                errors.append(f'{nom}: cal desplaçar-se de costat ({ample} px)')
            if FOTOS:
                FOTOS.mkdir(parents=True, exist_ok=True)
                g.screenshot(path=str(FOTOS / f'{nom}.png'), full_page=True)

        def clica(text):
            g.get_by_role('button', name=text, exact=True).last.click()

        def espera(text, nom):
            if text not in g.inner_text('#cos').replace('\u00a0', ' '):  # «42 %» va amb espai dur
                errors.append(f'{nom}: no surt «{text}»; es veu: {g.inner_text("#cos")[:300]!r}')

        def estat(id='marge'):
            return g.evaluate("id => JSON.parse(localStorage.getItem('dades:v1:' + id))", id)

        def tria(k):
            g.locator('.opcions').last.locator('.opcio').nth(k).click()

        def nombre(v):
            return f'{v:g}'.replace('.', ',')

        def camp(valor, i=0):
            g.locator('#cos input.camp').nth(i).fill(valor)

        REAL = '42 %'

        def amagat(nom):
            text = g.inner_text('#cos') + ' '.join(g.locator('#cos [aria-label]').evaluate_all('v => v.map(x => x.getAttribute("aria-label"))'))
            if 'valor de tota la ciutat: ' in text:
                errors.append(f'{nom}: es veu el valor de la ciutat abans d’hora')

        def arrossega(node, dx, dy):
            """Agafa el centre d'un element i el mou dx, dy píxels."""
            node.scroll_into_view_if_needed()
            q = node.bounding_box()
            a, b_ = q['x'] + q['width'] / 2, q['y'] + q['height'] / 2
            g.mouse.move(a, b_)
            g.mouse.down()
            g.mouse.move(a + dx, b_ + dy, steps=8)
            g.mouse.up()

        def recarrega(nom, id):
            """Tots cinc passos, en tornar-hi i en recarregar."""
            for k in range(5):
                g.locator('.passos button').nth(k).click()
                g.reload()
                if g.locator('.passos .ara').inner_text() != str(k + 1):
                    errors.append(f'{nom}: en recarregar no torna al pas {k + 1}')
                foto(f'{id}-torna-{k + 1}')

        g.goto(url)
        foto('portada')
        # ── La mitjana i la mediana ─────────────────────────────────────────
        g.locator('.targa').nth(0).click()
        foto('mitjana-1a')
        clica('Deixa anar la balança')
        espera('Cau cap a l’esquerra', 'mitjana 1')
        foto('mitjana-1b')
        g.reload()
        g.locator('.suport').focus()
        for _ in range(12):
            g.keyboard.press('ArrowLeft')
        clica('Deixa anar la balança')
        espera('Cau cap a la dreta', 'mitjana 1')
        # amb el dit, de 8 a 14 € (cada euro són 7,35 px d'un dibuix de 330): queda plana
        k = g.locator('.linia-punts').bounding_box()['width'] / 330
        arrossega(g.locator('.suport .boto-vora'), 6 * 7.35 * k, 0)
        espera('Plana! El suport és a 14 €', 'mitjana 1')
        camp('126')
        clica('Comprova')
        espera('Falta repartir-ho', 'mitjana 1')
        camp('14')
        g.keyboard.press('Enter')
        espera('És la mitjana', 'mitjana 1')
        foto('mitjana-1c')
        clica('Continua')
        g.locator('.persona').nth(3).click(force=True)
        espera('A l’esquerra n’hi ha 3 i a la dreta, 5', 'mitjana 2')
        g.locator('.persona').nth(4).click(force=True)
        espera('És la mediana', 'mitjana 2')
        foto('mitjana-2')
        clica('Continua')
        tria(1)
        foto('mitjana-3a')
        arrossega(g.locator('.persona').nth(8), 46 * 2.94 * k, 0)
        espera('Mediana: 12 €', 'mitjana 3')
        tria(1)
        espera('Mou el punt de 12', 'mitjana 3')
        tria(2)
        espera('només l’ordre', 'mitjana 3')
        espera('Havies dit: «La mediana»', 'mitjana 3')
        foto('mitjana-3b')
        clica('Continua')
        clica('Comprova')
        espera('Ara la mitjana és 14 € i la mediana, 12 €', 'mitjana 4')
        for i, q in ((4, -2), (8, 58)):
            g.locator('.persona').nth(i).focus()
            for _ in range(abs(q) // 10):
                g.keyboard.press('PageUp' if q > 0 else 'PageDown')
            for _ in range(abs(q) % 10):
                g.keyboard.press('ArrowRight' if q > 0 else 'ArrowLeft')
        clica('Comprova')
        espera('ben lluny', 'mitjana 4')
        clica('Comprova')
        if 'Gairebé tothom pot estar' not in g.inner_text('#cos'):
            for i in range(8):
                g.locator('.persona').nth(i).focus()
                g.keyboard.press('PageDown')
                g.keyboard.press('PageDown')
            clica('Comprova')
        espera('Gairebé tothom pot estar per sota', 'mitjana 4')
        foto('mitjana-4')
        clica('Continua')
        tria(0)
        espera('Suma’ls i divideix', 'mitjana 5')
        tria(2)
        camp('2.400')
        clica('Comprova')
        espera('Aquesta és la mitjana', 'mitjana 5')
        camp('1.400')
        clica('Comprova')
        espera('descriu millor el grup', 'mitjana 5')
        foto('mitjana-5')
        recarrega('mitjana', 'mitjana')
        clica('Torna als experiments')
        # ── La recta entre els punts ────────────────────────────────────────
        g.locator('.targa').nth(1).click()
        camp('90')
        clica('Comprova')
        espera('Mira els que tenen 11 anys', 'recta 1')
        foto('recta-1a')
        camp('148')
        clica('Comprova')
        espera('queda apuntat', 'recta 1')
        foto('recta-1b')
        clica('Continua')
        foto('recta-2a')
        clica('Ja està')
        espera('Baixa-ho a menys de 4 cm', 'recta 2')
        foto('recta-2b')
        cm = g.locator('.pla').bounding_box()['height'] / 280 * 2.16
        arrossega(g.locator('.pla .nansa .boto-vora').nth(0), 0, 39 * cm)
        g.locator('.pla .nansa').nth(1).focus()
        for _ in range(8):
            g.keyboard.press('PageUp')
        for _ in range(2):
            g.keyboard.press('ArrowUp')
        e = estat('recta')['extrems']
        if abs(e[0] - 111) > 2 or e[1] != 172:
            errors.append(f'recta 2: els extrems són {e}')
        clica('Ja està')
        espera('de mitjana només s’equivoca', 'recta 2')
        foto('recta-2c')
        clica('Continua')
        espera('y = 5,6x + 82,8', 'recta 3')
        tria(0)
        espera('En un nadó', 'recta 3')
        tria(1)
        espera('per cada any de més', 'recta 3')
        foto('recta-3')
        clica('Continua')
        camp('12')
        clica('Comprova')
        espera('Canvia la x per 12', 'recta 4')
        camp('150')
        clica('Comprova')
        espera('A ull havies dit 148 cm', 'recta 4')
        foto('recta-4a')
        camp('250,8')
        clica('Comprova')
        tria(1)
        espera('dos metres i mig?', 'recta 4')
        tria(2)
        espera('ja no prediu res', 'recta 4')
        foto('recta-4b')
        clica('Continua')
        clica('Ja ho he provat')
        espera('Encara has de provar el de 10 anys', 'recta 5')
        arrossega(g.locator('.pla .nansa .boto-vora').nth(0), 0, 40 * cm)
        espera('Pendent: 5,7', 'recta 5, el del mig')
        clica('Torna els punts a lloc')
        arrossega(g.locator('.pla .nansa .boto-vora').nth(1), 0, 40 * cm)
        espera('Pendent: 3,7', 'recta 5, el de la punta')
        foto('recta-5a')
        clica('Ja ho he provat')
        tria(0)
        espera('Torna-ho a provar', 'recta 5')
        tria(1)
        espera('mira sempre el gràfic', 'recta 5')
        foto('recta-5b')
        recarrega('recta', 'recta')
        clica('Torna als experiments')
        # ── Què vol dir ±3 %? ───────────────────────────────────────────────
        g.locator('.targa').nth(2).click()
        foto('1a')
        # 1
        clica('Pregunta-ho a 40 persones')
        si = sum(estat()['primera'])
        p1 = nombre(100 * si / 40)
        clica('Comprova')
        espera('Escriu un nombre', 'pas 1 buit')
        camp(str(si))
        clica('Comprova')
        espera('Aquestes són les persones', 'pas 1 recompte')
        foto('1b')
        camp(p1)
        g.keyboard.press('Enter')
        espera(f'Sí: el {p1} %', 'pas 1 bé')
        tria(0)
        espera('queda apuntat', 'predicció')
        foto('1c')
        amagat('pas 1')
        clica('Continua')
        # 2
        for _ in range(5):
            clica('Pregunta-ho a 40 més')
        foto('2a')
        tria(0)
        espera('Tothom ha dit el que pensa', 'pas 2 mal')
        tria(1)
        espera('Cada mostra és diferent', 'pas 2 bé')
        foto('2b')
        amagat('pas 2')
        clica('Continua')
        # 3
        clica('Fes-ne 100')
        clica('Ja està')
        espera('Estreny la franja', 'pas 3 ampla')
        foto('3a')
        r = g.locator('.nuvol').bounding_box()
        px = lambda v: r['x'] + r['width'] * (14 + (v - 10) * 302 / 65) / 330
        g.mouse.move(px(10), r['y'] + r['height'] * .85)
        g.mouse.down()
        g.mouse.move(px(40), r['y'] + r['height'] * .5, steps=8)
        g.mouse.up()
        if abs(estat()['franja'][0] - 40) > 1:
            errors.append(f'arrossegar la vora: {estat()["franja"]}')
        clica('Ja està')
        espera('Eixampla la franja', 'pas 3 estreta')
        # amb el teclat, fins a una franja bona
        cent = estat()['cent']
        dins = lambda a, b: sum(a <= x <= b for x in cent)
        bones = [(d - c, c, d) for c in range(10, 42) for d in range(43, 76) if 93 <= dins(c, d) <= 97]
        _, a, z = min(bones)
        for k, v in ((0, a), (1, z)):
            n = g.locator('.nansa').nth(k)
            n.focus()
            ara = estat()['franja'][k]
            for _ in range(abs(v - ara)):
                g.keyboard.press('ArrowRight' if v > ara else 'ArrowLeft')
        if estat()['franja'] != [a, z]:
            errors.append(f'teclat a les vores: {estat()["franja"]} i no {[a, z]}')
        foto('3b')
        clica('Ja està')
        espera(f'La teva franja va del {a} % al {z} %', 'pas 3 marge')
        camp(nombre(z - a))
        clica('Comprova')
        espera('Això és de vora a vora', 'pas 3 sencera')
        camp(nombre((z - a) / 2))
        clica('Comprova')
        espera('marge d’error', 'pas 3 bé')
        foto('3c')
        amagat('pas 3')
        clica('Continua')
        # 4
        clica('Prova-ho')
        espera('Escriu un nombre de 40 a 10.000', 'pas 4 buit')
        for n, diu in (('100', '±9,8 %. Encara'), ('5000', '±1,4 %. T’has passat'), ('1.000', 'Amb 1.000 persones el marge és de ±3,1 %. I la ciutat')):
            camp(n)
            g.keyboard.press('Enter')
            espera(diu, f'pas 4 amb {n}')
            foto('4-' + n.replace('.', ''))
        tria(0)
        espera('Prova-ho a dalt amb 2.000', 'pas 4 meitat')
        camp('4000')
        clica('Prova-ho')
        tria(1)
        espera('quatre vegades més gent', 'pas 4 bé')
        foto('4z')
        amagat('pas 4')
        clica('Continua')
        # 5
        clica('Fes l’enquesta')
        v = round(estat()['una'] / 10 + 1e-9)
        camp(str(v))
        camp(str(v + 3), 1)
        clica('Comprova')
        espera('resta el marge', 'pas 5 mal')
        foto('5a')
        amagat('pas 5')
        camp(str(v - 3))
        clica('Comprova')
        clica('Fes-ne 100 més i destapa la ciutat')
        espera(REAL, 'pas 5 destapa')
        while 'Aquesta vegada totes' in g.inner_text('#cos'):
            clica('Fes-ne 100 més')
        foto('5b')
        tria(1)
        espera('Mira les franges taronges', 'pas 5 segur')
        tria(2)
        espera('Unes 95 de cada 100', 'pas 5 bé')
        espera(f'Que exactament el {p1} % hi vol', 'pas 5 predicció')
        foto('5c')
        recarrega('marge', 'marge')
        clica('‹ Experiments')
        if g.locator('.targa small', has_text='Fet').count() != 3:
            errors.append('a la portada no surten els tres fets')
        foto('portada-fets')
        g.goto(url + '#marge')
        clica('Torna a començar')
        clica('No, deixa-ho')
        if not all(estat()['fets']):
            errors.append('«No, deixa-ho» ha esborrat alguna cosa')
        clica('Torna a començar')
        foto('reinicia')
        clica('Esborra-ho')
        espera('Què diu una enquesta?', 'reinicia')
        b_ = estat()
        if b_['primera'] or any(b_['fets']):
            errors.append('no ha tornat a començar')
        b.close()
    srv.shutdown()
    print('Els tres experiments:', 'cap error' if not errors else f'{len(errors)} errors')
    for e in errors[:20]:
        print('  ✗', e)
    sys.exit(1 if errors else 0)


if __name__ == '__main__':
    main()
