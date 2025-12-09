import type {
  NcmResult,
  NcmHierarchyResponse,
  NcmChildrenResponse,
} from "../api"
import { HierarchyDetails } from "./HierarchyDetails"

type Props = {
  results: NcmResult[]
  total: number | null
  took: number | null
  selectedCode: string | null
  hierarchy: NcmHierarchyResponse | null
  hierarchyLoading: boolean
  children: NcmChildrenResponse | null
  childrenLoading: boolean
  onToggleContext: (codigo: string) => void
}

export function DescriptionResults({
  results,
  total,
  took,
  selectedCode,
  hierarchy,
  hierarchyLoading,
  children,
  childrenLoading,
  onToggleContext,
}: Props) {
  if (!results.length && total === null) return null

  return (
    <>
      {total !== null && (
        <p className="meta">
          {total} resultados encontrados em {took} ms
        </p>
      )}

      {results.length > 0 && (
        <div className="results-card">
          <table className="results-table">
            <thead>
              <tr>
                <th style={{ width: "40px" }}></th>
                <th>Código</th>
                <th>Descrição</th>
                <th>Score</th>
              </tr>
            </thead>
            <tbody>
              {results.map((r) => {
                const isExpanded = selectedCode === r.codigo
                return (
                  <>
                    <tr
                      key={r.codigo}
                      className="result-row fade-in-up"
                      onClick={() => onToggleContext(r.codigo)}
                    >
                      <td style={{ width: "40px", textAlign: "center" }}>
                        <span
                          className={
                            isExpanded
                              ? "chevron chevron-down"
                              : "chevron chevron-right"
                          }
                        />
                      </td>
                      <td>{r.codigo}</td>
                      <td>{r.descricao}</td>
                      <td>{r.score.toFixed(3)}</td>
                    </tr>

                    {isExpanded && (
                      <tr key={`${r.codigo}-details`} className="expand-row">
                        <td colSpan={4} style={{ padding: 0 }}>
                          <HierarchyDetails
                            codigo={r.codigo}
                            hierarchy={hierarchy}
                            hierarchyLoading={hierarchyLoading}
                            children={children}
                            childrenLoading={childrenLoading}
                          />
                        </td>
                      </tr>
                    )}
                  </>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </>
  )
}
