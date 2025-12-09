from functools import lru_cache

from elasticsearch import Elasticsearch

from app.core.config import settings


@lru_cache
def get_es_client() -> Elasticsearch:
    return Elasticsearch(settings.ES_URL)
