import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useClientAuth } from '../context/ClientAuthContext';
import api from '../services/api';
import CopyField from '../components/CopyField';
import StatusBadge from '../components/StatusBadge';
import { 
  FaUsers, 
  FaSignOutAlt, 
  FaKey, 
  FaCog, 
  FaChartLine,
  FaShieldAlt,
  FaRocket
} from 'react-icons/fa';
import { MdWarning, MdCheckCircle } from 'react-icons/md';

/**
 * AUTHENTICATED CLIENT DASHBOARD
 * 
 * Application owner's control center.
 * Displays their application stats, users, and management tools.
 * 
 * UX Philosophy:
 * - Automatic data loading based on logged-in client
 * - Clear visualization of application health
 * - Quick access to user management
 * - Secure credential display
 */
export default function AuthenticatedClientDashboard() {
  const navigate = useNavigate();
  const { clientAuth, logout } = useClientAuth();
  
  const [clientData, setClientData] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [rotatedSecret, setRotatedSecret] = useState(null);

  // Fetch client data and users on mount
  useEffect(() => {
    const fetchData = async () => {
      if (!clientAuth) return;

      try {
        setLoading(true);
        setError(null);

        // Fetch client details
        const clientResponse = await api.get(`/client/${clientAuth.clientId}`, {
          headers: {
            'X-Client-ID': clientAuth.clientId,
            'X-Client-Secret': clientAuth.clientSecret
          }
        });
        setClientData(clientResponse.data);

        // Fetch application users
        try {
          const usersResponse = await api.get(`/client/${clientAuth.clientId}/users`, {
            headers: {
              'X-Client-ID': clientAuth.clientId,
              'X-Client-Secret': clientAuth.clientSecret
            }
          });
          setUsers(usersResponse.data);
        } catch (userErr) {
          console.warn('Could not fetch users:', userErr);
          setUsers([]); // Continue without users if endpoint fails
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load application data');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [clientAuth]);

  const handleRotateSecret = async () => {
    if (!window.confirm('⚠️ Are you sure? The old secret will be invalid immediately.')) {
      return;
    }

    setLoading(true);
    try {
      const response = await api.post(
        `/client/${clientAuth.clientId}/rotate-secret`,
        {},
        {
          headers: {
            'X-Client-ID': clientAuth.clientId,
            'X-Client-Secret': clientAuth.clientSecret
          }
        }
      );
      setRotatedSecret(response.data.clientSecret);
      alert('✅ Secret rotated successfully! Copy the new secret - it will only be shown once.');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to rotate secret');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    if (window.confirm('Sign out of client portal?')) {
      logout();
    }
  };

  if (loading && !clientData) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#13005A',
        position: 'relative',
        overflow: 'hidden'
      }}>
        {/* Ambient background grid */}
        <div style={{
          position: 'absolute',
          inset: 0,
          opacity: 0.1,
          backgroundImage: 'linear-gradient(#1C82AD 1px, transparent 1px), linear-gradient(90deg, #1C82AD 1px, transparent 1px)',
          backgroundSize: '50px 50px'
        }} />
        
        <div style={{ textAlign: 'center', color: 'white', position: 'relative', zIndex: 1 }}>
          <div style={{
            width: '60px',
            height: '60px',
            border: '5px solid rgba(28, 130, 173, 0.3)',
            borderTop: '5px solid #03C988',
            borderRadius: '50%',
            margin: '0 auto 20px'
          }}></div>
          <p style={{ fontSize: '18px' }}>Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  if (error && !clientData) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#13005A',
        padding: '20px',
        position: 'relative',
        overflow: 'hidden'
      }}>
        {/* Ambient background grid */}
        <div style={{
          position: 'absolute',
          inset: 0,
          opacity: 0.1,
          backgroundImage: 'linear-gradient(#1C82AD 1px, transparent 1px), linear-gradient(90deg, #1C82AD 1px, transparent 1px)',
          backgroundSize: '50px 50px'
        }} />
        
        <div style={{
          position: 'relative',
          background: 'rgba(10, 22, 40, 0.8)',
          backdropFilter: 'blur(20px)',
          borderRadius: '16px',
          padding: '40px',
          maxWidth: '500px',
          textAlign: 'center',
          border: '1px solid rgba(239, 68, 68, 0.3)',
          zIndex: 1
        }}>
          <MdWarning size={60} color="#ef4444" style={{ marginBottom: '20px' }} />
          <h2 style={{ color: 'white', marginBottom: '10px' }}>Error Loading Dashboard</h2>
          <p style={{ color: 'rgba(255, 255, 255, 0.6)', marginBottom: '30px' }}>{error}</p>
          <button
            onClick={handleLogout}
            style={{
              padding: '12px 30px',
              borderRadius: '8px',
              border: 'none',
              background: 'linear-gradient(135deg, #1C82AD, #03C988)',
              color: 'white',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'all 0.3s ease'
            }}
            onMouseEnter={(e) => {
              e.target.style.transform = 'translateY(-2px)';
              e.target.style.boxShadow = '0 8px 20px rgba(3, 201, 136, 0.3)';
            }}
            onMouseLeave={(e) => {
              e.target.style.transform = 'translateY(0)';
              e.target.style.boxShadow = 'none';
            }}
          >
            Return to Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{
        minHeight: '100vh',
        background: '#13005A',
        paddingTop: '80px',
        paddingBottom: '60px',
        position: 'relative',
        overflow: 'hidden'
      }}
    >
      {/* Ambient background grid - matches landing page */}
      <div style={{
        position: 'fixed',
        inset: 0,
        opacity: 0.1,
        pointerEvents: 'none'
      }}>
        <div style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: 'linear-gradient(#1C82AD 1px, transparent 1px), linear-gradient(90deg, #1C82AD 1px, transparent 1px)',
          backgroundSize: '50px 50px',
        }} />
      </div>

      {/* Floating orbs */}
      <div style={{
        position: 'fixed',
        top: '25%',
        right: '25%',
        width: '384px',
        height: '384px',
        background: 'radial-gradient(circle, rgba(28, 130, 173, 0.2), rgba(3, 201, 136, 0.2))',
        borderRadius: '50%',
        filter: 'blur(60px)',
        pointerEvents: 'none'
      }} />
      <div className="dashboard-orb" style={{
        position: 'fixed',
        bottom: '25%',
        left: '25%',
        width: '320px',
        height: '320px',
        background: 'radial-gradient(circle, rgba(0, 51, 124, 0.2), rgba(28, 130, 173, 0.2))',
        borderRadius: '50%',
        filter: 'blur(60px)',
        pointerEvents: 'none'
      }} />

      {/* Content container */}
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 20px', position: 'relative', zIndex: 1 }}>
        {/* Header */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '40px',
          flexWrap: 'wrap',
          gap: '20px'
        }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '10px' }}>
              <div style={{
                width: '48px',
                height: '48px',
                borderRadius: '12px',
                background: 'linear-gradient(135deg, #1C82AD, #03C988)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <FaRocket size={24} color="white" />
              </div>
              <h1 style={{
                fontSize: '36px',
                fontWeight: '700',
                background: 'linear-gradient(135deg, #ffffff 0%, #03C988 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
                margin: 0
              }}>
                {clientData?.clientName || 'Application Dashboard'}
              </h1>
            </div>
            <p style={{ color: 'rgba(255, 255, 255, 0.6)', fontSize: '14px', margin: 0 }}>
              Manage your application • Monitoring enabled
            </p>
          </div>
          <button
            onClick={handleLogout}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '12px 24px',
              borderRadius: '8px',
              border: '1px solid rgba(28, 130, 173, 0.5)',
              background: 'rgba(28, 130, 173, 0.1)',
              color: 'white',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'all 0.3s ease'
            }}
            onMouseEnter={(e) => {
              e.target.style.background = 'rgba(28, 130, 173, 0.2)';
              e.target.style.transform = 'translateY(-2px)';
            }}
            onMouseLeave={(e) => {
              e.target.style.background = 'rgba(28, 130, 173, 0.1)';
              e.target.style.transform = 'translateY(0)';
            }}
          >
            <FaSignOutAlt />
            Sign Out
          </button>
        </div>

        {/* Stats Grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
          gap: '20px',
          marginBottom: '40px'
        }}>
          {/* Status Card */}
          <div className="stat-card dashboard-card" style={{
            position: 'relative',
            background: 'rgba(10, 22, 40, 0.6)',
            backdropFilter: 'blur(20px)',
            borderRadius: '16px',
            padding: '25px',
            border: '1px solid rgba(28, 130, 173, 0.3)',
            overflow: 'hidden'
          }}>
            {/* Accent line */}
            <div style={{
              position: 'absolute',
              left: 0,
              top: 0,
              bottom: 0,
              width: '3px',
              background: 'linear-gradient(180deg, #1C82AD, #03C988, #1C82AD)',
              borderRadius: '3px 0 0 3px'
            }} />
            
            {/* Technical grid overlay */}
            <div style={{
              position: 'absolute',
              inset: 0,
              opacity: 0.05,
              backgroundImage: 'linear-gradient(#1C82AD 1px, transparent 1px), linear-gradient(90deg, #1C82AD 1px, transparent 1px)',
              backgroundSize: '20px 20px'
            }} />
            
            <div style={{ position: 'relative', zIndex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '15px' }}>
                {clientData?.active ? (
                  <MdCheckCircle size={24} color="#03C988" />
                ) : (
                  <MdWarning size={24} color="#f59e0b" />
                )}
                <h3 style={{ color: 'white', fontSize: '16px', margin: 0 }}>Status</h3>
              </div>
              <StatusBadge status={clientData?.active ? 'active' : 'inactive'} />
            </div>
          </div>

          {/* Users Count Card */}
          <div className="stat-card dashboard-card" style={{
            position: 'relative',
            background: 'rgba(10, 22, 40, 0.6)',
            backdropFilter: 'blur(20px)',
            borderRadius: '16px',
            padding: '25px',
            border: '1px solid rgba(28, 130, 173, 0.3)',
            overflow: 'hidden'
          }}>
            {/* Accent line */}
            <div style={{
              position: 'absolute',
              left: 0,
              top: 0,
              bottom: 0,
              width: '3px',
              background: 'linear-gradient(180deg, #1C82AD, #03C988, #1C82AD)',
              borderRadius: '3px 0 0 3px'
            }} />
            
            {/* Technical grid overlay */}
            <div style={{
              position: 'absolute',
              inset: 0,
              opacity: 0.05,
              backgroundImage: 'linear-gradient(#1C82AD 1px, transparent 1px), linear-gradient(90deg, #1C82AD 1px, transparent 1px)',
              backgroundSize: '20px 20px'
            }} />
            
            <div style={{ position: 'relative', zIndex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '15px' }}>
                <FaUsers size={24} color="#03C988" />
                <h3 style={{ color: 'white', fontSize: '16px', margin: 0 }}>Users</h3>
              </div>
              <p style={{ 
                fontSize: '32px', 
                fontWeight: '700', 
                color: 'white',
                margin: 0
              }}>
                {users.length}
              </p>
              <p style={{ color: 'rgba(255, 255, 255, 0.5)', fontSize: '13px', marginTop: '5px' }}>
                Active registrations
              </p>
            </div>
          </div>

          {/* Security Card */}
          <div className="stat-card dashboard-card" style={{
            position: 'relative',
            background: 'rgba(10, 22, 40, 0.6)',
            backdropFilter: 'blur(20px)',
            borderRadius: '16px',
            padding: '25px',
            border: '1px solid rgba(28, 130, 173, 0.3)',
            overflow: 'hidden'
          }}>
            {/* Accent line */}
            <div style={{
              position: 'absolute',
              left: 0,
              top: 0,
              bottom: 0,
              width: '3px',
              background: 'linear-gradient(180deg, #1C82AD, #03C988, #1C82AD)',
              borderRadius: '3px 0 0 3px'
            }} />
            
            {/* Technical grid overlay */}
            <div style={{
              position: 'absolute',
              inset: 0,
              opacity: 0.05,
              backgroundImage: 'linear-gradient(#1C82AD 1px, transparent 1px), linear-gradient(90deg, #1C82AD 1px, transparent 1px)',
              backgroundSize: '20px 20px'
            }} />
            
            <div style={{ position: 'relative', zIndex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '15px' }}>
                <FaShieldAlt size={24} color="#1C82AD" />
                <h3 style={{ color: 'white', fontSize: '16px', margin: 0 }}>Security</h3>
              </div>
              <p style={{ color: '#03C988', fontSize: '16px', fontWeight: '600' }}>
                BCrypt Protected
              </p>
              <p style={{ color: 'rgba(255, 255, 255, 0.5)', fontSize: '13px', marginTop: '5px' }}>
                Client secret encrypted
              </p>
            </div>
          </div>
        </div>

        {/* Client Credentials */}
        <div className="dashboard-card" style={{
          position: 'relative',
          background: 'rgba(10, 22, 40, 0.6)',
          backdropFilter: 'blur(20px)',
          borderRadius: '16px',
          padding: '30px',
          border: '1px solid rgba(28, 130, 173, 0.3)',
          marginBottom: '30px',
          overflow: 'hidden'
        }}>
          {/* Accent line */}
          <div style={{
            position: 'absolute',
            left: 0,
            top: 0,
            bottom: 0,
            width: '3px',
            background: 'linear-gradient(180deg, #1C82AD, #03C988, #1C82AD)',
            borderRadius: '3px 0 0 3px'
          }} />
          
          {/* Technical grid overlay */}
          <div style={{
            position: 'absolute',
            inset: 0,
            opacity: 0.05,
            backgroundImage: 'linear-gradient(#1C82AD 1px, transparent 1px), linear-gradient(90deg, #1C82AD 1px, transparent 1px)',
            backgroundSize: '20px 20px'
          }} />
          
          <div style={{ position: 'relative', zIndex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '25px' }}>
              <FaKey size={22} color="#03C988" />
              <h2 style={{ color: 'white', fontSize: '20px', margin: 0 }}>
                Application Credentials
              </h2>
            </div>

          <div style={{ marginBottom: '20px' }}>
            <label style={{ 
              display: 'block', 
              color: 'rgba(255, 255, 255, 0.7)', 
              fontSize: '13px',
              marginBottom: '8px',
              fontWeight: '600'
            }}>
              Client ID
            </label>
            <CopyField value={clientData?.clientId} />
          </div>

          {rotatedSecret && (
            <div style={{
              background: 'rgba(3, 201, 136, 0.1)',
              border: '1px solid rgba(3, 201, 136, 0.3)',
              borderRadius: '12px',
              padding: '15px',
              marginBottom: '20px'
            }}>
              <p style={{ color: '#03C988', fontWeight: '600', marginBottom: '10px', fontSize: '14px' }}>
                ✅ New Client Secret (save this now!)
              </p>
              <CopyField value={rotatedSecret} />
            </div>
          )}

          <button
            onClick={handleRotateSecret}
            disabled={loading}
            style={{
              padding: '12px 24px',
              borderRadius: '8px',
              border: '1px solid rgba(28, 130, 173, 0.5)',
              background: 'rgba(28, 130, 173, 0.2)',
              color: '#03C988',
              fontWeight: '600',
              cursor: loading ? 'not-allowed' : 'pointer',
              fontSize: '14px',
              transition: 'all 0.3s ease',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}
            onMouseEnter={(e) => {
              if (!loading) e.target.style.background = 'rgba(28, 130, 173, 0.3)';
            }}
            onMouseLeave={(e) => {
              e.target.style.background = 'rgba(28, 130, 173, 0.2)';
            }}
          >
            🔄 Rotate Client Secret
          </button>
          </div>
        </div>

        {/* Users List */}
        <div className="dashboard-card" style={{
          position: 'relative',
          background: 'rgba(10, 22, 40, 0.6)',
          backdropFilter: 'blur(20px)',
          borderRadius: '16px',
          padding: '30px',
          border: '1px solid rgba(28, 130, 173, 0.3)',
          overflow: 'hidden'
        }}>
          {/* Accent line */}
          <div style={{
            position: 'absolute',
            left: 0,
            top: 0,
            bottom: 0,
            width: '3px',
            background: 'linear-gradient(180deg, #1C82AD, #03C988, #1C82AD)',
            borderRadius: '3px 0 0 3px'
          }} />
          
          {/* Technical grid overlay */}
          <div style={{
            position: 'absolute',
            inset: 0,
            opacity: 0.05,
            backgroundImage: 'linear-gradient(#1C82AD 1px, transparent 1px), linear-gradient(90deg, #1C82AD 1px, transparent 1px)',
            backgroundSize: '20px 20px'
          }} />
          
          <div style={{ position: 'relative', zIndex: 1 }}>
            <div style={{ 
              display: 'flex', 
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '25px',
              flexWrap: 'wrap',
              gap: '15px'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <FaUsers size={22} color="#03C988" />
                <h2 style={{ color: 'white', fontSize: '20px', margin: 0 }}>
                  Application Users
                </h2>
              </div>
              <button
                onClick={() => navigate(`/application/${clientAuth.clientId}/users`)}
                style={{
                  padding: '10px 20px',
                  borderRadius: '8px',
                  border: 'none',
                  background: 'linear-gradient(135deg, #1C82AD, #03C988)',
                  color: 'white',
                  fontWeight: '600',
                  cursor: 'pointer',
                  fontSize: '14px',
                  transition: 'all 0.3s ease',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
                onMouseEnter={(e) => {
                  e.target.style.transform = 'translateY(-2px)';
                  e.target.style.boxShadow = '0 8px 20px rgba(3, 201, 136, 0.3)';
                }}
                onMouseLeave={(e) => {
                  e.target.style.transform = 'translateY(0)';
                  e.target.style.boxShadow = 'none';
                }}
              >
                View All Users →
              </button>
            </div>

          {users.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 20px' }}>
              <FaUsers size={48} color="rgba(28, 130, 173, 0.5)" style={{ marginBottom: '15px' }} />
              <p style={{ color: 'rgba(255, 255, 255, 0.7)', fontSize: '16px' }}>
                No users registered yet
              </p>
              <p style={{ color: 'rgba(255, 255, 255, 0.4)', fontSize: '14px' }}>
                Users will appear here when they register for your application
              </p>
            </div>
          ) : (
            <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid rgba(28, 130, 173, 0.2)' }}>
                    <th style={{ textAlign: 'left', padding: '12px', color: 'rgba(255, 255, 255, 0.6)', fontSize: '13px' }}>
                      Email
                    </th>
                    <th style={{ textAlign: 'left', padding: '12px', color: 'rgba(255, 255, 255, 0.6)', fontSize: '13px' }}>
                      Role
                    </th>
                    <th style={{ textAlign: 'left', padding: '12px', color: 'rgba(255, 255, 255, 0.6)', fontSize: '13px' }}>
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {users.slice(0, 5).map((user, index) => (
                    <tr 
                      key={index}
                      style={{ 
                        borderBottom: '1px solid rgba(28, 130, 173, 0.1)',
                        transition: 'background 0.2s ease'
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(28, 130, 173, 0.1)'}
                      onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                    >
                      <td style={{ padding: '12px', color: 'white', fontSize: '14px' }}>
                        {user.email}
                      </td>
                      <td style={{ padding: '12px' }}>
                        <span style={{
                          padding: '4px 12px',
                          borderRadius: '6px',
                          background: user.role === 'ADMIN' 
                            ? 'rgba(28, 130, 173, 0.3)' 
                            : 'rgba(3, 201, 136, 0.2)',
                          color: user.role === 'ADMIN' ? '#1C82AD' : '#03C988',
                          fontSize: '12px',
                          fontWeight: '600'
                        }}>
                          {user.role}
                        </span>
                      </td>
                      <td style={{ padding: '12px' }}>
                        <span style={{
                          padding: '4px 12px',
                          borderRadius: '6px',
                          background: user.active 
                            ? 'rgba(3, 201, 136, 0.2)' 
                            : 'rgba(239, 68, 68, 0.2)',
                          color: user.active ? '#03C988' : '#ef4444',
                          fontSize: '12px',
                          fontWeight: '600'
                        }}>
                          {user.active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {users.length > 5 && (
                <p style={{ 
                  textAlign: 'center', 
                  color: 'rgba(255, 255, 255, 0.5)', 
                  fontSize: '13px',
                  marginTop: '15px'
                }}>
                  Showing 5 of {users.length} users
                </p>
              )}
            </div>
          )}
          </div>
        </div>
      </div>
    </div>
  );
}
