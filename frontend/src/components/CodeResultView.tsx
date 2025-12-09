import type { NcmHierarchyResponse, NcmChildrenResponse } from "../api"
import { HierarchyDetails } from "./HierarchyDetails"

type NcmByCode = {
  codigo: string
  descricao: string
} | null

type NotFound = { notFound: true }

type Props = {
  result: NcmByCode | NotFound | null
  selectedCode: string | null
  hierarchy: NcmHierarchyResponse | null
  hierarchyLoading: boolean
  children: NcmChildrenResponse | null
  childrenLoading: boolean
  onToggleContext: (codigo: string) => void
}

export function CodeResultView({
  result,
  selectedCode,
  hierarchy,
  hierarchyLoading,
  children,
  childrenLoading,
  onToggleContext,
}: Props) {
  if (!result) return null

  if ("notFound" in result) {
    return (
      <div className="results-card">
        <p className="info">Nenhum NCM encontrado com esse código.</p>
      </div>
    )
  }

  const isExpanded = selectedCode === result.codigo

  return (
    <div className="results-card">
      <table className="results-table">
        <thead>
          <tr>
            <th style={{ width: "40px" }}></th>
            <th>Código</th>
            <th>Descrição</th>
          </tr>
        </thead>
        <tbody>
          <tr
            className="result-row"
            onClick={() => onToggleContext(result.codigo)}
            style={{ cursor: "pointer" }}
          >
            <td style={{ width: "40px", textAlign: "center" }}>
              <span
                className={
                  isExpanded ? "chevron chevron-down" : "chevron chevron-right"
                }
              />
            </td>
            <td>{result.codigo}</td>
            <td>{result.descricao}</td>
          </tr>

          {isExpanded && (
            <tr className="expand-row">
              <td colSpan={3} style={{ padding: 0 }}>
                <HierarchyDetails
                  codigo={result.codigo}
                  hierarchy={hierarchy}
                  hierarchyLoading={hierarchyLoading}
                  children={children}
                  childrenLoading={childrenLoading}
                />
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  )
}
