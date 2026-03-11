import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { createEntranceTimeline } from '../motion/orchestrator';
import api from '../services/api';
import CopyField, { SimpleCopyField } from '../components/CopyField';
import StatusBadge, { TypeBadge } from '../components/StatusBadge';
import { HiArrowRight } from 'react-icons/hi';
import { MdClose, MdCheckCircle, MdWarning } from 'react-icons/md';
import { FaSatelliteDish, FaSearch, FaUsers } from 'react-icons/fa';

/**
 * CLIENT DASHBOARD EXPERIENCE
 * 
 * Kinetic status visualization.
 * Dangerous actions FEEL dangerous through motion and color.
 * 
 * UX Philosophy:
 * - Status is animated, alive
 * - Safe actions are subtle
 * - Dangerous actions require ritual (confirm → animate → execute)
 * - Data visualization through motion
 */
export default function ClientDashboard() {
  const navigate = useNavigate();
  const [clientId, setClientId] = useState('');
  const [clientData, setClientData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [rotatedSecret, setRotatedSecret] = useState(null);

  const handleFetch = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setClientData(null);
    setRotatedSecret(null);

    try {
      const response = await api.get(`/client/${clientId}`);
      setClientData(response.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch client data');
    } finally {
      setLoading(false);
    }
  };

  const handleRotateSecret = async () => {
    if (!window.confirm('Are you sure you want to rotate the client secret? The old secret will be invalid immediately.')) {
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await api.post(`/client/${clientId}/rotate-secret`);
      setRotatedSecret(response.data.clientSecret);
      
      // Refresh client data
      const updatedClient = await api.get(`/client/${clientId}`);
      setClientData(updatedClient.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to rotate secret');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleStatus = async (activate) => {
    const action = activate ? 'activate' : 'deactivate';
    if (!window.confirm(`Are you sure you want to ${action} this application?`)) {
      return;
    }

    setLoading(true);
    setError(null);

    try {
      await api.post(`/client/${clientId}/${action}`);
      
      // Refresh client data
      const updatedClient = await api.get(`/client/${clientId}`);
      setClientData(updatedClient.data);
    } catch (err) {
      setError(err.response?.data?.message || `Failed to ${action} application`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#13005A] relative overflow-hidden pt-24 pb-20">
      
      {/* Animated background grid */}
      <div className="fixed inset-0 opacity-10">
        <div className="absolute inset-0" style={{
          backgroundImage: 'linear-gradient(#1C82AD 1px, transparent 1px), linear-gradient(90deg, #1C82AD 1px, transparent 1px)',
          backgroundSize: '50px 50px',
        }} />
      </div>

      {/* Floating orbs */}
      <div className="fixed top-20 right-20 w-64 h-64 bg-gradient-to-br from-[#1C82AD]/10 to-[#03C988]/10 rounded-full blur-3xl pointer-events-none" />
      <div className="fixed bottom-40 left-40 w-80 h-80 bg-gradient-to-br from-[#00337C]/10 to-[#1C82AD]/10 rounded-full blur-3xl pointer-events-none" />
      <div className="fixed top-1/2 left-10 w-40 h-40 bg-[#03C988]/5 rounded-full blur-2xl pointer-events-none" />
      <div className="fixed top-1/4 right-1/3 w-60 h-60 bg-[#1C82AD]/5 rounded-full blur-2xl pointer-events-none" />

      <div className="relative container mx-auto px-6 max-w-6xl">
        
        {/* Header */}
        <div className="text-center mb-16">
          <div className="inline-block px-4 py-2 bg-[#1C82AD]/20 border border-[#1C82AD]/30 rounded-full mb-6">
            <span className="text-[#03C988] font-mono text-sm">APPLICATION MANAGEMENT</span>
          </div>
          <h1 className="text-6xl font-black text-white mb-4 leading-tight">
            CLIENT
            <br />
            <span className="bg-gradient-to-r from-[#1C82AD] to-[#03C988] bg-clip-text text-transparent">
              DASHBOARD
            </span>
          </h1>
          <p className="text-xl text-[#03C988]/70 max-w-2xl mx-auto">
            Monitor status, rotate secrets, manage application lifecycle
          </p>
        </div>

        {/* Search / Lookup */}
        <div className="glass p-8 mb-12">
          <form onSubmit={handleFetch} className="space-y-4">
            <div>
              <label className="block mb-3">
                <div className="flex items-center gap-2 mb-2">
                  <HiArrowRight className="text-[#1C82AD] text-lg" />
                  <span className="text-white font-semibold">Client ID Lookup</span>
                </div>
                <div className="flex gap-4">
                  <input
                    type="text"
                    value={clientId}
                    onChange={(e) => setClientId(e.target.value)}
                    placeholder="Enter your client ID..."
                    required
                    className="flex-1 px-6 py-4 bg-[#13005A] border border-[#1C82AD]/30 rounded text-white placeholder-[#03C988]/30 focus:border-[#1C82AD] focus:outline-none focus:ring-2 focus:ring-[#1C82AD]/50 transition-all font-mono"
                  />
                  <button
                    type="submit"
                    disabled={loading}
                    className="px-10 py-4 bg-gradient-to-r from-[#1C82AD] to-[#03C988] text-white font-bold hover:scale-105 transition-transform disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? 'SEARCHING...' : <span className="flex items-center gap-2">RETRIEVE <HiArrowRight /></span>}
                  </button>
                </div>
              </label>
            </div>
          </form>
        </div>

        {/* Error Display */}
        {error && (
          <div className="glass border-2 border-red-500/50 p-6 mb-8">
            <div className="flex items-center gap-3">
              <MdClose className="text-4xl text-red-500" />
              <div>
                <div className="text-red-400 font-bold mb-1">Operation Failed</div>
                <div className="text-red-200">{error}</div>
              </div>
            </div>
          </div>
        )}

        {/* Rotated Secret Display */}
        {rotatedSecret && (
          <div className="dashboard-card glass border-2 border-green-500/50 p-8 mb-8">
            <div className="flex items-start gap-4">
              <MdCheckCircle className="text-5xl text-green-500" />
              <div className="flex-1">
                <h3 className="text-2xl font-bold text-green-400 mb-3">Secret Rotated Successfully</h3>
                <p className="text-green-200 mb-4">
                  New secret generated. Old secret is now invalid. Copy and store immediately:
                </p>
                <CopyField value={rotatedSecret} label="New Client Secret" isSecret />
              </div>
            </div>
          </div>
        )}

        {/* Client Data Display - CHAOTIC ASYMMETRIC LAYOUT */}
        {clientData && (
          <div className="relative">
            
            {/* Status Card - Floating top-right with rotation */}
            <div className="dashboard-card glass p-8 absolute right-0 top-0 w-96 transform rotate-2 hover:rotate-0 transition-transform">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-white flex items-center gap-3">
                  <FaSatelliteDish className="text-3xl text-[#03C988]" />
                  STATUS
                </h2>
                <div className="flex items-center gap-3">
                  <StatusBadge status={clientData.status} />
                  {clientData.status === 'ACTIVE' && (
                    <div className="w-3 h-3 bg-[#03C988] rounded-full" />
                  )}
                </div>
              </div>
              
              <div className="space-y-4">
                <div className="bg-[#13005A]/50 p-4 rounded border border-[#1C82AD]/20">
                  <div className="text-[#1C82AD] text-sm font-mono mb-1 flex items-center gap-1"><HiArrowRight /> CLIENT_ID</div>
                  <div className="text-white font-mono text-sm break-all">{clientData.clientId}</div>
                </div>
                <div className="bg-[#13005A]/50 p-4 rounded border border-[#1C82AD]/20">
                  <div className="text-[#1C82AD] text-sm font-mono mb-1 flex items-center gap-1"><HiArrowRight /> TYPE</div>
                  <div><TypeBadge type={clientData.applicationType} /></div>
                </div>
                <div className="bg-[#13005A]/50 p-4 rounded border border-[#1C82AD]/20">
                  <div className="text-[#1C82AD] text-sm font-mono mb-1 flex items-center gap-1"><HiArrowRight /> STATUS</div>
                  <div className="text-white font-semibold">{clientData.status}</div>
                </div>
              </div>
            </div>

            {/* Application Details - Offset left, terminal style */}
            <div className="dashboard-card terminal p-8 w-[600px] ml-8 mt-24 transform -rotate-1 hover:rotate-0 transition-transform">
              <div className="flex items-center justify-between mb-6 pb-4 border-b border-[#1C82AD]/30">
                <div className="flex items-center gap-3">
                  <div className="flex gap-2">
                    <div className="w-3 h-3 rounded-full bg-red-500" />
                    <div className="w-3 h-3 rounded-full bg-yellow-500" />
                    <div className="w-3 h-3 rounded-full bg-green-500" />
                  </div>
                  <span className="text-[#03C988] font-mono text-sm">application.config</span>
                </div>
              </div>

              <div className="space-y-6">
                <div>
                  <div className="text-[#1C82AD] font-mono text-sm mb-2 flex items-center gap-1"><HiArrowRight /> NAME</div>
                  <div className="text-white text-xl font-semibold">{clientData.clientName}</div>
                </div>

                {clientData.description && (
                  <div className="border-t border-[#1C82AD]/20 pt-4">
                    <div className="text-[#1C82AD] font-mono text-sm mb-2 flex items-center gap-1"><HiArrowRight /> DESCRIPTION</div>
                    <div className="text-[#03C988]/80">{clientData.description}</div>
                  </div>
                )}

                {clientData.redirectUrl && (
                  <div className="border-t border-[#1C82AD]/20 pt-4">
                    <div className="text-[#1C82AD] font-mono text-sm mb-2 flex items-center gap-1"><HiArrowRight /> REDIRECT_URL</div>
                    <SimpleCopyField value={clientData.redirectUrl} />
                  </div>
                )}

                <div className="border-t border-[#1C82AD]/20 pt-4">
                  <div className="text-[#1C82AD] font-mono text-sm mb-2 flex items-center gap-1"><HiArrowRight /> CREATED_AT</div>
                  <div className="text-[#03C988]/80 font-mono text-sm">
                    {new Date(clientData.createdAt).toLocaleString()}
                  </div>
                </div>
              </div>
            </div>

            {/* User Management Card - Right side below status */}
            <div className="dashboard-card glass p-8 absolute right-0 top-[520px] w-96 transform -rotate-1 hover:rotate-0 transition-transform">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-white flex items-center gap-3">
                  <FaUsers className="text-3xl text-[#03C988]" />
                  USERS
                </h2>
              </div>
              
              <div className="space-y-4">
                <p className="text-[#03C988]/70 text-sm mb-4">
                  View and manage users who have access to this application
                </p>
                
                <button
                  onClick={() => navigate(`/application/${clientData.clientId}/users`)}
                  className="w-full px-6 py-4 bg-gradient-to-r from-[#1C82AD] to-[#03C988] text-white font-bold hover:scale-105 transition-transform flex items-center justify-center gap-2"
                >
                  <FaUsers />
                  VIEW USERS
                  <HiArrowRight />
                </button>
              </div>
            </div>

            {/* Spacer for absolute positioning */}
            <div className="h-[880px]" />

            {/* Dangerous Actions Zone - Bottom center, slightly rotated */}
            <div className="dashboard-card glass border-2 border-red-500/30 p-8 w-[700px] mx-auto transform rotate-1 hover:rotate-0 transition-transform">
              <div className="flex items-start gap-4 mb-6">
                <MdWarning className="text-4xl text-yellow-500" />
                <div>
                  <h3 className="text-2xl font-bold text-red-400 mb-2">DANGER ZONE</h3>
                  <p className="text-red-200/70">
                    Actions below are irreversible and may impact connected applications
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                
                {/* Rotate Secret */}
                <div className="bg-red-500/5 border border-red-500/30 rounded p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-white font-bold mb-1">Rotate Client Secret</h4>
                      <p className="text-[#03C988]/60 text-sm">
                        Generate new secret. Old secret becomes invalid immediately.
                      </p>
                    </div>
                    <button
                      onClick={handleRotateSecret}
                      disabled={loading}
                      className="px-6 py-3 bg-red-500/20 border border-red-500/50 text-red-300 font-semibold hover:bg-red-500/30 transition-colors disabled:opacity-50"
                    >
                      ROTATE SECRET
                    </button>
                  </div>
                </div>

                {/* Toggle Status */}
                <div className="bg-yellow-500/5 border border-yellow-500/30 rounded p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-white font-bold mb-1">
                        {clientData.status === 'ACTIVE' ? 'Deactivate' : 'Activate'} Application
                      </h4>
                      <p className="text-[#03C988]/60 text-sm">
                        {clientData.status === 'ACTIVE' 
                          ? 'Suspend authentication for this client'
                          : 'Resume authentication for this client'
                        }
                      </p>
                    </div>
                    <button
                      onClick={() => handleToggleStatus(clientData.status !== 'ACTIVE')}
                      disabled={loading}
                      className="px-6 py-3 bg-yellow-500/20 border border-yellow-500/50 text-yellow-300 font-semibold hover:bg-yellow-500/30 transition-colors disabled:opacity-50"
                    >
                      {clientData.status === 'ACTIVE' ? 'DEACTIVATE' : 'ACTIVATE'}
                    </button>
                  </div>
                </div>

              </div>
            </div>

          </div>
        )}

        {/* Empty State */}
        {!clientData && !error && !loading && (
          <div className="text-center py-20">
            <FaSearch className="text-7xl mb-6 text-[#1C82AD] mx-auto" />
            <h3 className="text-2xl font-bold text-white mb-3">No Application Loaded</h3>
            <p className="text-[#03C988]/70">
              Enter a Client ID above to view application details
            </p>
          </div>
        )}

      </div>
    </div>
  );
}