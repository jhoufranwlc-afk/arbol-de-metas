"""Arma .prueba/todo-en-uno.html: la misma página con los estilos y el código incrustados.

Sirve para abrirla en un visor que no carga archivos por ruta (como el panel de Claude).
Para usarla de verdad, abre index.html con el servidor local.
Uso:  python3 pruebas/todo-en-uno.py
"""
import os
import re

raiz = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def leer(ruta):
    with open(os.path.join(raiz, ruta), encoding="utf-8") as f:
        return f.read()


html = leer("index.html")
html = re.sub(r'<link rel="stylesheet" href="(css/[a-z-]+\.css)">',
              lambda m: "<style>\n" + leer(m.group(1)) + "</style>", html)
html = re.sub(r'<script src="(js/[a-z-]+\.js)"></script>',
              lambda m: "<script>\n" + leer(m.group(1)) + "</script>", html)
os.makedirs(os.path.join(raiz, ".prueba"), exist_ok=True)
with open(os.path.join(raiz, ".prueba", "todo-en-uno.html"), "w", encoding="utf-8") as f:
    f.write(html)
print("Listo: .prueba/todo-en-uno.html")
