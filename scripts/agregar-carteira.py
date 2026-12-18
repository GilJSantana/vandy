"""Agrega a carteira exportada da Mercos em src/content/cobertura.yaml.

Uso: python3 scripts/agregar-carteira.py ~/Downloads/Carteira_de_clientes.xlsx
     npx prettier --write src/content/cobertura.yaml

Entrada: relatório "Carteira detalhada de clientes" da Mercos (.xlsx), com todas as situações.
Saída: só números e nomes de cidades. Nenhum dado de cliente sai da planilha, e a planilha
nunca entra no repositório (*.xlsx está no .gitignore).

Regras (decididas pelo dono em 2026-12-18): cidade na carteira = cidade com qualquer registro
(ativo, inativo ou prospect); cliente ativo = situação "Ativo" na Mercos; segmentos publicados
= os da carteira inteira com pelo menos MINIMO_SEGMENTO registros, do mais frequente ao menos.
"""

import json
import re
import sys
import unicodedata
import xml.etree.ElementTree as ET
import zipfile
from collections import Counter
from datetime import datetime

NS = {"m": "http://schemas.openxmlformats.org/spreadsheetml/2006/main"}
SAIDA = "src/content/cobertura.yaml"
# Abaixo disso o segmento é cauda (1 ou 2 registros) e não descreve o perfil da carteira.
MINIMO_SEGMENTO = 5


def linhas(caminho):
    """Linhas da primeira aba como dicionários coluna → texto (só stdlib)."""
    z = zipfile.ZipFile(caminho)
    textos = []
    if "xl/sharedStrings.xml" in z.namelist():
        for si in ET.fromstring(z.read("xl/sharedStrings.xml")).findall("m:si", NS):
            textos.append("".join(t.text or "" for t in si.iter(f"{{{NS['m']}}}t")))
    for row in ET.fromstring(z.read("xl/worksheets/sheet1.xml")).iter(f"{{{NS['m']}}}row"):
        linha = {}
        for c in row.findall("m:c", NS):
            v = c.find("m:v", NS)
            if v is None:
                continue
            valor = textos[int(v.text)] if c.get("t") == "s" else v.text
            linha[re.match(r"[A-Z]+", c.get("r")).group()] = valor.strip()
        yield linha


def agregar(caminho):
    data, cabecalho, cidades, ativos, segmentos = None, None, {}, 0, Counter()
    for linha in linhas(caminho):
        primeira = linha.get("A", "")
        if primeira.startswith("Período:"):
            data = datetime.strptime(primeira.split(":", 1)[1].strip(), "%d/%m/%Y").date()
        elif primeira == "Razão Social":
            cabecalho = {nome: col for col, nome in linha.items()}
        elif cabecalho and linha.get(cabecalho["Situação"]):
            if linha[cabecalho["Situação"]] == "Ativo":
                ativos += 1
            if linha.get(cabecalho["Segmento"]):
                segmentos[linha[cabecalho["Segmento"]]] += 1
            uf, cidade = linha.get(cabecalho["Estado"]), linha.get(cabecalho["Cidade"])
            if uf and cidade:
                cidades.setdefault(uf, set()).add(cidade)
    if not data or not cabecalho:
        raise SystemExit("Planilha fora do formato esperado: falta 'Período:' ou o cabeçalho")
    return data, ativos, cidades, segmentos


def sem_acento(texto):
    return unicodedata.normalize("NFD", texto).encode("ascii", "ignore").decode().lower()


def main():
    if len(sys.argv) != 2:
        raise SystemExit(__doc__)
    data, ativos, cidades, segmentos = agregar(sys.argv[1])
    publicados = [
        nome
        for nome, total in sorted(segmentos.items(), key=lambda s: (-s[1], sem_acento(s[0])))
        if total >= MINIMO_SEGMENTO
    ]
    # Estado com mais cidades primeiro; cidades em ordem alfabética.
    ufs = sorted(cidades, key=lambda uf: (-len(cidades[uf]), uf))
    corpo = "\n".join(
        f"    {uf}: [{', '.join(json.dumps(c, ensure_ascii=False) for c in sorted(cidades[uf], key=sem_acento))}]"
        for uf in ufs
    )
    with open(SAIDA, "w", encoding="utf-8") as f:
        f.write(
            "# Gerado por scripts/agregar-carteira.py a partir da carteira da Mercos. Não edite à mão.\n"
            "# Só dados agregados: nenhum dado de cliente individual.\n"
            "cobertura:\n"
            f"  atualizadoEm: {data.isoformat()}\n"
            f"  clientesAtivos: {ativos}\n"
            f"  cidades:\n{corpo}\n"
            f"  segmentos: [{', '.join(json.dumps(s, ensure_ascii=False) for s in publicados)}]\n"
        )
    total = sum(len(c) for c in cidades.values())
    print(
        f"{SAIDA}: {ativos} clientes ativos, {total} cidades em {len(ufs)} UFs, "
        f"{len(publicados)} segmentos, data {data}"
    )


if __name__ == "__main__":
    main()
