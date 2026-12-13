#!/usr/bin/env python3
"""Gera e-DUC_prototipo.html: versão em arquivo único (CSS e JS embutidos).

Uso:  python3 build_single.py
Reexecute sempre que alterar index.html, css/ ou js/.
"""
import pathlib
import re

AQUI = pathlib.Path(__file__).resolve().parent
SAIDA = AQUI / "e-DUC_prototipo.html"


def main():
    html = (AQUI / "index.html").read_text(encoding="utf-8")

    def css(m):
        conteudo = (AQUI / m.group(1)).read_text(encoding="utf-8")
        return "<style>\n" + conteudo + "\n</style>"

    def js(m):
        conteudo = (AQUI / m.group(1)).read_text(encoding="utf-8")
        conteudo = conteudo.replace("</script", "<\\/script")
        return "<script>/* " + m.group(1) + " */\n" + conteudo + "\n</script>"

    html, n_css = re.subn(r'<link rel="stylesheet" href="((?!https?:)[^"]+\.css)">', css, html)
    html, n_js = re.subn(r'<script src="(js/[^"]+\.js)"></script>', js, html)
    html = html.replace("<title>e-DUC · Protótipo</title>",
                        "<title>e-DUC · Protótipo</title>\n  <!-- Arquivo gerado por build_single.py — edite os fontes em prototipo/ -->", 1)
    SAIDA.write_text(html, encoding="utf-8")
    print(f"{SAIDA.name}: {n_css} CSS e {n_js} JS embutidos, {SAIDA.stat().st_size / 1024:.0f} KB")


if __name__ == "__main__":
    main()
