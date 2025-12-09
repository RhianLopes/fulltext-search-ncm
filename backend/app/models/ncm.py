from typing import List, Optional
from pydantic import BaseModel


class NcmResult(BaseModel):
    codigo: str
    descricao: str
    data_inicio: Optional[str] = None
    data_fim: Optional[str] = None
    tipo_ato_ini: Optional[str] = None
    numero_ato_ini: Optional[str] = None
    ano_ato_ini: Optional[str] = None
    score: float


class SearchResponse(BaseModel):
    total: int
    took_ms: int
    results: List[NcmResult]


class NcmByCode(BaseModel):
    codigo: str
    descricao: str
    data_inicio: Optional[str] = None
    data_fim: Optional[str] = None
    tipo_ato_ini: Optional[str] = None
    numero_ato_ini: Optional[str] = None
    ano_ato_ini: Optional[str] = None


class NcmByCodeResponse(BaseModel):
    found: bool
    ncm: Optional[NcmByCode] = None


class NcmHierarchyItem(BaseModel):
    codigo: str
    descricao: str


class NcmHierarchyResponse(BaseModel):
    codigo: str
    hierarquia: List[NcmHierarchyItem]


class NcmChildItem(BaseModel):
    codigo: str
    descricao: str
    tipo_ato_ini: Optional[str] = None
    numero_ato_ini: Optional[str] = None
    ano_ato_ini: Optional[str] = None


class NcmChildrenResponse(BaseModel):
    codigo: str
    children: List[NcmChildItem]
