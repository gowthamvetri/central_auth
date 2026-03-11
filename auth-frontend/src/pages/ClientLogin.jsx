import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useClientAuth } from '../context/ClientAuthContext';
import { FaLock, FaKey, FaRocket } from 'react-icons/fa';
import { MdWarning } from 'react-icons/md';
import { HiArrowRight } from 'react-icons/hi';
import api from '../services/api';

/**
 * CLIENT APPLICATION LOGIN
 * 
 * Secure authentication portal for application owners.
 * Validates client credentials (clientId + clientSecret).
 * Matches the aesthetic of the landing page.
 * 
 * UX Philosophy:
 * - Same visual language as landing page
 * - Spatial depth with floating elements
 * - Clear visual feedback for validation states
 * - Smooth animations for state transitions
 */
export default function ClientLogin() {
  const navigate = useNavigate();
  const { login, isAuthenticated } = useClientAuth();
  
  const [formData, setFormData] = useState({
    clientId: '',
    clientSecret: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated()) {
      navigate('/client-dashboard');
    }
  }, [isAuthenticated, navigate]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      // Validate credentials by fetching client data
      const response = await api.get(`/client/${formData.clientId}`, {
        headers: {
          'X-Client-ID': formData.clientId,
          'X-Client-Secret': formData.clientSecret
        }
      });

      // Store authentication credentials
      login(formData.clientId, formData.clientSecret, response.data);

      // Success animation
      gsap.to('.login-card', {
        scale: 1.05,
        duration: 0.2,
        yoyo: true,
        repeat: 1,
        onComplete: () => {
          navigate('/client-dashboard');
        }
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid client credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#13005A]">
      {/* Ambient background grid - matches landing page */}
      <div className="fixed inset-0 opacity-10">
        <div className="absolute inset-0" style={{
          backgroundImage: 'linear-gradient(#1C82AD 1px, transparent 1px), linear-gradient(90deg, #1C82AD 1px, transparent 1px)',
          backgroundSize: '50px 50px',
        }} />
      </div>

      {/* Floating orbs */}
      <div className="fixed top-1/4 right-1/4 w-96 h-96 bg-gradient-to-br from-[#1C82AD]/20 to-[#03C988]/20 rounded-full blur-3xl pointer-events-none" />
      <div className="fixed bottom-1/4 left-1/4 w-80 h-80 bg-gradient-to-br from-[#00337C]/20 to-[#1C82AD]/20 rounded-full blur-3xl pointer-events-none" />

      {/* Main Content */}
      <div className="relative min-h-screen flex items-center justify-center px-6 py-20">
        <div className="max-w-7xl mx-auto w-full grid lg:grid-cols-2 gap-12 items-center">
          
          {/* Left Side - Hero Content */}
          <div className="login-hero text-white">
            <div className="mb-6">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-[#1C82AD]/20 backdrop-blur-sm border border-[#1C82AD]/30 rounded-full mb-6">
                <div className="w-2 h-2 bg-[#03C988] rounded-full" />
                <span className="text-[#03C988] text-xs font-mono uppercase tracking-wider">Secure Access</span>
              </div>
            </div>
            
            <h1 className="text-6xl md:text-7xl font-black leading-none mb-6">
              CLIENT
              <br />
              <span className="bg-gradient-to-r from-[#1C82AD] via-[#03C988] to-[#1C82AD] bg-clip-text text-transparent">
                PORTAL
              </span>
            </h1>
            
            <p className="text-xl text-white/70 leading-relaxed mb-8 max-w-lg">
              Sign in to your application dashboard.
              <br />
              <span className="text-white/50">Manage users, monitor activity, and control your authentication system.</span>
            </p>

            {/* Features List */}
            <div className="space-y-4">
              <div className="flex items-start gap-3 group">
                <div className="w-10 h-10 rounded-lg bg-[#1C82AD]/20 flex items-center justify-center flex-shrink-0 group-hover:bg-[#1C82AD]/30 transition-colors">
                  <FaLock className="text-[#03C988]" />
                </div>
                <div>
                  <h3 className="font-bold text-white mb-1">Secure Authentication</h3>
                  <p className="text-sm text-white/60">BCrypt-protected client credentials</p>
                </div>
              </div>
              
              <div className="flex items-start gap-3 group">
                <div className="w-10 h-10 rounded-lg bg-[#1C82AD]/20 flex items-center justify-center flex-shrink-0 group-hover:bg-[#1C82AD]/30 transition-colors">
                  <FaRocket className="text-[#03C988]" />
                </div>
                <div>
                  <h3 className="font-bold text-white mb-1">Real-Time Dashboard</h3>
                  <p className="text-sm text-white/60">Monitor users and application metrics</p>
                </div>
              </div>
              
              <div className="flex items-start gap-3 group">
                <div className="w-10 h-10 rounded-lg bg-[#1C82AD]/20 flex items-center justify-center flex-shrink-0 group-hover:bg-[#1C82AD]/30 transition-colors">
                  <FaKey className="text-[#03C988]" />
                </div>
                <div>
                  <h3 className="font-bold text-white mb-1">Credential Management</h3>
                  <p className="text-sm text-white/60">Rotate secrets with one click</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Side - Login Form */}
          <div className="login-card relative">
            {/* Accent line - matches landing page cards */}
            <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-[#1C82AD] via-[#03C988] to-[#1C82AD] rounded-l" />
            
            <div className="bg-[#0a1628]/80 backdrop-blur-xl border border-[#1C82AD]/30 rounded-xl p-8 relative overflow-hidden">
              {/* Technical grid overlay */}
              <div className="absolute inset-0 opacity-5" style={{
                backgroundImage: 'linear-gradient(#1C82AD 1px, transparent 1px), linear-gradient(90deg, #1C82AD 1px, transparent 1px)',
                backgroundSize: '20px 20px'
              }} />

              <div className="relative z-10">
                {/* Header */}
                <div className="mb-8">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-[#1C82AD] to-[#03C988] flex items-center justify-center">
                      <FaLock size={20} className="text-white" />
                    </div>
                    <div>
                      <div className="text-[#03C988] text-xs font-mono uppercase tracking-wider mb-1">Secure Access</div>
                      <h2 className="text-white text-2xl font-bold">Sign In</h2>
                    </div>
                  </div>
                  <p className="text-white/60 text-sm">
                    Enter your application credentials to access the dashboard
                  </p>
                </div>

                {/* Error Message */}
                {error && (
                  <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4 mb-6 flex items-center gap-3">
                    <MdWarning size={20} className="text-red-400 flex-shrink-0" />
                    <span className="text-red-400 text-sm font-medium">{error}</span>
                  </div>
                )}

                {/* Login Form */}
                <form onSubmit={handleSubmit} className="space-y-6">
                  {/* Client ID Field */}
                  <div className="input-field">
                    <label className="block text-[#03C988] text-xs font-mono uppercase tracking-wider mb-2">
                      <FaKey size={12} className="inline mr-2" />
                      Client ID
                    </label>
                    <input
                      type="text"
                      name="clientId"
                      value={formData.clientId}
                      onChange={handleChange}
                      placeholder="your-app-client-id"
                      required
                      className="w-full px-4 py-3 bg-[#13005A]/50 border border-[#1C82AD]/30 rounded-lg text-white font-mono text-sm placeholder-white/30 focus:border-[#03C988] focus:outline-none transition-colors"
                    />
                  </div>

                  {/* Client Secret Field */}
                  <div className="input-field">
                    <label className="block text-[#03C988] text-xs font-mono uppercase tracking-wider mb-2">
                      <FaLock size={12} className="inline mr-2" />
                      Client Secret
                    </label>
                    <input
                      type="password"
                      name="clientSecret"
                      value={formData.clientSecret}
                      onChange={handleChange}
                      placeholder="••••••••••••••••"
                      required
                      className="w-full px-4 py-3 bg-[#13005A]/50 border border-[#1C82AD]/30 rounded-lg text-white font-mono text-sm placeholder-white/30 focus:border-[#03C988] focus:outline-none transition-colors"
                    />
                  </div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full group relative px-8 py-4 bg-gradient-to-r from-[#1C82AD] to-[#03C988] text-white font-bold text-lg rounded-lg overflow-hidden transition-all hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                  >
                    <span className="relative z-10 flex items-center justify-center gap-3">
                      {loading ? (
                        <>
                          <div className="w-5 h-5 border-3 border-white/30 border-t-white rounded-full" />
                          Authenticating...
                        </>
                      ) : (
                        <>
                          <HiArrowRight className="text-2xl group-hover:translate-x-1 transition-transform" />
                          SIGN IN TO DASHBOARD
                        </>
                      )}
                    </span>
                    {!loading && (
                      <div className="absolute inset-0 bg-white/20 transform -skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
                    )}
                  </button>
                </form>

                {/* Footer Links */}
                <div className="mt-8 pt-6 border-t border-[#1C82AD]/20">
                  <p className="text-white/50 text-sm text-center mb-3">
                    Don't have an application yet?
                  </p>
                  <button
                    onClick={() => navigate('/register-client')}
                    className="w-full px-6 py-3 border border-[#1C82AD]/50 text-[#03C988] font-semibold rounded-lg hover:bg-[#1C82AD]/10 transition-colors text-sm"
                  >
                    Register New Application →
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>


    </div>
  );
}
