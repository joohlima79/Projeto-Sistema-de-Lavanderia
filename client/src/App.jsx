import React, { useContext, useCallback } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, AuthContext } from './contexts/AuthContext';
import { NotificationProvider, NotificationContext } from './contexts/NotificationContext';
import { useAutoUpdateServicos } from './hooks/useAutoUpdateServicos';
import Menu from './components/Menu';
import Login from './components/Login';
import Cadastro from './components/Cadastro';
import SolicitacaoServico from './components/SolicitacaoServico';
import EstadoServico from './components/EstadoServico';
import ConclusaoServico from './components/ConclusaoServico';
import NotaFiscal from './components/NotaFiscal';
import Relatorios from './components/Relatorios';
import ProtectedRoute from './components/ProtectedRoute';
import HomeRedirect from './components/HomeRedirect';
import './App.css';

function AutoUpdateWrapper({ children }) {
  const { isAdmin, usuario } = useContext(AuthContext);
  const notificationContext = useContext(NotificationContext);
  const showNotificationRef = React.useRef(null);

  React.useEffect(() => {
    if (notificationContext && notificationContext.showNotification) {
      showNotificationRef.current = notificationContext.showNotification;
    }
  }, [notificationContext]);

  const handleEstadoMudou = useCallback((servico, novoEstado) => {
    const showNotification = showNotificationRef.current;
    
    if (!showNotification || typeof showNotification !== 'function') {
      return;
    }
    
    let mensagem = '';
    let tipo = 'info';
    
    const usuarioEhAdmin = usuario && usuario.tipo === 'admin';
    
    if (usuarioEhAdmin) {
      const nomeCliente = servico.cliente_nome || 'Cliente';
      if (novoEstado === 'EM_ANDAMENTO') {
        mensagem = `Serviço #${servico.id} - ${nomeCliente} está em andamento!`;
        tipo = 'info';
      } else if (novoEstado === 'CONCLUIDO') {
        mensagem = `Serviço #${servico.id} - ${nomeCliente} foi concluído automaticamente!`;
        tipo = 'sucesso';
      }
    } else {
      if (novoEstado === 'EM_ANDAMENTO') {
        mensagem = `Serviço #${servico.id} está em andamento!`;
        tipo = 'info';
      } else if (novoEstado === 'CONCLUIDO') {
        mensagem = `Serviço #${servico.id} foi concluído automaticamente!`;
        tipo = 'sucesso';
      }
    }
    
    if (mensagem) {
      try {
        showNotification(mensagem, tipo);
      } catch (error) {
      }
    }
  }, [usuario]);

  const adminStatus = usuario ? isAdmin() : false;

  useAutoUpdateServicos(handleEstadoMudou, adminStatus);
  
  return children;
}

function AppRoutes() {
  return (
    <Router>
      <div className="App">
        <Menu />
        <div className="container">
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/cadastro" element={<Cadastro />} />
            <Route 
              path="/" 
              element={
                <ProtectedRoute>
                  <HomeRedirect />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/solicitacao" 
              element={
                <ProtectedRoute>
                  <SolicitacaoServico />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/estado" 
              element={
                <ProtectedRoute>
                  <EstadoServico />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/conclusao" 
              element={
                <ProtectedRoute requireAdmin={true}>
                  <ConclusaoServico />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/nota/:id" 
              element={
                <ProtectedRoute>
                  <NotaFiscal />
                </ProtectedRoute>
              } 
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </div>
    </Router>
  );
}

function App() {
  return (
    <AuthProvider>
      <NotificationProvider>
        <AutoUpdateWrapper>
          <AppRoutes />
        </AutoUpdateWrapper>
      </NotificationProvider>
    </AuthProvider>
  );
}

export default App;

