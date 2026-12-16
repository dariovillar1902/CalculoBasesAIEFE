import React, { useEffect } from "react";
// Importa funciones de Redux para despachar acciones y acceder al estado global
import { useDispatch, useSelector } from "react-redux";
// Acción que trae desde el backend la lista de bases de hormigón
import { fetchBasesHormigon } from "../../store/slices/baseHormigonSlice";
// Tipos para el estado global y el tipo de dato BaseHormigon
import type { RootState, AppDispatch } from "../../store";
import type { BaseHormigon } from "../../types/BaseHormigon";
// Estilos específicos para esta tabla
import "./BasesHormigonTable.scss";
// Íconos que se usan en los botones de acción
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faChartBar, faPen, faTrash } from "@fortawesome/free-solid-svg-icons";
// Hook para redireccionar a otras pantallas
import { useNavigate } from "react-router-dom";
// Cliente HTTP para hacer peticiones al backend
import api from "../../utils/api";

// Componente principal que muestra una tabla con las bases de hormigón registradas
const BasesHormigonTable: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();

  // Extrae del estado global los datos, el estado de carga y posibles errores
  const { data, loading, error } = useSelector(
    (state: RootState) => state.baseHormigon
  );

  // Al cargar el componente, se solicita la lista de bases al backend
  useEffect(() => {
    dispatch(fetchBasesHormigon());
  }, [dispatch]);

  // Redirige a la pantalla de resultados, pasando el ID de la base seleccionada
  const handleViewResults = (id: number) => {
    navigate("/resultados", { state: { baseId: id } });
  };

  // Redirige al formulario de edición, pasando el ID de la base a editar
  const handleEdit = (id: number) => {
    navigate("/new", { state: { baseId: id } });
  };

  // Elimina una base luego de confirmar con el usuario
  const handleDelete = async (id: number) => {
    const confirmed = confirm(
      "¿Estás seguro de que quieres eliminar esta base?"
    );
    if (!confirmed) return;

    try {
      // Llama al backend para eliminar la base
      await api.delete(`baseshormigon/${id}`);
      // Vuelve a cargar la lista actualizada
      dispatch(fetchBasesHormigon());
    } catch (error) {
      console.error("Error al eliminar la base:", error);
      alert("No se pudo eliminar la base.");
    }
  };

  // Muestra mensaje de carga mientras se obtienen los datos
  if (loading)
    return (
      <p className="estado-mensaje" role="status">
        Cargando bases… El servidor de cálculo puede tardar unos segundos en despertar.
      </p>
    );
  // Muestra mensaje de error si algo falló
  if (error)
    return (
      <p className="estado-mensaje error" role="alert">
        No se pudieron cargar las bases: {error}. Recargá la página para reintentar.
      </p>
    );

  return (
    <div className="pagina">
      <section className="panel table-panel" aria-labelledby="bases-titulo">
        <div className="table-header">
          <h1 id="bases-titulo" className="titulo-panel">Bases de hormigón</h1>
          <span className="table-count">{data.length} guardadas</span>
        </div>
        {data.length === 0 && (
          <p className="table-empty">
            Todavía no hay bases guardadas. Creá una con “Nueva Base” o importá una planilla.
          </p>
        )}
        <div className="table-container">
        <table className="table">
          <thead>
            <tr>
              <th>Nombre</th>
              <th>Esfuerzo Axil (kN)</th>
              <th>Carga Admisible (kPa)</th>
              <th>Corte X (kN)</th>
              <th>Corte Y (kN)</th>
              <th>Momento X (kNm)</th>
              <th>Momento Y (kNm)</th>
              <th>Módulo Balasto (kN/m3)</th>
              <th className="acciones-column">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {/* Recorre cada base y muestra sus datos en una fila */}
            {data.map((item: BaseHormigon) => (
              <tr key={item.id}>
                <th scope="row">{item.nombre}</th>
                <td>{item.esfuerzoAxil.valor}</td>
                <td>{item.cargaAdmisible.valor}</td>
                <td>{item.corteX.valor}</td>
                <td>{item.corteY.valor}</td>
                <td>{item.momentoX.valor}</td>
                <td>{item.momentoY.valor}</td>
                <td>{item.moduloBalasto.valor}</td>
                <td className="acciones-column">
                  {/* Botón para ver resultados */}
                  <button
                    type="button"
                    className="icon-square-btn"
                    title="Ver resultados"
                    aria-label={`Ver resultados ${item.nombre}`}
                    onClick={() => handleViewResults(item.id)}
                  >
                    <FontAwesomeIcon icon={faChartBar} aria-hidden="true" />
                  </button>

                  {/* Botón para editar la base */}
                  <button
                    type="button"
                    className="icon-square-btn"
                    title="Editar"
                    aria-label={`Editar ${item.nombre}`}
                    onClick={() => handleEdit(item.id)}
                  >
                    <FontAwesomeIcon icon={faPen} aria-hidden="true" />
                  </button>

                  {/* Botón para eliminar la base */}
                  <button
                    type="button"
                    className="icon-square-btn danger"
                    title="Eliminar"
                    aria-label={`Eliminar ${item.nombre}`}
                    onClick={() => handleDelete(item.id)}
                  >
                    <FontAwesomeIcon icon={faTrash} aria-hidden="true" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
      </section>
    </div>
  );
};

export default BasesHormigonTable;
