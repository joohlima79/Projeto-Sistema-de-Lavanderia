import React, { useContext } from 'react';
import { Navigate } from 'react-router-dom';
import { AuthContext } from '../contexts/AuthContext';

function HomeRedirect() {
  const { usuario, isAdmin, loading } = useContext(AuthContext);

  if (loading) {
    return <div className="container">Carregando...</div>;
  }

  if (!usuario) {
    return <Navigate to="/login" replace />;
  }

  if (isAdmin()) {
    return <Navigate to="/estado" replace />;
  }

  return <Navigate to="/solicitacao" replace />;
}

export default HomeRedirect;

