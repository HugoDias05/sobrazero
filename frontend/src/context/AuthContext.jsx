import { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('szToken');
    const userData = localStorage.getItem('szUsuario');
    if (token && userData) {
      try {
        setUsuario(JSON.parse(userData));
      } catch {
        localStorage.removeItem('szToken');
        localStorage.removeItem('szUsuario');
      }
    }
    setLoading(false);
  }, []);

  function login(token, userData) {
    localStorage.setItem('szToken', token);
    localStorage.setItem('szUsuario', JSON.stringify(userData));
    setUsuario(userData);
  }

  function updateUsuario(token, userData) {
    localStorage.setItem('szToken', token);
    localStorage.setItem('szUsuario', JSON.stringify(userData));
    setUsuario(userData);
  }

  function logout() {
    localStorage.removeItem('szToken');
    localStorage.removeItem('szUsuario');
    setUsuario(null);
  }

  return (
    <AuthContext.Provider value={{ usuario, login, updateUsuario, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
