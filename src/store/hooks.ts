import {
  type TypedUseSelectorHook,
  useDispatch,
  useSelector,
} from "react-redux";
import type { RootState, AppDispatch } from "../store";
import { useEffect, useState } from "react";
import {
  fetchDimensionesBase,
  fetchEsfuerzosBase,
  fetchVerificacionesBase,
  fetchCalculoCuantia,
  fetchVerificaPunzonado,
  fetchVerificaCorte,
  fetchCalculoArmadura,
  fetchComputo,
} from "../store/slices/baseHormigonResultsSlice";
import { useAutomatico } from "../context/automatico-context";

export const useAppDispatch: () => AppDispatch = useDispatch;
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;

export function useBaseHormigonResults(baseId: number | undefined) {
  const dispatch = useAppDispatch();
  const { automatico } = useAutomatico();

  const [showResults, setShowResults] = useState(false);
  const [statusMessage, setStatusMessage] = useState("Iniciando...");
  const [progress, setProgress] = useState(0);
  const [currentStep, setCurrentStep] = useState(0);

  const state = useAppSelector((state) => state.baseHormigonResults);
  const base = useAppSelector((state) =>
    state.baseHormigon.data.find((b) => b.id === baseId)
  );

  const steps = baseId
    ? [
        { action: fetchDimensionesBase, label: "Estimando dimensiones..." },
        { action: fetchEsfuerzosBase, label: "Obteniendo esfuerzos..." },
        {
          action: fetchVerificacionesBase,
          label: "Ejecutando verificaciones...",
        },
        { action: fetchCalculoCuantia, label: "Calculando cuantía..." },
        { action: fetchVerificaPunzonado, label: "Verificando punzonado..." },
        { action: fetchVerificaCorte, label: "Verificando corte..." },
        { action: fetchCalculoArmadura, label: "Calculando armadura..." },
        { action: fetchComputo, label: "Realizando cómputo..." },
      ]
    : [];

  useEffect(() => {
    if (!baseId) return;

    if (!automatico) {
      setShowResults(true);
      return;
    }

    if (!base) return;

    setShowResults(true);

    const run = async () => {
      for (let i = 0; i < steps.length; i++) {
        const { action, label } = steps[i];
        setStatusMessage(label);
        setProgress(((i + 1) / steps.length) * 100);

        try {
          await dispatch(action(baseId)).unwrap();
        } catch (err) {
          setStatusMessage(`Error en: ${label}`);
          break;
        }

        await new Promise((res) => setTimeout(res, 300));
        setCurrentStep(i + 1);
      }
    };

    run();
  }, [baseId, automatico, base]);

  const manualStep = async () => {
    if (currentStep >= steps.length) return;
    const { action, label } = steps[currentStep];
    setStatusMessage(label);
    try {
      await dispatch(action(baseId!)).unwrap();
      setCurrentStep((s) => s + 1);
      setProgress(((currentStep + 1) / steps.length) * 100);
    } catch {
      setStatusMessage(`Error en: ${label}`);
    }
  };

  return {
    state,
    base,
    showResults,
    progress,
    statusMessage,
    manualStep,
    currentStep,
  };
}
