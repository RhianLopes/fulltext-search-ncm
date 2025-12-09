export type NcmResult = {
  codigo: string
  descricao: string
  data_inicio: string | null
  data_fim: string | null
  tipo_ato_ini: string | null
  numero_ato_ini: string | null
  ano_ato_ini: string | null
  score: number
}

export type NcmHierarchyItem = {
  codigo: string
  descricao: string
}

export type NcmHierarchyResponse = {
  codigo: string
  hierarquia: NcmHierarchyItem[]
}

export type NcmChildrenItem = {
  codigo: string
  descricao: string
  tipo_ato_ini: string | null
  numero_ato_ini: string | null
  ano_ato_ini: string | null
}

export type NcmChildrenResponse = {
  codigo: string
  children: NcmChildrenItem[]
}

export type NcmByCode = {
  codigo: string
  descricao: string
  data_inicio: string | null
  data_fim: string | null
  tipo_ato_ini: string | null
  numero_ato_ini: string | null
  ano_ato_ini: string | null
}

export type NcmByCodeResponse =
  | {
      found: true
      ncm: NcmByCode
    }
  | {
      found: false
      ncm?: undefined
    }

export type SearchResponse = {
  total: number
  took_ms: number
  results: NcmResult[]
}

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? "http://127.0.0.1:8000/api/v1/ncm"

export async function healthCheck() {
  const res = await fetch(`${API_BASE_URL}/health`)
  if (!res.ok) {
    throw new Error("Healthcheck da API falhou")
  }
  return res.json() as Promise<{ status: string }>
}

export async function searchNcm(params: {
  q: string
  size?: number
  fuzzy?: boolean
}): Promise<SearchResponse> {
  const url = new URL(`${API_BASE_URL}/search`)
  url.searchParams.set("q", params.q)
  if (params.size != null) url.searchParams.set("size", String(params.size))
  if (params.fuzzy != null) url.searchParams.set("fuzzy", String(params.fuzzy))

  const res = await fetch(url.toString())
  if (!res.ok) {
    throw new Error("Erro ao buscar NCM por descrição")
  }

  return res.json()
}

export async function getNcmByCode(codigo: string): Promise<NcmByCodeResponse> {
  const res = await fetch(`${API_BASE_URL}/${encodeURIComponent(codigo)}`)

  if (!res.ok) {
    if (res.status === 404) {
      return { found: false }
    }
    throw new Error("Erro ao buscar NCM por código")
  }

  return res.json()
}

export async function getNcmHierarchy(
  codigo: string
): Promise<NcmHierarchyResponse> {
  const res = await fetch(
    `${API_BASE_URL}/${encodeURIComponent(codigo)}/context`
  )

  if (!res.ok) {
    if (res.status === 404) {
      return { codigo, hierarquia: [] }
    }
    throw new Error("Erro ao buscar hierarquia do NCM")
  }

  return res.json()
}

export async function getNcmChildren(
  codigo: string
): Promise<NcmChildrenResponse> {
  const res = await fetch(
    `${API_BASE_URL}/${encodeURIComponent(codigo)}/children`
  )

  if (!res.ok) {
    throw new Error("Erro ao buscar desdobramentos do NCM")
  }

  return res.json()
}
