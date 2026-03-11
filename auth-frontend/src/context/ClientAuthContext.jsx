import { createContext, useContext, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const ClientAuthContext = createContext(null);

export const useClientAuth = () => {
  const context = useContext(ClientAuthContext);
  if (!context) {
    throw new Error('useClientAuth must be used within ClientAuthProvider');
  }
  return context;
};

export const ClientAuthProvider = ({ children }) => {
  const [clientAuth, setClientAuth] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // Load client auth from localStorage on mount
  useEffect(() => {
    const storedAuth = localStorage.getItem('clientAuth');
    if (storedAuth) {
      try {
        setClientAuth(JSON.parse(storedAuth));
      } catch (error) {
        console.error('Failed to parse stored client auth:', error);
        localStorage.removeItem('clientAuth');
      }
    }
    setLoading(false);
  }, []);

  const login = (clientId, clientSecret, clientData) => {
    const auth = {
      clientId,
      clientSecret,
      clientName: clientData?.clientName,
      timestamp: Date.now()
    };
    setClientAuth(auth);
    localStorage.setItem('clientAuth', JSON.stringify(auth));
  };

  const logout = () => {
    setClientAuth(null);
    localStorage.removeItem('clientAuth');
    navigate('/client-login');
  };

  const isAuthenticated = () => {
    if (!clientAuth) return false;
    
    // Optional: Check if auth is older than 24 hours
    const ONE_DAY = 24 * 60 * 60 * 1000;
    if (Date.now() - clientAuth.timestamp > ONE_DAY) {
      logout();
      return false;
    }
    
    return true;
  };

  const value = {
    clientAuth,
    loading,
    login,
    logout,
    isAuthenticated
  };

  return (
    <ClientAuthContext.Provider value={value}>
      {children}
    </ClientAuthContext.Provider>
  );
};
