import type { NcmHierarchyResponse, NcmChildrenResponse } from "../api"

type Props = {
  codigo: string
  hierarchy: NcmHierarchyResponse | null
  hierarchyLoading: boolean
  children: NcmChildrenResponse | null
  childrenLoading: boolean
}

export function HierarchyDetails({
  codigo,
  hierarchy,
  hierarchyLoading,
  children,
  childrenLoading,
}: Props) {
  const isLoading = hierarchyLoading || childrenLoading

  return (
    <div
      style={{
        background: "#f7f7f7",
        padding: "16px",
        borderTop: "1px solid #ddd",
      }}
    >
      <div className="hierarchy-block expand-anim">
        {isLoading ? (
          <p className="info">Carregando contexto...</p>
        ) : (
          <>
            {hierarchy && hierarchy.hierarquia.length > 0 && (
              <div style={{ marginBottom: 12 }}>
                <p className="info">Hierarquia (pais):</p>
                <ul className="hierarchy-list">
                  {hierarchy.hierarquia.map((item) => (
                    <li key={item.codigo}>
                      <span className="hierarchy-code">{item.codigo}</span>
                      <span className="hierarchy-desc">{item.descricao}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {children && (
              <div>
                <p className="info">Desdobramentos (filhos) de {codigo}:</p>
                {children.children.length === 0 ? (
                  <p className="info">Nenhum desdobramento encontrado.</p>
                ) : (
                  <ul className="hierarchy-list">
                    {children.children.map((child) => (
                      <li key={child.codigo}>
                        <span className="hierarchy-code">{child.codigo}</span>
                        <span className="hierarchy-desc">
                          {child.descricao}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
