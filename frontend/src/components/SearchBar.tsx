type Mode = "descricao" | "codigo"

type SearchBarProps = {
  mode: Mode
  onModeChange: (mode: Mode) => void
  query: string
  onQueryChange: (value: string) => void
  loading: boolean
  onSubmit: (e: React.FormEvent) => void
}

export function SearchBar({
  mode,
  onModeChange,
  query,
  onQueryChange,
  loading,
  onSubmit,
}: SearchBarProps) {
  return (
    <form className="search-box" onSubmit={onSubmit}>
      <div className="mode-toggle">
        <button
          type="button"
          className={mode === "descricao" ? "mode-btn active" : "mode-btn"}
          onClick={() => onModeChange("descricao")}
        >
          Por descrição
        </button>
        <button
          type="button"
          className={mode === "codigo" ? "mode-btn active" : "mode-btn"}
          onClick={() => onModeChange("codigo")}
        >
          Por código
        </button>
      </div>

      <div className="search-input-row">
        <input
          type="text"
          className="search-input"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder={
            mode === "descricao"
              ? `Ex: "vinho espumante", "coleções", "animais vivos"`
              : `Ex: 2204.10, 01, 9705.21.00`
          }
        />
        <button
          type="submit"
          className={`search-button ${loading ? "loading" : ""}`}
          disabled={loading}
        >
          {loading ? "Buscando..." : "Buscar"}
        </button>
      </div>

      <p className="hint">
        Busca automática enquanto você digita. Exemplos:{" "}
        <code>vinho espumante</code> ou <code>2204.10</code>.
      </p>
    </form>
  )
}
