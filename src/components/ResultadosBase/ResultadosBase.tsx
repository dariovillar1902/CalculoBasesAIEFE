import { useLocation } from "react-router-dom";
import { useBaseHormigonResults } from "../../store/hooks";
import ResultadosBaseFormulas from "../ResultadosBaseFormulas/ResultadosBaseFormulas";
import ResultadosBaseDiagramas from "../ResultadosBaseDiagramas/ResultadosBaseDiagramas";
import "./ResultadosBase.scss";

const ResultadosBase = () => {
  const baseId = useLocation().state?.baseId;
  const { state, base, showResults, progress, statusMessage } =
    useBaseHormigonResults(baseId);

  return (
    <div className="resultados-base">
      <h2>Resultados {base?.nombre ? " - " + base.nombre : ""}</h2>

      <div className="progress-bar-container">
        <div className="progress-bar" style={{ width: `${progress}%` }} />
      </div>
      <p className="status-message">{statusMessage}</p>

      {!showResults ? null : (
        <>
          <ResultadosBaseFormulas {...state} base={base!} />
          <ResultadosBaseDiagramas
            dimensionesBase={state.dimensionesBase}
            calculoArmadura={state.calculoArmadura}
            base={base!}
          />
        </>
      )}
    </div>
  );
};

export default ResultadosBase;
