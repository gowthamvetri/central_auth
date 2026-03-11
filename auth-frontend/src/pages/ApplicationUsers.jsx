import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useClientAuth } from '../context/ClientAuthContext';
import api from '../services/api';
import StatusBadge from '../components/StatusBadge';
import { HiArrowLeft, HiArrowRight } from 'react-icons/hi';
import { FaUser, FaShieldAlt, FaUserCircle, FaTrash, FaEdit, FaSearch } from 'react-icons/fa';
import { MdClose } from 'react-icons/md';

/**
 * APPLICATION USERS MANAGEMENT
 * 
 * View and manage users who have access to your application.
 * Monitor roles, status, and user activity.
 * 
 * UX Philosophy:
 * - User list is spatial and animated
 * - Role badges have visual hierarchy
 * - Status indicators are live and pulsing
 * - Navigation feels fluid and kinetic
 */
export default function ApplicationUsers() {
  const { clientId } = useParams();
  const navigate = useNavigate();
  const { clientAuth } = useClientAuth();
  const [users, setUsers] = useState([]);
  const [clientData, setClientData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editingUser, setEditingUser] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  // Fetch client details and users
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);

        // Fetch client details
        const clientResponse = await api.get(`/client/${clientId}`, {
          headers: {
            'X-Client-ID': clientAuth?.clientId,
            'X-Client-Secret': clientAuth?.clientSecret
          }
        });
        setClientData(clientResponse.data);

        // Fetch users for this application
        const usersResponse = await api.get(`/client/${clientId}/users`, {
          headers: {
            'X-Client-ID': clientAuth?.clientId,
            'X-Client-Secret': clientAuth?.clientSecret
          }
        });
        setUsers(usersResponse.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load application users');
        console.error('Error fetching data:', err);
      } finally {
        setLoading(false);
      }
    };

    if (clientId) {
      fetchData();
    }
  }, [clientId, clientAuth]);

  // Update user role
  const handleUpdateRole = async (userEmail, newRole) => {
    if (!window.confirm(`Change user role to ${newRole}?`)) return;
    
    try {
      setLoading(true);
      await api.put('/client/update-role', null, {
        params: {
          email: userEmail,
          targetClientId: clientId,
          role: newRole
        },
        headers: {
          'X-Client-ID': clientAuth?.clientId,
          'X-Client-Secret': clientAuth?.clientSecret
        }
      });
      
      // Refresh user list
      const usersResponse = await api.get(`/client/${clientId}/users`, {
        headers: {
          'X-Client-ID': clientAuth?.clientId,
          'X-Client-Secret': clientAuth?.clientSecret
        }
      });
      setUsers(usersResponse.data);
      setEditingUser(null);
      setError(null);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update role');
      console.error('Error updating role:', err);
    } finally {
      setLoading(false);
    }
  };

  // Revoke user access
  const handleRevokeAccess = async (userEmail) => {
    if (!window.confirm(`Revoke access for ${userEmail}?`)) return;
    
    try {
      setLoading(true);
      await api.delete('/client/revoke-access', {
        params: {
          email: userEmail,
          targetClientId: clientId
        },
        headers: {
          'X-Client-ID': clientAuth?.clientId,
          'X-Client-Secret': clientAuth?.clientSecret
        }
      });
      
      // Refresh user list
      const usersResponse = await api.get(`/client/${clientId}/users`, {
        headers: {
          'X-Client-ID': clientAuth?.clientId,
          'X-Client-Secret': clientAuth?.clientSecret
        }
      });
      setUsers(usersResponse.data);
      setError(null);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to revoke access');
      console.error('Error revoking access:', err);
    } finally {
      setLoading(false);
    }
  };

  const getRoleBadgeColor = (role) => {
    const roleColors = {
      ADMIN: 'bg-red-500/20 text-red-300 border-red-500/50',
      USER: 'bg-blue-500/20 text-blue-300 border-blue-500/50',
      VIEWER: 'bg-gray-500/20 text-gray-300 border-gray-500/50'
    };
    return roleColors[role] || roleColors.USER;
  };

  const getRoleIcon = (role) => {
    if (role === 'ADMIN') return <FaShieldAlt className="text-lg" />;
    return <FaUserCircle className="text-lg" />;
  };

  // Filter users based on search term
  const filteredUsers = users.filter(user => {
    if (!searchTerm) return true;
    const search = searchTerm.toLowerCase();
    return (
      user.email.toLowerCase().includes(search) ||
      user.role.toLowerCase().includes(search) ||
      (user.active ? 'active' : 'inactive').includes(search)
    );
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#13005A] via-[#00337C] to-[#13005A] flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block w-16 h-16 border-4 border-[#1C82AD] border-t-[#03C988] rounded-full mb-4" />
          <p className="text-white font-mono">Loading users...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#13005A] via-[#00337C] to-[#13005A] text-white py-12 px-6">
      <div className="container mx-auto max-w-6xl">
        
        {/* Header */}
        <div className="mb-12">
          <button
            onClick={() => navigate('/client- dashboard')}
            className="flex items-center gap-2 text-[#03C988] hover:text-white mb-6 transition-colors group"
          >
            <HiArrowLeft className="group-hover:-translate-x-1 transition-transform" />
            <span className="font-mono">Back to Dashboard</span>
          </button>

          <div className="glass p-8 border-l-4 border-[#03C988]">
            
            <div className="flex items-start justify-between">
              <div>
                <h1 className="text-5xl font-black mb-2">
                  <span className="bg-gradient-to-r from-[#1C82AD] to-[#03C988] bg-clip-text text-transparent">
                    APPLICATION
                  </span>
                  {' '}USERS
                </h1>
                {clientData && (
                  <p className="text-xl text-[#03C988]/70 font-mono">
                    {clientData.clientName}
                  </p>
                )}
                <p className="text-[#03C988]/50 font-mono text-sm mt-2">
                  {filteredUsers.length} of {users.length} {users.length === 1 ? 'user' : 'users'}
                  {searchTerm && ' (filtered)'}
                </p>
              </div>
              <div className="flex items-center gap-4">
                <FaUser className="text-6xl text-[#1C82AD]/30" />
              </div>
            </div>
          </div>
        </div>

        {/* Search Bar */}
        {!loading && !error && users.length > 0 && (
          <div className="glass p-6 mb-6 border-l-4 border-[#1C82AD]">
            <div className="flex items-center gap-4">
              <div className="flex-1 relative">
                <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-[#03C988]/50" />
                <input
                  type="text"
                  placeholder="Search by email, role, or status..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 bg-[#13005A]/50 border border-[#1C82AD]/30 rounded-lg text-white placeholder-[#03C988]/30 focus:border-[#03C988] focus:outline-none transition-colors font-mono"
                />
              </div>
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm('')}
                  className="px-4 py-3 bg-red-500/20 text-red-300 border border-red-500/30 rounded-lg hover:bg-red-500/30 transition-colors font-mono text-sm flex items-center gap-2"
                >
                  <MdClose />
                  Clear
                </button>
              )}
            </div>
          </div>
        )}

        {/* Error Display */}
        {error && (
          <div className="glass border-2 border-red-500/50 p-6 mb-8">
            <div className="flex items-center gap-3">
              <MdClose className="text-3xl text-red-500" />
              <div>
                <div className="text-red-400 font-bold mb-1">Failed to Load Users</div>
                <div className="text-red-200">{error}</div>
              </div>
            </div>
          </div>
        )}

        {/* No Results State */}
        {!loading && !error && users.length > 0 && filteredUsers.length === 0 && (
          <div className="glass p-16 text-center">
            <FaSearch className="text-8xl text-[#1C82AD]/30 mx-auto mb-6" />
            <h2 className="text-3xl font-bold text-white mb-3">No Users Found</h2>
            <p className="text-[#03C988]/70 max-w-md mx-auto mb-6">
              No users match your search term "{searchTerm}".
            </p>
            <button
              onClick={() => setSearchTerm('')}
              className="px-6 py-3 bg-[#1C82AD]/20 text-[#03C988] border border-[#1C82AD]/50 rounded-lg hover:bg-[#1C82AD]/30 transition-colors font-mono"
            >
              Clear Search
            </button>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && users.length === 0 && (
          <div className="glass p-16 text-center">
            <FaUser className="text-8xl text-[#1C82AD]/30 mx-auto mb-6" />
            <h2 className="text-3xl font-bold text-white mb-3">No Users Yet</h2>
            <p className="text-[#03C988]/70 max-w-md mx-auto">
              No users have been granted access to this application yet.
              Users can be added through the admin panel.
            </p>
          </div>
        )}

        {/* Users Grid */}
        {!loading && !error && filteredUsers.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredUsers.map((user, index) => (
              <div
                key={index}
                className="user-card glass p-6 border-l-4 border-[#1C82AD] hover:border-[#03C988] transition-all duration-300 group relative"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-start gap-4">
                    <div className="w-14 h-14 rounded-full bg-gradient-to-br from-[#1C82AD] to-[#03C988] flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform">
                      <FaUser className="text-2xl text-white" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-white mb-1 group-hover:text-[#03C988] transition-colors">
                        {user.email.split('@')[0]}
                      </h3>
                      <p className="text-[#03C988]/60 text-sm font-mono">
                        {user.email}
                      </p>
                    </div>
                  </div>
                  
                  {/* Status Badge */}
                  <div>
                    <StatusBadge status={user.active ? 'active' : 'inactive'} size="sm" />
                  </div>
                </div>

                {/* Role Badge and Actions */}
                <div className="flex items-center justify-between pt-4 border-t border-[#1C82AD]/20">
                  {editingUser === user.email ? (
                    <div className="flex items-center gap-2 flex-1">
                      <select
                        className="px-3 py-1 bg-[#13005A] border border-[#1C82AD] text-white rounded font-mono text-sm"
                        defaultValue={user.role}
                        onChange={(e) => handleUpdateRole(user.email, e.target.value)}
                      >
                        <option value="USER">USER</option>
                        <option value="ADMIN">ADMIN</option>
                        <option value="MANAGER">MANAGER</option>
                        <option value="VIEWER">VIEWER</option>
                      </select>
                      <button
                        onClick={() => setEditingUser(null)}
                        className="px-3 py-1 bg-gray-500/20 text-gray-300 rounded hover:bg-gray-500/30 transition-colors"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <>
                      <div className={`px-4 py-2 rounded-md border flex items-center gap-2 ${getRoleBadgeColor(user.role)}`}>
                        {getRoleIcon(user.role)}
                        <span className="font-mono text-sm font-bold">{user.role}</span>
                      </div>
                      
                      {/* Action Buttons */}
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setEditingUser(user.email)}
                          className="p-2 bg-blue-500/20 text-blue-300 rounded hover:bg-blue-500/30 transition-colors"
                          title="Edit Role"
                        >
                          <FaEdit />
                        </button>
                        <button
                          onClick={() => handleRevokeAccess(user.email)}
                          className="p-2 bg-red-500/20 text-red-300 rounded hover:bg-red-500/30 transition-colors"
                          title="Revoke Access"
                        >
                          <FaTrash />
                        </button>
                      </div>
                    </>
                  )}
                </div>

                {/* Hover Effect Overlay */}
                <div className="absolute inset-0 bg-gradient-to-r from-[#1C82AD]/10 to-[#03C988]/10 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none rounded" />
              </div>
            ))}
          </div>
        )}

        {/* Summary Card */}
        {!loading && !error && users.length > 0 && (
          <div className="glass p-8 mt-12">
            <h3 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
              <HiArrowRight className="text-[#03C988]" />
              User Summary
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="terminal p-4">
                <div className="text-[#03C988]/60 text-sm font-mono mb-1">Total Users</div>
                <div className="text-3xl font-black text-white">{users.length}</div>
              </div>
              <div className="terminal p-4">
                <div className="text-[#03C988]/60 text-sm font-mono mb-1">Active Users</div>
                <div className="text-3xl font-black text-green-400">
                  {users.filter(u => u.active).length}
                </div>
              </div>
              <div className="terminal p-4">
                <div className="text-[#03C988]/60 text-sm font-mono mb-1">Admins</div>
                <div className="text-3xl font-black text-red-400">
                  {users.filter(u => u.role === 'ADMIN').length}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
