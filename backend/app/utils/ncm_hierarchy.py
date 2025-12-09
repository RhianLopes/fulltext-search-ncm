from typing import List


def gerar_codigos_hierarquia(codigo: str) -> List[str]:
    """
    Gera possíveis códigos “pais” a partir de um código NCM.
    Ex.: "2204.22.1" -> ["22", "22.04", "2204", "2204.22", "2204.22.1"]
    """
    codigo = codigo.strip()
    candidatos = set()

    if not codigo:
        return []

    candidatos.add(codigo)

    if "." in codigo:
        partes = codigo.split(".")
        for i in range(1, len(partes)):
            prefixo = ".".join(partes[:i])
            candidatos.add(prefixo)

    if len(codigo) >= 2:
        candidatos.add(codigo[:2])
    if len(codigo) >= 4:
        candidatos.add(codigo[:4])

    if len(codigo) >= 4:
        candidatos.add(f"{codigo[:2]}.{codigo[2:4]}")

    return [c for c in candidatos if c]
