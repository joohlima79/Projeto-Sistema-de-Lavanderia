import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../contexts/AuthContext';
import './Menu.css';

function Menu() {
  const { usuario, logout, isAdmin } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!usuario) {
    return null;
  }

  return (
    <nav className="menu">
      <div className="menu-container">
        <h1 className="menu-title">Sistema de Lavanderia</h1>
        <ul className="menu-list">
          {!isAdmin() && (
            <li>
              <Link to="/solicitacao">Solicitação de Serviço</Link>
            </li>
          )}
          <li>
            <Link to="/estado">Estado do Serviço</Link>
          </li>
          {isAdmin() && (
            <li>
              <Link to="/conclusao">Conclusão do Serviço</Link>
            </li>
          )}
          <li className="menu-user">
            <span className="user-name">{usuario.nome}</span>
            <button onClick={handleLogout} className="btn-logout">Sair</button>
          </li>
        </ul>
      </div>
    </nav>
  );
}

export default Menu;

