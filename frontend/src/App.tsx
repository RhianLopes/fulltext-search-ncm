import { useEffect, useState } from "react"
import "./App.css"

import { searchNcm, getNcmByCode, getNcmHierarchy, getNcmChildren } from "./api"
import type {
  NcmResult,
  NcmHierarchyResponse,
  NcmChildrenResponse,
} from "./api"

import { SearchBar } from "./components/SearchBar"
import { DescriptionResults } from "./components/DescriptionResults"
import { CodeResultView } from "./components/CodeResultView"

type Mode = "descricao" | "codigo"

type NcmByCode = {
  codigo: string
  descricao: string
}

type CodeResultState = NcmByCode | { notFound: true } | null

function App() {
  const [mode, setMode] = useState<Mode>("descricao")
  const [query, setQuery] = useState("")
  const [debouncedQuery, setDebouncedQuery] = useState("")
  const [results, setResults] = useState<NcmResult[]>([])
  const [codeResult, setCodeResult] = useState<CodeResultState>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [total, setTotal] = useState<number | null>(null)
  const [took, setTook] = useState<number | null>(null)

  const [hierarchy, setHierarchy] = useState<NcmHierarchyResponse | null>(null)
  const [hierarchyLoading, setHierarchyLoading] = useState(false)
  const [children, setChildren] = useState<NcmChildrenResponse | null>(null)
  const [childrenLoading, setChildrenLoading] = useState(false)
  const [selectedCodeForContext, setSelectedCodeForContext] = useState<
    string | null
  >(null)

  // debounce
  useEffect(() => {
    const q = query.trim()
    const timer = setTimeout(() => setDebouncedQuery(q), 500)
    return () => clearTimeout(timer)
  }, [query, mode])

  // busca automática
  useEffect(() => {
    runSearch(debouncedQuery)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedQuery, mode])

  async function runSearch(q: string) {
    setError(null)
    setResults([])
    setCodeResult(null)
    setTotal(null)
    setTook(null)
    setHierarchy(null)
    setChildren(null)
    setSelectedCodeForContext(null)

    if (!q) return

    setLoading(true)
    try {
      if (mode === "descricao") {
        const data = await searchNcm({ q, size: 20, fuzzy: true })
        setResults(data.results)
        setTotal(data.total)
        setTook(data.took_ms)
      } else {
        const data = await getNcmByCode(q)
        if (!data.found || !data.ncm) {
          setCodeResult({ notFound: true })
        } else {
          setCodeResult({
            codigo: data.ncm.codigo,
            descricao: data.ncm.descricao,
          })
        }
      }
    } catch (err: unknown) {
      const e = err as Error
      setError(e.message || "Erro ao buscar")
    } finally {
      setLoading(false)
    }
  }

  function handleManualSearch(e: React.FormEvent) {
    e.preventDefault()
    const q = query.trim()
    setDebouncedQuery(q)
    runSearch(q)
  }

  async function loadContext(codigo: string) {
    if (selectedCodeForContext === codigo) {
      setSelectedCodeForContext(null)
      setHierarchy(null)
      setChildren(null)
      return
    }

    setSelectedCodeForContext(codigo)
    setHierarchy(null)
    setChildren(null)
    setHierarchyLoading(true)
    setChildrenLoading(true)

    try {
      const [hierarchyData, childrenData] = await Promise.all([
        getNcmHierarchy(codigo),
        getNcmChildren(codigo),
      ])
      setHierarchy(hierarchyData)
      setChildren(childrenData)
    } catch (err) {
      console.error(err)
    } finally {
      setHierarchyLoading(false)
      setChildrenLoading(false)
    }
  }

  function handleChangeMode(newMode: Mode) {
    setMode(newMode)
    setResults([])
    setCodeResult(null)
    setHierarchy(null)
    setChildren(null)
    setSelectedCodeForContext(null)
  }

  return (
    <div className="page">
      <div className="card">
        <header className="header">
          <h1>Busca de NCM</h1>
          <p>Pesquise códigos NCM por descrição ou código exato.</p>
        </header>

        {/* componente de busca */}
        <SearchBar
          mode={mode}
          onModeChange={handleChangeMode}
          query={query}
          onQueryChange={setQuery}
          loading={loading}
          onSubmit={handleManualSearch}
        />

        <section className="results-section">
          {error && <p className="error">{error}</p>}

          {mode === "descricao" && (
            <DescriptionResults
              results={results}
              total={total}
              took={took}
              selectedCode={selectedCodeForContext}
              hierarchy={hierarchy}
              hierarchyLoading={hierarchyLoading}
              children={children}
              childrenLoading={childrenLoading}
              onToggleContext={loadContext}
            />
          )}

          {mode === "codigo" && (
            <CodeResultView
              result={codeResult}
              selectedCode={selectedCodeForContext}
              hierarchy={hierarchy}
              hierarchyLoading={hierarchyLoading}
              children={children}
              childrenLoading={childrenLoading}
              onToggleContext={loadContext}
            />
          )}
        </section>
      </div>
    </div>
  )
}

export default App
