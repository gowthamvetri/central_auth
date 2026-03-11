import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import { createEntranceTimeline, createFloatingAnimation, createMagneticEffect } from '../motion/orchestrator';
import api from '../services/api';
import CopyField from '../components/CopyField';
import { TypeBadge } from '../components/StatusBadge';
import { FaCheckCircle, FaExclamationTriangle } from 'react-icons/fa';
import { HiArrowRight } from 'react-icons/hi';
import { MdClose } from 'react-icons/md';

/**
 * CLIENT REGISTRATION EXPERIENCE
 * 
 * Registration is a RITUAL, not a form.
 * Credential reveal is CEREMONIAL.
 * 
 * UX Philosophy:
 * - Forms are spatial, not linear
 * - Each field has weight and presence
 * - Secret reveal is a sacred moment
 * - Security warnings feel genuinely dangerous
 */
export default function ClientRegister() {
  const navigate = useNavigate();
  const containerRef = useRef();
  const formCardsRef = useRef([]);
  const [formData, setFormData] = useState({
    clientName: '',
    applicationType: 'WEB',
    description: '',
    redirectUrl: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [registeredClient, setRegisteredClient] = useState(null);

  // Page entrance orchestration
  useEffect(() => {
    if (!registeredClient) {
      const ctx = gsap.context(() => {
        // Stagger form cards entrance
        gsap.fromTo(
          '.form-card',
          { opacity: 0, y: 60, rotationX: -20 },
          { 
            opacity: 1, 
            y: 0, 
            rotationX: 0,
            stagger: 0.15,
            duration: 0.8,
            ease: 'power3.out',
            delay: 0.3
          }
        );
      }, containerRef);

      return () => ctx.revert();
    }
  }, [registeredClient]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const response = await api.post('/client/register', formData);
      setRegisteredClient(response.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // CEREMONIAL CREDENTIAL REVEAL
  if (registeredClient) {
    return (
      <div className="min-h-screen bg-[#13005A] relative overflow-hidden">
        
        {/* Ambient background */}
        <div className="fixed inset-0 opacity-10">
          <div className="absolute inset-0" style={{
            backgroundImage: 'linear-gradient(#1C82AD 1px, transparent 1px), linear-gradient(90deg, #1C82AD 1px, transparent 1px)',
            backgroundSize: '50px 50px',
          }} />
        </div>

        <div className="relative container mx-auto px-6 py-20 max-w-5xl">
          
          {/* Success orchestration */}
          <div className="space-y-12">
            
            {/* Epic success indicator */}
            <div className="text-center">
              <div className="inline-block relative mb-8">
                <div className="absolute inset-0 bg-[#03C988]/30 blur-3xl animate-pulse" />
                <div className="relative w-32 h-32 bg-gradient-to-br from-[#1C82AD] to-[#03C988] rounded-full flex items-center justify-center">
                  <FaCheckCircle className="w-16 h-16 text-white" />
                </div>
              </div>
              
              <h1 className="text-6xl font-black text-white mb-4 tracking-tight">
                APPLICATION
                <br />
                <span className="bg-gradient-to-r from-[#1C82AD] to-[#03C988] bg-clip-text text-transparent">
                  INITIALIZED
                </span>
              </h1>
              
              <p className="text-xl text-[#03C988]/70 max-w-2xl mx-auto">
                Credentials generated. System ready.
                <br />
                <span className="text-red-400 font-semibold flex items-center justify-center gap-1 mt-2">
                  <FaExclamationTriangle /> Store secret immediately — shown once only
                </span>
              </p>
            </div>

            {/* CRITICAL WARNING - Dangerous aesthetic */}
            <div className="glass border-2 border-red-500/50 p-8 relative overflow-hidden">
              <div className="absolute inset-0 bg-red-500/5" />
              <div className="relative flex items-start gap-6">
                <FaExclamationTriangle className="text-6xl text-yellow-500 animate-pulse" />
                <div>
                  <h3 className="text-2xl font-bold text-red-400 mb-3 flex items-center gap-2">
                    SECURITY PROTOCOL
                    <span className="px-2 py-1 bg-red-500/20 text-red-300 text-xs font-mono rounded">CRITICAL</span>
                  </h3>
                  <div className="text-red-200 space-y-2 leading-relaxed">
                    <p className="flex items-start gap-2">
                      <HiArrowRight className="mt-1 flex-shrink-0" /> The <code className="px-2 py-1 bg-red-900/50 rounded font-mono text-sm">CLIENT_SECRET</code> below is revealed <strong>exactly once</strong>
                    </p>
                    <p className="flex items-start gap-2">
                      <HiArrowRight className="mt-1 flex-shrink-0" /> Store in environment variables or vault <strong>before leaving this page</strong>
                    </p>
                    <p className="flex items-start gap-2">
                      <HiArrowRight className="mt-1 flex-shrink-0" /> If lost, secret rotation required from dashboard
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Credentials - Terminal aesthetic */}
            <div className="terminal p-8">
              
              {/* Terminal header */}
              <div className="flex items-center justify-between mb-6 pb-4 border-b border-[#1C82AD]/30">
                <div className="flex items-center gap-3">
                  <div className="flex gap-2">
                    <div className="w-3 h-3 rounded-full bg-red-500" />
                    <div className="w-3 h-3 rounded-full bg-yellow-500" />
                    <div className="w-3 h-3 rounded-full bg-green-500" />
                  </div>
                  <span className="text-[#03C988] font-mono text-sm">credentials.env</span>
                </div>
                <span className="text-[#1C82AD] text-xs font-mono">COPY ALL FIELDS</span>
              </div>

              {/* Credential fields */}
              <div className="space-y-6">
                
                <div>
                  <div className="text-[#1C82AD] font-mono text-sm mb-2 flex items-center gap-1"><HiArrowRight /> CLIENT_ID</div>
                  <CopyField value={registeredClient.clientId} label="Client ID" />
                </div>

                <div className="border-t border-[#1C82AD]/20 pt-6">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="text-red-400 font-mono text-sm flex items-center gap-1"><HiArrowRight /> CLIENT_SECRET</div>
                    <span className="px-2 py-1 bg-red-500/20 text-red-300 text-xs font-mono rounded animate-pulse">
                      SHOWN ONCE
                    </span>
                  </div>
                  <CopyField value={registeredClient.clientSecret} label="Client Secret" isSecret />
                </div>

                <div className="border-t border-[#1C82AD]/20 pt-6">
                  <div className="text-[#1C82AD] font-mono text-sm mb-2 flex items-center gap-1"><HiArrowRight /> APPLICATION_NAME</div>
                  <div className="bg-[#13005A]/50 px-4 py-3 rounded border border-[#1C82AD]/20 text-white font-mono">
                    {registeredClient.clientName}
                  </div>
                </div>

                <div className="border-t border-[#1C82AD]/20 pt-6">
                  <div className="text-[#1C82AD] font-mono text-sm mb-2 flex items-center gap-1"><HiArrowRight /> TYPE</div>
                  <TypeBadge type={registeredClient.applicationType} />
                </div>

              </div>
            </div>

            {/* Next steps */}
            <div className="glass p-8">
              <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                <HiArrowRight className="text-2xl" />
                NEXT STEPS
              </h3>
              <div className="space-y-3 text-[#03C988]/80">
                <p>1. Copy and securely store your credentials above</p>
                <p>2. Review the <a href="/integration-guide" className="text-[#1C82AD] hover:text-[#03C988] underline">API integration guide</a></p>
                <p>3. Implement authentication endpoints in your application</p>
                <p>4. Test tokens in the <a href="/token-playground" className="text-[#1C82AD] hover:text-[#03C988] underline">JWT Playground</a></p>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-4">
              <button
                onClick={() => navigate('/integration-guide')}
                className="px-8 py-4 bg-gradient-to-r from-[#1C82AD] to-[#03C988] text-white font-bold hover:scale-105 transition-transform flex items-center gap-2"
              >
                VIEW API DOCS <HiArrowRight />
              </button>
              <button
                onClick={() => navigate('/dashboard')}
                className="px-8 py-4 bg-[#00337C] border border-[#1C82AD]/50 text-white font-semibold hover:bg-[#1C82AD]/20 transition-colors"
              >
                GO TO DASHBOARD
              </button>
            </div>

          </div>
        </div>
      </div>
    );
  }

  // REGISTRATION FORM - Spatial layout
  return (
    <div ref={containerRef} className="min-h-screen bg-[#13005A] relative overflow-hidden pt-24 pb-20">
      
      {/* Background grid */}
      <div className="fixed inset-0 opacity-10">
        <div className="absolute inset-0" style={{
          backgroundImage: 'linear-gradient(#1C82AD 1px, transparent 1px), linear-gradient(90deg, #1C82AD 1px, transparent 1px)',
          backgroundSize: '50px 50px',
        }} />
      </div>

      <div className="relative container mx-auto px-6 max-w-5xl">
        
        {/* Header */}
        <div className="text-center mb-16">
          <div className="inline-block px-4 py-2 bg-[#1C82AD]/20 border border-[#1C82AD]/30 rounded-full mb-6">
            <span className="text-[#03C988] font-mono text-sm">APPLICATION REGISTRATION</span>
          </div>
          <h1 className="text-6xl font-black text-white mb-4 leading-tight">
            INITIALIZE
            <br />
            <span className="bg-gradient-to-r from-[#1C82AD] to-[#03C988] bg-clip-text text-transparent">
              NEW CLIENT
            </span>
          </h1>
          <p className="text-xl text-[#03C988]/70 max-w-2xl mx-auto">
            Register your application to receive authentication credentials.
            <br />
            Client ID and Secret will be generated instantly.
          </p>
        </div>

        {/* Error display */}
        {error && (
          <div className="glass border-2 border-red-500/50 p-6 mb-8">
            <div className="flex items-center gap-3">
              <MdClose className="text-3xl text-red-500" />
              <div>
                <div className="text-red-400 font-bold mb-1">Registration Failed</div>
                <div className="text-red-200">{error}</div>
              </div>
            </div>
          </div>
        )}

        {/* Form - Spatial cards */}
        <form onSubmit={handleSubmit} className="space-y-6">
          
          {/* Application Name */}
          <div className="form-card glass p-8">
            <label className="block mb-4">
              <div className="flex items-center gap-2 mb-3">
                <HiArrowRight className="text-[#1C82AD]" />
                <span className="text-white font-semibold text-lg">Application Name</span>
                <span className="text-red-400">*</span>
              </div>
              <input
                type="text"
                name="clientName"
                value={formData.clientName}
                onChange={handleChange}
                required
                placeholder="My Awesome App"
                className="w-full px-6 py-4 bg-[#13005A] border border-[#1C82AD]/30 rounded text-white placeholder-[#03C988]/30 focus:border-[#1C82AD] focus:outline-none focus:ring-2 focus:ring-[#1C82AD]/50 transition-all font-mono"
              />
            </label>
            <p className="text-[#03C988]/60 text-sm mt-2">
              Display name for your application in the system
            </p>
          </div>

          {/* Application Type */}
          <div className="form-card glass p-8">
            <label className="block mb-4">
              <div className="flex items-center gap-2 mb-3">
                <HiArrowRight className="text-[#1C82AD]" />
                <span className="text-white font-semibold text-lg">Application Type</span>
                <span className="text-red-400">*</span>
              </div>
              <select
                name="applicationType"
                value={formData.applicationType}
                onChange={handleChange}
                required
                className="w-full px-6 py-4 bg-[#13005A] border border-[#1C82AD]/30 rounded text-white focus:border-[#1C82AD] focus:outline-none focus:ring-2 focus:ring-[#1C82AD]/50 transition-all font-mono"
              >
                <option value="WEB">WEB - Browser-based application</option>
                <option value="MOBILE">MOBILE - iOS/Android app</option>
                <option value="DESKTOP">DESKTOP - Native desktop app</option>
                <option value="SERVICE">SERVICE - Backend service/API</option>
              </select>
            </label>
            <p className="text-[#03C988]/60 text-sm mt-2">
              Platform type for security and compliance categorization
            </p>
          </div>

          {/* Description */}
          <div className="form-card glass p-8">
            <label className="block mb-4">
              <div className="flex items-center gap-2 mb-3">
                <HiArrowRight className="text-[#1C82AD]" />
                <span className="text-white font-semibold text-lg">Description</span>
              </div>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows={4}
                placeholder="Brief description of your application..."
                className="w-full px-6 py-4 bg-[#13005A] border border-[#1C82AD]/30 rounded text-white placeholder-[#03C988]/30 focus:border-[#1C82AD] focus:outline-none focus:ring-2 focus:ring-[#1C82AD]/50 transition-all resize-none"
              />
            </label>
            <p className="text-[#03C988]/60 text-sm mt-2">
              Optional: Help identify this application in your dashboard
            </p>
          </div>

          {/* Redirect URL */}
          <div className="form-card glass p-8">
            <label className="block mb-4">
              <div className="flex items-center gap-2 mb-3">
                <HiArrowRight className="text-[#1C82AD]" />
                <span className="text-white font-semibold text-lg">Redirect URL</span>
              </div>
              <input
                type="url"
                name="redirectUrl"
                value={formData.redirectUrl}
                onChange={handleChange}
                placeholder="https://yourapp.com/auth/callback"
                className="w-full px-6 py-4 bg-[#13005A] border border-[#1C82AD]/30 rounded text-white placeholder-[#03C988]/30 focus:border-[#1C82AD] focus:outline-none focus:ring-2 focus:ring-[#1C82AD]/50 transition-all font-mono"
              />
            </label>
            <p className="text-[#03C988]/60 text-sm mt-2">
              Optional: OAuth callback URL for redirect flows
            </p>
          </div>

          {/* Submit */}
          <div className="form-card flex justify-center pt-8">
            <button
              type="submit"
              disabled={loading}
              className="px-16 py-6 bg-gradient-to-r from-[#1C82AD] to-[#03C988] text-white text-xl font-bold hover:scale-105 transition-transform disabled:opacity-50 disabled:cursor-not-allowed shadow-2xl shadow-[#1C82AD]/30 flex items-center gap-2"
            >
              {loading ? 'INITIALIZING...' : <><span>REGISTER APPLICATION</span> <HiArrowRight /></>}
            </button>
          </div>

        </form>

      </div>
    </div>
  );
}