#!/usr/bin/env python3
"""Gera o documento "Modelo de Dados" no timbrado da FH Data a partir de um JSON.

Mesmo mecanismo e timbrado da skill `infra-dimensionamento` (ReportLab + pypdf,
overlay sobre assets/timbrado_fhdata.pdf) — mantém a família de documentos da FH
consistente. A única diferença de schema é o bloco "codigo", usado para SQL de
migration (CHECK constraints) e trechos de `*.prisma`.

Uso:
    python gerar_modelo_dados.py especificacao.json saida.pdf

Formato do JSON (veja references/formato_json.md para detalhes):
{
  "eyebrow": "MODELO DE DADOS · NOME DO PROJETO",
  "titulo": "Modelo de Dados — Nome do Projeto",
  "lead": "Parágrafo de abertura.",
  "rotulo_rodape": "Modelo de Dados · Nome do Projeto",
  "secoes": [
    {"titulo": "Convenções gerais", "blocos": [
        {"tipo": "lista", "itens": ["...", "..."]}
    ]},
    {"titulo": "1. Área", "blocos": [
        {"tipo": "p", "texto": "..."},
        {"tipo": "tabela", "cabecalho": ["A", "B"], "linhas": [["x", "y"]], "larguras": [0.3, 0.7]},
        {"tipo": "codigo", "texto": "ALTER TABLE ..."},
        {"tipo": "nota", "texto": "..."}
    ]}
  ]
}
O texto aceita a marcação simples do ReportLab: <b>negrito</b>, <i>itálico</i>, <br/>,
e <font name="Mono" size="8.3" color="#00706A">identificador</font> para nomes técnicos
inline (coluna, tabela, enum). O bloco "codigo" NÃO aceita marcação — é texto literal.
Caracteres & < > fora de marcação devem ser escritos como &amp; &lt; &gt;.
"""
import io
import json
import os
import sys

from pypdf import PdfReader, PdfWriter
from reportlab.lib import colors
from reportlab.lib.enums import TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas as rl_canvas
from reportlab.platypus import (BaseDocTemplate, CondPageBreak, Frame, KeepTogether, ListFlowable, ListItem,
                                PageTemplate, Paragraph, Preformatted, Table, TableStyle)

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TIMBRADO = os.path.join(BASE, "assets", "timbrado_fhdata.pdf")
FONTS = os.path.join(BASE, "assets", "fonts")

for name, file in [("Pop", "Poppins-Regular.ttf"), ("PopL", "Poppins-Light.ttf"), ("PopM", "Poppins-Medium.ttf"),
                   ("PopB", "Poppins-Bold.ttf"), ("Mono", "DejaVuSansMono.ttf")]:
    pdfmetrics.registerFont(TTFont(name, os.path.join(FONTS, file)))
pdfmetrics.registerFontFamily("Pop", normal="Pop", bold="PopM", italic="PopL", boldItalic="PopB")

# Cores da marca FH Data (mesma amostra do timbrado usada em infra-dimensionamento)
TEAL = colors.HexColor("#008E86")
GREEN = colors.HexColor("#00C59C")
INK = colors.HexColor("#1F2A30")
MUTED = colors.HexColor("#5C6B73")
LINE = colors.HexColor("#D5E3E1")
TINT = colors.HexColor("#EEF8F6")

W, H = A4
ML, MR, MT, MB = 54, 54, 108, 92  # margens que respeitam o cabeçalho e o rodapé do timbrado
CW = W - ML - MR

S = {
    "eyebrow": ParagraphStyle("eyebrow", fontName="PopM", fontSize=8.5, leading=12, textColor=TEAL, spaceAfter=4),
    "title": ParagraphStyle("title", fontName="PopB", fontSize=22, leading=28, textColor=INK, spaceAfter=8),
    "lead": ParagraphStyle("lead", fontName="PopL", fontSize=10.5, leading=16, textColor=INK, spaceAfter=12),
    "h2": ParagraphStyle("h2", fontName="PopB", fontSize=13.5, leading=18, textColor=TEAL, spaceBefore=12,
                         spaceAfter=6),
    "body": ParagraphStyle("body", fontName="Pop", fontSize=9.3, leading=14.2, textColor=INK, spaceAfter=7,
                           alignment=TA_LEFT),
    "cell": ParagraphStyle("cell", fontName="Pop", fontSize=8.6, leading=12, textColor=INK),
    "cellh": ParagraphStyle("cellh", fontName="PopM", fontSize=8.6, leading=12, textColor=colors.white),
    "code": ParagraphStyle("code", fontName="Mono", fontSize=8, leading=11.5, textColor=INK),
}


def tabela(cab, linhas, larguras=None):
    n = len(cab)
    larguras = larguras or [1.0 / n] * n
    data = [[Paragraph(h, S["cellh"]) for h in cab]]
    data += [[Paragraph(str(c), S["cell"]) for c in r] for r in linhas]
    t = Table(data, colWidths=[w * CW for w in larguras], repeatRows=1)
    st = [("BACKGROUND", (0, 0), (-1, 0), TEAL), ("VALIGN", (0, 0), (-1, -1), "TOP"),
          ("LINEBELOW", (0, 1), (-1, -1), 0.5, LINE),
          ("LEFTPADDING", (0, 0), (-1, -1), 7), ("RIGHTPADDING", (0, 0), (-1, -1), 7),
          ("TOPPADDING", (0, 0), (-1, -1), 5), ("BOTTOMPADDING", (0, 0), (-1, -1), 5)]
    for i in range(2, len(data), 2):
        st.append(("BACKGROUND", (0, i), (-1, i), TINT))
    t.setStyle(TableStyle(st))
    t.spaceAfter = 10
    return t


def nota(texto):
    t = Table([[Paragraph(texto, S["body"])]], colWidths=[CW])
    t.setStyle(TableStyle([("BACKGROUND", (0, 0), (-1, -1), TINT), ("LINEBEFORE", (0, 0), (0, -1), 3, TEAL),
                           ("LEFTPADDING", (0, 0), (-1, -1), 12), ("RIGHTPADDING", (0, 0), (-1, -1), 12),
                           ("TOPPADDING", (0, 0), (-1, -1), 9), ("BOTTOMPADDING", (0, 0), (-1, -1), 3)]))
    t.spaceAfter = 10
    return t


def codigo(texto):
    pre = Preformatted(texto, S["code"])
    t = Table([[pre]], colWidths=[CW])
    t.setStyle(TableStyle([("BACKGROUND", (0, 0), (-1, -1), TINT), ("LINEBEFORE", (0, 0), (0, -1), 3, TEAL),
                           ("LEFTPADDING", (0, 0), (-1, -1), 12), ("RIGHTPADDING", (0, 0), (-1, -1), 10),
                           ("TOPPADDING", (0, 0), (-1, -1), 8), ("BOTTOMPADDING", (0, 0), (-1, -1), 8)]))
    t.spaceAfter = 10
    return t


def lista(itens, numerada=False):
    kw = {} if numerada else {"bulletChar": "•"}
    return ListFlowable(
        [ListItem(Paragraph(i, S["body"]), leftIndent=14, value=None) for i in itens],
        bulletType="1" if numerada else "bullet", start="1" if numerada else None,
        bulletFontName="PopM" if numerada else "Pop", bulletFontSize=9 if numerada else 11,
        bulletOffsetY=0 if numerada else 2, bulletColor=TEAL, leftIndent=14, **kw)


def bloco(b):
    tipo = b["tipo"]
    if tipo == "p":
        return Paragraph(b["texto"], S["body"])
    if tipo == "tabela":
        return tabela(b["cabecalho"], b["linhas"], b.get("larguras"))
    if tipo == "lista":
        return lista(b["itens"])
    if tipo == "lista_numerada":
        return lista(b["itens"], numerada=True)
    if tipo == "nota":
        return nota(b["texto"])
    if tipo == "codigo":
        return codigo(b["texto"])
    raise ValueError(f"Tipo de bloco desconhecido: {tipo}")


class _Canvas(rl_canvas.Canvas):
    rotulo = ""

    def __init__(self, *a, **k):
        super().__init__(*a, **k)
        self._saved = []

    def showPage(self):
        self._saved.append(dict(self.__dict__))
        self._startPage()

    def save(self):
        n = len(self._saved)
        for st in self._saved:
            self.__dict__.update(st)
            self.setFont("PopL", 7.5)
            self.setFillColor(MUTED)
            self.drawString(ML, 64, self.rotulo)
            self.drawRightString(W - MR, 64, f"Página {self._pageNumber} de {n}")
            self.setStrokeColor(LINE)
            self.setLineWidth(0.5)
            self.line(ML, 76, W - MR, 76)
            super().showPage()
        super().save()


def gerar(spec, saida):
    story = []
    if spec.get("eyebrow"):
        story.append(Paragraph(spec["eyebrow"], S["eyebrow"]))
    story.append(Paragraph(spec["titulo"], S["title"]))
    if spec.get("lead"):
        story.append(Paragraph(spec["lead"], S["lead"]))
    for sec in spec["secoes"]:
        blocos = [bloco(b) for b in sec.get("blocos", [])]
        story.append(CondPageBreak(110))
        # título + primeiro bloco juntos, para o título nunca ficar sozinho no pé da página
        primeiro = [Paragraph(sec["titulo"], S["h2"])] + blocos[:1]
        story.append(KeepTogether(primeiro))
        story.extend(blocos[1:])

    buf = io.BytesIO()
    doc = BaseDocTemplate(buf, pagesize=A4, leftMargin=ML, rightMargin=MR, topMargin=MT, bottomMargin=MB,
                          title=spec["titulo"], author="FH Data Analysis")
    doc.addPageTemplates([PageTemplate(id="p", frames=[
        Frame(ML, MB, CW, H - MT - MB, leftPadding=0, rightPadding=0, topPadding=0, bottomPadding=0)])])
    rotulo = spec.get("rotulo_rodape", spec["titulo"])
    doc.build(story, canvasmaker=type("C", (_Canvas,), {"rotulo": rotulo}))

    conteudo = PdfReader(io.BytesIO(buf.getvalue()))
    w = PdfWriter()
    for pg in conteudo.pages:
        # A página do timbrado precisa estar ANEXADA ao writer antes do merge: o
        # pypdf 7 removeu `replace_contents()` em página solta, que é o que
        # `merge_page` usa por baixo. `add_page` devolve a página já anexada.
        base = w.add_page(PdfReader(TIMBRADO).pages[0])
        base.merge_page(pg)
    w.add_metadata({"/Title": spec["titulo"], "/Author": "FH Data Analysis"})
    os.makedirs(os.path.dirname(os.path.abspath(saida)), exist_ok=True)
    with open(saida, "wb") as f:
        w.write(f)
    return len(conteudo.pages)


if __name__ == "__main__":
    if len(sys.argv) != 3:
        print(__doc__)
        sys.exit(1)
    with open(sys.argv[1], encoding="utf-8") as f:
        spec = json.load(f)
    paginas = gerar(spec, sys.argv[2])
    print(f"PDF gerado: {sys.argv[2]} ({paginas} páginas)")
