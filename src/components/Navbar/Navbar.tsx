import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Navbar.scss";
import logo from "../../assets/Logo-AIE.png";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCog, faPlus } from "@fortawesome/free-solid-svg-icons";
import AjustesModal from "../AjustesModal/AjustesModal";

const Navbar: React.FC = () => {
  const navigate = useNavigate();
  // Hook de React Router para redirigir entre rutas

  const [openAjustes, setOpenAjustes] = useState(false);
  // Estado que controla si el modal de ajustes está abierto

  return (
    <>
      <nav className="navbar" aria-label="Principal">
        {/* Marca principal de la app: logo + título.
            Al hacer click vuelve a la pantalla principal */}
        <Link to="/" className="navbar-brand">
          <span className="navbar-logo-placa">
            <img src={logo} alt="Logo AIE" className="navbar-logo" width={166} height={40} />
          </span>
          <span className="navbar-title">Cálculo Bases AIE</span>
        </Link>

        <div className="navbar-controls">
          {/* Botón para abrir el modal de ajustes */}
          <button
            type="button"
            className="ajustes-btn"
            onClick={() => setOpenAjustes(true)}
            title="Ajustes"
            aria-label="Ajustes"
          >
            <FontAwesomeIcon icon={faCog} size="lg" aria-hidden="true" />
          </button>

          {/* Botón para ir al formulario de creación de una nueva base */}
          <button type="button" className="new-button" onClick={() => navigate("/new")}>
            <FontAwesomeIcon icon={faPlus} aria-hidden="true" />
            Nueva Base
          </button>
        </div>
      </nav>

      {/* Modal de ajustes, se muestra sólo si openAjustes es true */}
      <AjustesModal
        isOpen={openAjustes}
        onClose={() => setOpenAjustes(false)}
      />
    </>
  );
};

export default Navbar;
