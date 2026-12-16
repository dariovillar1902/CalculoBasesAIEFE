import { useEffect, useState, type CSSProperties, type JSX } from "react";
import { useLocation } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../../store/hooks.ts";

// Thunks de cálculo por pasos
import {
  fetchBaseHormigon,
  fetchDimensionesBase,
  fetchCalculoCuantia,
  fetchVerificaPunzonado,
  fetchVerificaCorte,
  fetchCalculoArmadura,
  fetchCalculoArmaduraConDiametros,
  fetchEsfuerzosBase,
  fetchVerificacionesBase,
  fetchComputo,
} from "../../store/slices/baseHormigonResultsSlice.ts";

// Thunks de exportación (Excel, CSV, PDF)
import {
  exportBaseHormigonCsv,
  exportBaseHormigonExcel,
  exportBaseHormigonPdf,
} from "../../store/slices/baseHormigonExcelSlice.ts";

import { useAutomatico } from "../../context/automatico-context.tsx";

// Diagramas
import DiagramaPlantaBase from "../DiagramaPlantaBase.tsx";
import DiagramaVistaXBase from "../DiagramaVistaXBase.tsx";
import DiagramaVistaYBase from "../DiagramaVistaYBase.tsx";

// Secciones de fórmulas
import FormulasDimensionesBase from "../FormulasDimensionesBase/FormulasDimensionesBase.tsx";
import FormulasCalculoCuantia from "../FormulasCalculoCuantia/FormulasCalculoCuantia.tsx";
import FormulasVerificacionPunzonado from "../FormulasVerificacionPunzonado/FormulasVerificacionPunzonado.tsx";
import FormulasVerificacionCorte from "../FormulasVerificacionCorte/FormulasVerificacionCorte.tsx";
import FormulasCalculoArmadura from "../FormulasCalculoArmadura/FormulasCalculoArmadura.tsx";
import FormulasEsfuerzosBase from "../FormulasEsfuerzosBase/FormulasEsfuerzosBase.tsx";
import FormulasVerificacionesBase from "../FormulasVerificacionesBase/FormulasVerificacionesBase.tsx";
import FormulasComputo from "../FormulasComputo/FormulasComputo.tsx";
import ResumenVerificaciones from "../ResumenVerificaciones/ResumenVerificaciones.tsx";

import "katex/dist/katex.min.css";
import "./ResultadosBase.scss";

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faFileCsv,
  faFileExcel,
  faFilePdf,
} from "@fortawesome/free-solid-svg-icons";

import type { AnyAction } from "redux";
import type { RootState } from "../../store/index.ts";
import type { ThunkAction } from "@reduxjs/toolkit";
import { API_PROBLEM_ERROR } from "../../utils/api.ts";

// -----------------------------
// CONFIG
// -----------------------------

// Diámetros disponibles para elegir barras manuales
const BAR_DIAMETERS = [10, 12, 16, 20, 25];

// Errores serializados por Redux cuyo mensaje vino del backend y se puede mostrar.
const isApiProblem = (err: unknown): err is { message: string } =>
  typeof err === "object" &&
  err !== null &&
  "name" in err &&
  err.name === API_PROBLEM_ERROR &&
  "message" in err &&
  typeof err.message === "string";

// Tipo genérico para thunks
type AppThunk<ReturnType = unknown> = ThunkAction<
  ReturnType,
  RootState,
  unknown,
  AnyAction
>;

// Un "paso" en el procesamiento automático
type ThunkStep = {
  label: string; // lo que se muestra en pantalla
  action: () => AppThunk; // thunk que se ejecuta para ese paso
};

// Configuración de los pasos de procesamiento automático
// Se centraliza acá para que sea fácil agregar, quitar o reordenar pasos
const stepsConfig = (baseId: number): ThunkStep[] => [
  {
    action: () => fetchDimensionesBase(baseId),
    label: "Estimando dimensiones...",
  },
  {
    action: () => fetchEsfuerzosBase(baseId),
    label: "Obteniendo esfuerzos...",
  },
  {
    action: () => fetchVerificacionesBase(baseId),
    label: "Ejecutando verificaciones...",
  },
  { action: () => fetchCalculoCuantia(baseId), label: "Calculando cuantía..." },
  {
    action: () => fetchVerificaPunzonado(baseId),
    label: "Verificando punzonado...",
  },
  { action: () => fetchVerificaCorte(baseId), label: "Verificando corte..." },
  {
    action: () => fetchCalculoArmadura(baseId),
    label: "Calculando armadura...",
  },
  { action: () => fetchComputo(baseId), label: "Realizando cómputo..." },

  // Pasos conceptuales (no ejecutan thunks reales)
  {
    action: () => () => Promise.resolve("Resumen listo"),
    label: "Resumiendo verificaciones...",
  },
  {
    action: () => () => Promise.resolve("Diagramas generados"),
    label: "Generando diagramas...",
  },
];
const ResultadosBase: React.FC = () => {
  const location = useLocation();

  // Recibimos el ID de la base desde la navegación previa
  const baseId: number = location.state?.baseId;

  const dispatch = useAppDispatch();

  // Valores globales del contexto: modo automático, invertir resultados y mostrar fórmulas
  const { automatico, invertirResultados, mostrarFormulas } = useAutomatico();

  // Estado local del componente
  const [showResults, setShowResults] = useState(false);
  const [statusMessage, setStatusMessage] = useState("Iniciando...");
  const [progress, setProgress] = useState(0);
  const [currentStep, setCurrentStep] = useState(0);

  // Estado para diámetros seleccionados manualmente
  const [barraX, setBarraX] = useState<number | null>(null);
  const [barraY, setBarraY] = useState<number | null>(null);

  // Selección de datos del store (resultados)
  const {
    base,
    dimensionesBase,
    esfuerzosBase,
    verificacionesBase,
    verificaPunzonado,
    verificaCorte,
    calculoCuantia,
    calculoArmadura,
    computo,
    loading,
  } = useAppSelector((state) => state.baseHormigonResults);

  // Lista de pasos disponible solo si existe baseId
  const steps = baseId ? stepsConfig(baseId) : [];

  // -----------------------------
  // Cargar datos básicos de la base seleccionada
  // -----------------------------
  useEffect(() => {
    if (baseId) dispatch(fetchBaseHormigon(baseId));
  }, [baseId, dispatch]);

  // -----------------------------
  // Si el modo automático está activo → ejecutar todos los pasos en orden
  // -----------------------------
  useEffect(() => {
    if (!baseId || !automatico) return;
    setShowResults(true);
    runSteps();
  }, [baseId, automatico, dispatch]);

  // -----------------------------
  // Ejecuta un paso individual del procesamiento
  // -----------------------------
  const executeStep = async (stepIndex: number) => {
    const { action, label } = steps[stepIndex];

    setStatusMessage(label);
    setProgress(((stepIndex + 1) / steps.length) * 100);

    try {
      // Despacha el thunk correspondiente
      const result = dispatch(action()) as { unwrap: () => Promise<unknown> };

      // Si el thunk soporta unwrap(), lo usamos para detectar errores correctamente
      if ("unwrap" in result && typeof result.unwrap === "function") {
        await result.unwrap();
      } else {
        await result;
      }
    } catch (err) {
      console.error(`Error en paso "${label}":`, err);
      setStatusMessage(
        isApiProblem(err) ? `Error en: ${label}. ${err.message}` : `Error en: ${label}`
      );
      return false;
    }

    // Pausa estética para que el usuario vea el update progresivo
    await new Promise((res) => setTimeout(res, 1000));

    setCurrentStep(stepIndex + 1);
    return true;
  };

  // -----------------------------
  // Ejecuta todos los pasos en cadena (modo automático)
  // -----------------------------
  const runSteps = async () => {
    for (let i = 0; i < steps.length; i++) {
      const success = await executeStep(i);
      if (!success) break; // corta si un paso falla
    }
  };

  // -----------------------------
  // Modo manual → ejecuta el siguiente paso al presionar un botón
  // -----------------------------
  const handleNextStep = async () => {
    if (!showResults) setShowResults(true);
    if (currentStep < steps.length) {
      await executeStep(currentStep);
    }
  };

  // -----------------------------
  // Exportación: Excel / CSV / PDF
  // -----------------------------
  const handleExport = async (
    exportFn: typeof exportBaseHormigonExcel,
    filename: string
  ) => {
    try {
      const resultAction = await dispatch(exportFn(baseId));

      // Si el thunk fue exitoso, generamos el archivo
      if (exportFn.fulfilled.match(resultAction)) {
        const blob = resultAction.payload;
        const url = URL.createObjectURL(blob);

        const a = document.createElement("a");
        a.href = url;
        a.download = filename;
        a.click();

        URL.revokeObjectURL(url);
      }
    } catch {
      console.error(`Exportación ${filename} fallida`);
    }
  };
  // Si todavía se está cargando la base → mostramos un spinner inicial
  if (loading.base || !base)
    return (
      <div className="carga-inicial" role="status">
        <div className="spinner" aria-hidden="true" />
        <p>Cargando base…</p>
      </div>
    );

  // ---------------------------------------------------------
  // Contenedor de cada paso con su componente asociado
  // Se renderizan solo si sus dependencias están listas
  // ---------------------------------------------------------
  const stepComponents: (JSX.Element | null)[] = [
    dimensionesBase && base ? (
      <div key="dimensiones" className="fade-in formulas-container">
        <FormulasDimensionesBase
          dimensionesBase={dimensionesBase}
          base={base}
          showFormulas={mostrarFormulas}
        />
      </div>
    ) : null,

    esfuerzosBase && dimensionesBase && base ? (
      <div key="esfuerzos" className="fade-in formulas-container">
        <FormulasEsfuerzosBase
          base={base}
          dimensionesBase={dimensionesBase}
          esfuerzosBase={esfuerzosBase}
          showFormulas={mostrarFormulas}
        />
      </div>
    ) : null,

    verificacionesBase && esfuerzosBase && dimensionesBase && base ? (
      <div key="verificaciones" className="fade-in formulas-container">
        <FormulasVerificacionesBase
          verificacionesBase={verificacionesBase}
          esfuerzosBase={esfuerzosBase}
          base={base}
          dimensionesBase={dimensionesBase}
          showFormulas={mostrarFormulas}
        />
      </div>
    ) : null,

    calculoCuantia && dimensionesBase && base ? (
      <div key="cuantia" className="fade-in formulas-container">
        <FormulasCalculoCuantia
          calculoCuantia={calculoCuantia}
          base={base}
          dimensionesBase={dimensionesBase}
          showFormulas={mostrarFormulas}
        />
      </div>
    ) : null,

    verificaPunzonado && dimensionesBase && base ? (
      <div key="punzonado" className="fade-in formulas-container">
        <FormulasVerificacionPunzonado
          verificaPunzonado={verificaPunzonado}
          base={base}
          dimensionesBase={dimensionesBase}
          showFormulas={mostrarFormulas}
        />
      </div>
    ) : null,

    verificaCorte && dimensionesBase && base ? (
      <div key="corte" className="fade-in formulas-container">
        <FormulasVerificacionCorte
          verificaCorte={verificaCorte}
          base={base}
          dimensionesBase={dimensionesBase}
          showFormulas={mostrarFormulas}
        />
      </div>
    ) : null,

    calculoArmadura && calculoCuantia && dimensionesBase && base ? (
      <div key="armadura" className="fade-in formulas-container">
        <FormulasCalculoArmadura
          calculoArmadura={calculoArmadura}
          base={base}
          dimensionesBase={dimensionesBase}
          cuantia={calculoCuantia}
          showFormulas={mostrarFormulas}
        />
      </div>
    ) : null,

    computo && calculoArmadura && calculoCuantia && dimensionesBase && base ? (
      <div key="computo" className="fade-in formulas-container">
        <FormulasComputo
          calculoArmadura={calculoArmadura}
          base={base}
          dimensionesBase={dimensionesBase}
          cuantia={calculoCuantia}
          computo={computo}
          showFormulas={mostrarFormulas}
        />
      </div>
    ) : null,

    verificacionesBase &&
    verificaCorte &&
    verificaPunzonado &&
    esfuerzosBase &&
    dimensionesBase &&
    base ? (
      <div key="resumen" className="fade-in formulas-container">
        <ResumenVerificaciones
          verificacionesBase={verificacionesBase}
          verificaCorte={verificaCorte}
          verificaPunzonado={verificaPunzonado}
          esfuerzosBase={esfuerzosBase}
          base={base}
          dimensionesBase={dimensionesBase}
          showFormulas={mostrarFormulas}
        />
      </div>
    ) : null,

    // Diagramas (planta, vistas X e Y)
    dimensionesBase && calculoArmadura && base ? (
      <div
        key="diagramas"
        className="fade-in diagramas-container"
      >
        <div className="estructura-diagrama">
          <h3>Planta</h3>
          <DiagramaPlantaBase
            dimensionesBase={dimensionesBase}
            calculoArmadura={calculoArmadura}
            baseHormigon={base}
          />
        </div>

        <div className="estructura-diagrama">
          <h3>Vista X</h3>
          <DiagramaVistaXBase
            dimensionesBase={dimensionesBase}
            baseHormigon={base}
          />
        </div>

        <div className="estructura-diagrama">
          <h3>Vista Y</h3>
          <DiagramaVistaYBase
            dimensionesBase={dimensionesBase}
            baseHormigon={base}
          />
        </div>
      </div>
    ) : null,
  ];

  // ----------------------------------------------------------------
  // Si invertirResultados=true, se muestran en orden inverso
  // currentStep determina cuántos se renderizan
  // ----------------------------------------------------------------
  const displayedSteps = invertirResultados
    ? [...stepComponents].filter(Boolean).reverse().slice(0, currentStep)
    : stepComponents.filter(Boolean).slice(0, currentStep);

  // ----------------------------------------------------------------
  // Render principal del componente
  // ----------------------------------------------------------------
  return (
    <div className="resultados-base pagina">
      {/* Cartel de la base: nombre y datos de entrada */}
      <section className="cartel panel" aria-labelledby="cartel-titulo">
        <h1 id="cartel-titulo" className="cartel-titulo">
          <span className="cartel-rotulo">Resultados</span>
          {base.nombre}
        </h1>
        <dl className="cartel-filas">
          {[
            ["Esfuerzo axil", base.esfuerzoAxil],
            ["Carga admisible", base.cargaAdmisible],
            ["Corte X", base.corteX],
            ["Corte Y", base.corteY],
            ["Momento X", base.momentoX],
            ["Momento Y", base.momentoY],
          ].map(([label, dato]) => {
            const par = dato as { valor: number; unidad: string };
            return (
              <div key={label as string} className="cartel-fila">
                <dt>{label as string}</dt>
                <dd>
                  {par.valor} <span className="cartel-unidad">{par.unidad}</span>
                </dd>
              </div>
            );
          })}
        </dl>

        <div className="cartel-acciones">
          {/* Botones de exportación */}
          <div className="export-buttons" role="group" aria-label="Exportar resultados">
            <button
              type="button"
              onClick={() =>
                handleExport(exportBaseHormigonExcel, "BaseHormigon.xlsx")
              }
              className="boton boton-borde"
              title="Exportar a Excel"
            >
              <FontAwesomeIcon icon={faFileExcel} aria-hidden="true" />
              Excel
            </button>

            <button
              type="button"
              onClick={() =>
                handleExport(exportBaseHormigonCsv, "BaseHormigon.csv")
              }
              className="boton boton-borde"
              title="Exportar a CSV"
            >
              <FontAwesomeIcon icon={faFileCsv} aria-hidden="true" />
              CSV
            </button>

            <button
              type="button"
              onClick={() =>
                handleExport(exportBaseHormigonPdf, "BaseHormigon.pdf")
              }
              className="boton boton-borde"
              title="Exportar a PDF"
            >
              <FontAwesomeIcon icon={faFilePdf} aria-hidden="true" />
              PDF
            </button>
          </div>

      {/* Botón para avanzar pasos manualmente */}
      {!automatico && currentStep < steps.length && (
        <button
          type="button"
          className="boton boton-solido"
          onClick={handleNextStep}
        >
          Continuar Procesamiento
        </button>
      )}

      {/* Selección manual de diámetros */}
      <div className="diametros">
        {["X", "Y"].map((dir) => {
          const value = dir === "X" ? barraX : barraY;
          const setter = dir === "X" ? setBarraX : setBarraY;
          const otherValue = dir === "X" ? barraY : barraX;

          return (
            <label key={dir} className="diametro">
              Diámetro Barras {dir} (mm):
              <select
                value={value ?? ""}
                onChange={(e) => {
                  const newVal = Number(e.target.value);
                  setter(newVal);

                  // Se recalcula solo si ambos diámetros están seleccionados
                  if (!isNaN(newVal) && otherValue !== null) {
                    dispatch(
                      fetchCalculoArmaduraConDiametros({
                        id: baseId,
                        diametroX: dir === "X" ? newVal : barraX!,
                        diametroY: dir === "Y" ? newVal : barraY!,
                      })
                    );
                  }
                }}
                className="diametro-select"
              >
                <option value="" disabled>
                  Seleccionar
                </option>
                {BAR_DIAMETERS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </label>
          );
        })}
      </div>

        </div>

        {/* Barra de progreso: una estación por paso del cálculo */}
        <div
          className="progress-bar-container"
          role="progressbar"
          aria-label="Progreso del cálculo"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(progress)}
          style={{ "--estaciones": steps.length || 1 } as CSSProperties}
        >
          <div className="progress-bar" style={{ width: `${progress}%` }} />
        </div>

        <p className="status-message" aria-live="polite">{statusMessage}</p>
      </section>

      {/* Render dinámico de los pasos */}
      <div className="resultados-steps">
        {displayedSteps.map((step, i) => (
          <div key={i}>{step}</div>
        ))}
      </div>
    </div>
  );
};

export default ResultadosBase;
