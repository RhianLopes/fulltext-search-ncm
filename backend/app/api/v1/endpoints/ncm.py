from typing import List

from elasticsearch import Elasticsearch
from fastapi import APIRouter, Depends, HTTPException, Query

from app.core.config import settings
from app.core.es import get_es_client
from app.models.ncm import (
    NcmByCode,
    NcmByCodeResponse,
    NcmChildItem,
    NcmChildrenResponse,
    NcmHierarchyItem,
    NcmHierarchyResponse,
    NcmResult,
    SearchResponse,
)
from app.utils.ncm_hierarchy import gerar_codigos_hierarquia

router = APIRouter(prefix="/ncm", tags=["NCM"])


def get_es(es: Elasticsearch = Depends(get_es_client)) -> Elasticsearch:
    return es


@router.get("/health")
def health_check(es: Elasticsearch = Depends(get_es)):
    if not es.ping():
        raise HTTPException(status_code=500, detail="Elasticsearch não respondeu")
    return {"status": "ok"}


@router.get("/search", response_model=SearchResponse)
def search_ncm(
    q: str = Query(...),
    size: int = Query(20, ge=1, le=100),
    fuzzy: bool = Query(True),
    es: Elasticsearch = Depends(get_es),
):
    if not q.strip():
        return SearchResponse(total=0, took_ms=0, results=[])

    if fuzzy:
        match_query = {
            "match": {
                "descricao": {
                    "query": q,
                    "fuzziness": "AUTO",
                }
            }
        }
    else:
        match_query = {"match": {"descricao": q}}

    body = {
        "query": match_query,
        "size": size,
    }

    try:
        res = es.search(index=settings.INDEX_NAME, body=body)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erro ao consultar ES: {e}")

    hits = res["hits"]["hits"]
    results: List[NcmResult] = []

    for hit in hits:
        src = hit["_source"]
        results.append(
            NcmResult(
                codigo=src.get("codigo"),
                descricao=src.get("descricao"),
                data_inicio=src.get("data_inicio"),
                data_fim=src.get("data_fim"),
                tipo_ato_ini=src.get("tipo_ato_ini"),
                numero_ato_ini=src.get("numero_ato_ini"),
                ano_ato_ini=src.get("ano_ato_ini"),
                score=float(hit["_score"]),
            )
        )

    return SearchResponse(
        total=res["hits"]["total"]["value"],
        took_ms=res["took"],
        results=results,
    )


@router.get("/{codigo}", response_model=NcmByCodeResponse)
def get_ncm_by_code(
    codigo: str,
    es: Elasticsearch = Depends(get_es),
):
    try:
        res = es.get(index=settings.INDEX_NAME, id=codigo)
    except Exception:
        return NcmByCodeResponse(found=False)

    src = res["_source"]
    return NcmByCodeResponse(
        found=True,
        ncm=NcmByCode(
            codigo=src.get("codigo"),
            descricao=src.get("descricao"),
            data_inicio=src.get("data_inicio"),
            data_fim=src.get("data_fim"),
            tipo_ato_ini=src.get("tipo_ato_ini"),
            numero_ato_ini=src.get("numero_ato_ini"),
            ano_ato_ini=src.get("ano_ato_ini"),
        ),
    )


@router.get("/{codigo}/context", response_model=NcmHierarchyResponse)
def get_ncm_context(
    codigo: str,
    es: Elasticsearch = Depends(get_es),
):
    candidatos = gerar_codigos_hierarquia(codigo)

    try:
        res = es.mget(index=settings.INDEX_NAME, body={"ids": candidatos})
    except Exception as e:
        raise HTTPException(
            status_code=500, detail=f"Erro ao consultar ES (mget): {e}"
        )

    encontrados: List[NcmHierarchyItem] = []
    for doc in res.get("docs", []):
        if not doc.get("found"):
            continue
        src = doc["_source"]
        cod = src.get("codigo") or doc.get("_id")
        desc = src.get("descricao") or ""
        if not cod or not desc:
            continue
        encontrados.append(NcmHierarchyItem(codigo=cod, descricao=desc))

    def nivel(cod: str):
        sem_ponto = cod.replace(".", "")
        segmentos = cod.count(".") + 1
        return (len(sem_ponto), segmentos)

    encontrados.sort(key=lambda item: nivel(item.codigo))

    return NcmHierarchyResponse(codigo=codigo, hierarquia=encontrados)


@router.get("/{codigo}/children", response_model=NcmChildrenResponse)
def get_ncm_children(
    codigo: str,
    es: Elasticsearch = Depends(get_es),
):
    """
    Retorna desdobramentos (filhos) de um código NCM.
    Implementação simples: todos os documentos cujo 'codigo' começa com o código base,
    excluindo o próprio código.
    """
    codigo = codigo.strip()
    if not codigo:
        raise HTTPException(status_code=400, detail="Código inválido")

    body = {
        "query": {
            "wildcard": {
                "codigo": {
                    "value": f"{codigo}*"
                }
            }
        },
        "size": 500,
    }

    try:
        res = es.search(index=settings.INDEX_NAME, body=body)
    except Exception as e:
        raise HTTPException(
            status_code=500, detail=f"Erro ao consultar ES (children): {e}"
        )

    children: List[NcmChildItem] = []
    for hit in res["hits"]["hits"]:
        src = hit["_source"]
        cod = src.get("codigo")
        if not cod or cod == codigo:
            continue

        if not cod.startswith(codigo):
            continue

        children.append(
            NcmChildItem(
                codigo=cod,
                descricao=src.get("descricao") or "",
                tipo_ato_ini=src.get("tipo_ato_ini"),
                numero_ato_ini=src.get("numero_ato_ini"),
                ano_ato_ini=src.get("ano_ato_ini"),
            )
        )

    children.sort(key=lambda c: (len(c.codigo.replace(".", "")), c.codigo))

    return NcmChildrenResponse(codigo=codigo, children=children)
