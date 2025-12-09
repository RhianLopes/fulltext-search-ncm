import os
import json

from elasticsearch import Elasticsearch, helpers


ES_HOST = os.getenv("ES_URL", "http://localhost:9200")
INDEX_NAME = os.getenv("INDEX_NAME", "ncm")

JSON_FILE = "Tabela_NCM_Vigente_20251205.json"


def create_index(es: Elasticsearch, index_name: str):
    body = {
        "settings": {
            "analysis": {
                "analyzer": {
                    "pt_br_analyzer": {
                        "tokenizer": "standard",
                        "filter": ["lowercase", "asciifolding", "portuguese_stemmer"],
                    }
                },
                "filter": {
                    "portuguese_stemmer": {
                        "type": "stemmer",
                        "language": "light_portuguese",
                    }
                },
            }
        },
        "mappings": {
            "properties": {
                "codigo": {"type": "keyword"},
                "descricao": {
                    "type": "text",
                    "analyzer": "pt_br_analyzer",
                    "search_analyzer": "pt_br_analyzer",
                },
                "descricao_completa": {
                    "type": "text",
                    "analyzer": "pt_br_analyzer",
                    "search_analyzer": "pt_br_analyzer",
                },
                "data_inicio": {
                    "type": "date",
                    "format": "dd/MM/yyyy||yyyy-MM-dd",
                },
                "data_fim": {
                    "type": "date",
                    "format": "dd/MM/yyyy||yyyy-MM-dd",
                },
                "tipo_ato_ini": {"type": "keyword"},
                "numero_ato_ini": {"type": "keyword"},
                "ano_ato_ini": {"type": "keyword"},
            }
        },
    }

    # ignore=400: se o índice já existir ou der erro de "resource_already_exists", ele só ignora
    resp = es.indices.create(index=index_name, body=body, ignore=400)

    if resp.get("acknowledged"):
        print(f"Índice {index_name} criado.")
    else:
        print(f"Índice {index_name} já existia ou criação ignorada: {resp}")

def load_ncm_list():
    print(f"Lendo arquivo {JSON_FILE} ...")
    with open(JSON_FILE, "r", encoding="utf-8") as f:
        data = json.load(f)

    # usamos explicitamente a chave "Nomenclaturas"
    ncm_list = data["Nomenclaturas"]

    print(f"Total de registros em Nomenclaturas: {len(ncm_list)}")
    print("Primeiro registro (para conferência):")
    print(json.dumps(ncm_list[0], ensure_ascii=False, indent=2))

    return ncm_list


def generate_actions(ncm_list):
    """
    Mapeia:
      Codigo        -> codigo
      Descricao     -> descricao / descricao_completa
      Data_Inicio   -> data_inicio
      Data_Fim      -> data_fim
      Tipo_Ato_Ini  -> tipo_ato_ini
      Numero_Ato_Ini-> numero_ato_ini
      Ano_Ato_Ini   -> ano_ato_ini
    """
    for item in ncm_list:
        codigo_raw = item.get("Codigo")
        if not codigo_raw:
            continue

        codigo = str(codigo_raw).strip()

        doc = {
            "codigo": codigo,
            "descricao": item.get("Descricao"),
            "descricao_completa": item.get("Descricao"),
            "data_inicio": item.get("Data_Inicio"),
            "data_fim": item.get("Data_Fim"),
            "tipo_ato_ini": item.get("Tipo_Ato_Ini"),
            "numero_ato_ini": item.get("Numero_Ato_Ini"),
            "ano_ato_ini": item.get("Ano_Ato_Ini"),
        }

        yield {
            "_index": INDEX_NAME,
            "_id": codigo,  # 1 doc por código NCM
            "_source": doc,
        }


def bulk_index(es: Elasticsearch, ncm_list):
    print("Indexando documentos no Elasticsearch (bulk)...")
    helpers.bulk(es, generate_actions(ncm_list))
    print("Indexação concluída.")


def test_search(es: Elasticsearch):
    print("\nExemplo de busca por texto 'Animais vivos':")
    resp = es.search(
        index=INDEX_NAME,
        body={
            "query": {
                "multi_match": {
                    "query": "animais vivos",
                    "fields": ["descricao", "descricao_completa"],
                }
            },
            "size": 5,
        },
    )
    print("Hits:")
    for hit in resp["hits"]["hits"]:
        src = hit["_source"]
        print(src["codigo"], "-", src.get("descricao") or src.get("descricao_completa"))


def main():
    es = Elasticsearch(ES_HOST, request_timeout=60)

    # 1) cria índice se ainda não existir
    create_index(es, INDEX_NAME)

    # 2) carrega lista de NCMs
    ncm_list = load_ncm_list()

    # 3) faz bulk indexing
    bulk_index(es, ncm_list)

    # 4) teste simples
    test_search(es)


if __name__ == "__main__":
    main()
