import React, { createContext, useState, useEffect } from 'react';
import { authAPI } from '../services/api';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [usuario, setUsuario] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const usuarioSalvo = localStorage.getItem('usuario');
    if (usuarioSalvo) {
      try {
        const usuarioData = JSON.parse(usuarioSalvo);
        setUsuario(usuarioData);
      } catch (error) {
        localStorage.removeItem('usuario');
      }
    }
    setLoading(false);
  }, []);

  const login = async (email, senha) => {
    try {
      const response = await authAPI.login({ email, senha });
      const usuarioData = response.data.usuario;
      setUsuario(usuarioData);
      localStorage.setItem('usuario', JSON.stringify(usuarioData));
      return { success: true };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.error || 'Erro ao fazer login' 
      };
    }
  };

  const cadastro = async (nome, email, senha, cpf, telefone, endereco) => {
    try {
      const response = await authAPI.cadastro({ 
        nome, 
        email, 
        senha, 
        cpf: cpf || null, 
        telefone: telefone || null, 
        endereco: endereco || null 
      });
      const usuarioData = response.data.usuario;
      setUsuario(usuarioData);
      localStorage.setItem('usuario', JSON.stringify(usuarioData));
      return { success: true };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.error || 'Erro ao cadastrar' 
      };
    }
  };

  const logout = () => {
    setUsuario(null);
    localStorage.removeItem('usuario');
  };

  const isAdmin = () => {
    return usuario && usuario.tipo === 'admin';
  };

  const isUsuario = () => {
    return usuario && usuario.tipo === 'usuario';
  };

  return (
    <AuthContext.Provider value={{ 
      usuario, 
      loading, 
      login, 
      cadastro, 
      logout, 
      isAdmin, 
      isUsuario 
    }}>
      {children}
    </AuthContext.Provider>
  );
};

