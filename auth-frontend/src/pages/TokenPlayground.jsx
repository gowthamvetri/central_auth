import { useState, useEffect, useRef } from 'react';
import gsap from 'gsap';
import api from '../services/api';
import { HiArrowRight } from 'react-icons/hi';
import { MdClose, MdCheckCircle } from 'react-icons/md';
import { FaExclamationTriangle, FaLightbulb, FaCheck } from 'react-icons/fa';

/**
 * TOKEN PLAYGROUND EXPERIENCE
 * 
 * JWT decoding as a visual, kinetic experience.
 * Claims animate into existence.
 * Valid/invalid states are visceral.
 * 
 * UX Philosophy:
 * - Tokens are dissected spatially
 * - Validation is ceremonial
 * - Errors are dramatic
 * - Security education through visualization
 */
export default function TokenPlayground() {
  const containerRef = useRef();
  const [jwtToken, setJwtToken] = useState('');
  const [decodedToken, setDecodedToken] = useState(null);
  const [introspectionResult, setIntrospectionResult] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  // Animate claims when decoded
  useEffect(() => {
    if (decodedToken) {
      const ctx = gsap.context(() => {
        gsap.fromTo(
          '.claim-item',
          { opacity: 0, x: -30, scale: 0.9 },
          {
            opacity: 1,
            x: 0,
            scale: 1,
            stagger: 0.08,
            duration: 0.5,
            ease: 'back.out(1.4)'
          }
        );
      }, containerRef);

      return () => ctx.revert();
    }
  }, [decodedToken]);

  const decodeJWT = (token) => {
    try {
      const parts = token.split('.');
      if (parts.length !== 3) {
        throw new Error('Invalid JWT format - must have 3 parts (header.payload.signature)');
      }

      const header = JSON.parse(atob(parts[0]));
      const payload = JSON.parse(atob(parts[1]));

      return { header, payload, signature: parts[2] };
    } catch (err) {
      throw new Error('Failed to decode JWT: ' + err.message);
    }
  };

  const handleDecode = () => {
    setError(null);
    setDecodedToken(null);
    setIntrospectionResult(null);

    if (!jwtToken.trim()) {
      setError('Please enter a JWT token');
      return;
    }

    try {
      const decoded = decodeJWT(jwtToken);
      setDecodedToken(decoded);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleIntrospect = async () => {
    if (!jwtToken.trim()) {
      setError('Please enter a JWT token');
      return;
    }

    setLoading(true);
    setError(null);
    setIntrospectionResult(null);

    try {
      // Try to extract clientId from decoded token
      let clientId = 'unknown';
      try {
        const decoded = decodeJWT(jwtToken);
        clientId = decoded.payload.clientId || 'unknown';
      } catch (e) {
        // Ignore decode errors, we'll still try introspection
      }

      const response = await api.post('/auth/introspect', {
        token: jwtToken,
        clientId: clientId
      });

      setIntrospectionResult(response.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Introspection failed - token may be invalid or expired');
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setJwtToken('');
    setDecodedToken(null);
    setIntrospectionResult(null);
    setError(null);
  };

  const formatTimestamp = (timestamp) => {
    if (!timestamp) return 'N/A';
    const date = new Date(timestamp * 1000);
    return date.toLocaleString();
  };

  const isTokenExpired = (exp) => {
    if (!exp) return null;
    return exp * 1000 < Date.now();
  };

  const getTimeRemaining = (exp) => {
    if (!exp) return 'N/A';
    const remaining = exp * 1000 - Date.now();
    if (remaining <= 0) return 'Expired';
    
    const seconds = Math.floor(remaining / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (days > 0) return `${days}d ${hours % 24}h`;
    if (hours > 0) return `${hours}h ${minutes % 60}m`;
    if (minutes > 0) return `${minutes}m ${seconds % 60}s`;
    return `${seconds}s`;
  };

  return (
    <div ref={containerRef} className="min-h-screen bg-[#13005A] relative overflow-hidden pt-24 pb-20">
      
      {/* Background grid */}
      <div className="fixed inset-0 opacity-10">
        <div className="absolute inset-0" style={{
          backgroundImage: 'linear-gradient(#1C82AD 1px, transparent 1px), linear-gradient(90deg, #1C82AD 1px, transparent 1px)',
          backgroundSize: '50px 50px',
        }} />
      </div>

      <div className="relative container mx-auto px-6 max-w-7xl">
        
        {/* Header */}
        <div className="text-center mb-16">
          <div className="inline-block px-4 py-2 bg-[#1C82AD]/20 border border-[#1C82AD]/30 rounded-full mb-6">
            <span className="text-[#03C988] font-mono text-sm">JWT LABORATORY</span>
          </div>
          <h1 className="text-7xl font-black text-white mb-6 leading-none">
            TOKEN
            <br />
            <span className="bg-gradient-to-r from-[#1C82AD] to-[#03C988] bg-clip-text text-transparent">
              DISSECTION
            </span>
          </h1>
          <p className="text-xl text-[#03C988]/70 max-w-3xl mx-auto leading-relaxed">
            Decode, inspect, and validate JWT tokens.
            <br />
            <span className="text-yellow-400 flex items-center justify-center gap-2 mt-2">
              <FaExclamationTriangle /> Client-side decode ≠ cryptographic validation
            </span>
          </p>
        </div>

        {/* Input Zone - Terminal style */}
        <div className="terminal p-8 mb-8">
          <div className="flex items-center justify-between mb-6 pb-4 border-b border-[#1C82AD]/30">
            <div className="flex items-center gap-3">
              <div className="flex gap-2">
                <div className="w-3 h-3 rounded-full bg-red-500" />
                <div className="w-3 h-3 rounded-full bg-yellow-500" />
                <div className="w-3 h-3 rounded-full bg-green-500" />
              </div>
              <span className="text-[#03C988] font-mono text-sm">jwt-input.txt</span>
            </div>
          </div>

          <div className="space-y-6">
            <div>
              <label className="block mb-3">
                <div className="text-[#1C82AD] font-mono text-sm mb-2 flex items-center gap-1"><HiArrowRight /> PASTE JWT TOKEN</div>
                <textarea
                  value={jwtToken}
                  onChange={(e) => setJwtToken(e.target.value)}
                  rows={6}
                  placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c"
                  className="w-full px-6 py-4 bg-[#13005A] border border-[#1C82AD]/30 text-white placeholder-[#03C988]/20 focus:border-[#1C82AD] focus:outline-none focus:ring-2 focus:ring-[#1C82AD]/50 transition-all font-mono text-sm resize-none"
                />
              </label>
            </div>

            <div className="flex gap-4">
              <button
                onClick={handleDecode}
                className="px-8 py-4 bg-gradient-to-r from-[#1C82AD] to-[#03C988] text-white font-bold hover:scale-105 transition-transform flex items-center gap-2"
              >
                DECODE (CLIENT-SIDE) <HiArrowRight />
              </button>
              <button
                onClick={handleIntrospect}
                disabled={loading}
                className="px-8 py-4 bg-[#00337C] border border-[#1C82AD]/50 text-white font-semibold hover:bg-[#1C82AD]/20 transition-colors disabled:opacity-50 flex items-center gap-2"
              >
                {loading ? 'VALIDATING...' : <><span>VALIDATE (SERVER)</span> <FaCheck /></>}
              </button>
              <button
                onClick={handleClear}
                className="px-8 py-4 bg-red-500/20 border border-red-500/50 text-red-300 font-semibold hover:bg-red-500/30 transition-colors"
              >
                CLEAR
              </button>
            </div>
          </div>
        </div>

        {/* Error Display */}
        {error && (
          <div className="glass border-2 border-red-500/50 p-8 mb-8">
            <div className="flex items-start gap-4">
              <MdClose className="text-4xl text-red-500" />
              <div>
                <h3 className="text-2xl font-bold text-red-400 mb-2">DECODE FAILED</h3>
                <p className="text-red-200">{error}</p>
              </div>
            </div>
          </div>
        )}

        {/* Decoded Token - Spatial Breakdown */}
        {decodedToken && (
          <div className="space-y-6 mb-8">
            
            {/* Warning Banner */}
            <div className="glass border-l-4 border-yellow-500 p-6">
              <div className="flex items-center gap-3">
                <FaExclamationTriangle className="text-3xl text-yellow-500" />
                <div>
                  <div className="text-yellow-400 font-bold mb-1">CLIENT-SIDE DECODE ONLY</div>
                  <div className="text-yellow-200/70 text-sm">
                    This decodes the token structure but does NOT verify the signature.
                    Use server-side validation for production security.
                  </div>
                </div>
              </div>
            </div>

            {/* Token Parts - Three Columns */}
            <div className="grid lg:grid-cols-3 gap-6">
              
              {/* Header */}
              <div className="terminal p-6">
                <div className="text-[#1C82AD] font-mono text-sm mb-4 flex items-center gap-2">
                  <HiArrowRight />
                  HEADER
                </div>
                <div className="space-y-2">
                  {Object.entries(decodedToken.header).map(([key, value]) => (
                    <div key={key} className="claim-item">
                      <div className="text-[#03C988]/60 text-xs font-mono mb-1">{key}</div>
                      <div className="text-white font-mono text-sm">{value}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Payload */}
              <div className="terminal p-6 lg:col-span-2">
                <div className="text-[#1C82AD] font-mono text-sm mb-4 flex items-center gap-2">
                  <HiArrowRight />
                  PAYLOAD (CLAIMS)
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  {Object.entries(decodedToken.payload).map(([key, value]) => (
                    <div key={key} className="claim-item bg-[#13005A]/50 p-3 rounded border border-[#1C82AD]/20">
                      <div className="text-[#03C988]/60 text-xs font-mono mb-1">{key}</div>
                      <div className="text-white font-mono text-sm break-all">
                        {typeof value === 'object' ? JSON.stringify(value) : String(value)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>

            {/* Signature */}
            <div className="terminal p-6">
              <div className="text-[#1C82AD] font-mono text-sm mb-4 flex items-center gap-2">
                <HiArrowRight />
                SIGNATURE (VERIFICATION REQUIRED)
              </div>
              <div className="bg-[#13005A]/50 p-4 rounded border border-[#1C82AD]/20">
                <code className="text-[#03C988] font-mono text-xs break-all">
                  {decodedToken.signature}
                </code>
              </div>
              <p className="text-yellow-400/70 text-sm mt-3 flex items-center gap-2">
                <FaExclamationTriangle /> Signature must be verified server-side with secret key
              </p>
            </div>

          </div>
        )}

        {/* Server Validation Result */}
        {introspectionResult && (
          <div className={`glass border-2 p-8 ${
            introspectionResult.active 
              ? 'border-green-500/50' 
              : 'border-red-500/50'
          }`}>
            <div className="flex items-start gap-4 mb-6">
              <div className="text-5xl">
                {introspectionResult.active ? <MdCheckCircle className="text-green-500" /> : <MdClose className="text-red-500" />}
              </div>
              <div>
                <h3 className={`text-3xl font-black mb-2 ${
                  introspectionResult.active ? 'text-green-400' : 'text-red-400'
                }`}>
                  {introspectionResult.active ? 'TOKEN VALID' : 'TOKEN INVALID'}
                </h3>
                <p className={introspectionResult.active ? 'text-green-200' : 'text-red-200'}>
                  {introspectionResult.active 
                    ? 'Server validated signature and expiration successfully'
                    : 'Server rejected token - may be expired, revoked, or invalid'
                  }
                </p>
              </div>
            </div>

            {introspectionResult.active && (
              <div className="terminal p-6 mt-6">
                <div className="text-[#1C82AD] font-mono text-sm mb-4 flex items-center gap-1"><HiArrowRight /> VALIDATED CLAIMS</div>
                <div className="grid md:grid-cols-2 gap-4">
                  {Object.entries(introspectionResult).map(([key, value]) => (
                    key !== 'active' && (
                      <div key={key} className="bg-[#13005A]/50 p-3 rounded border border-[#1C82AD]/20">
                        <div className="text-[#03C988]/60 text-xs font-mono mb-1">{key}</div>
                        <div className="text-white font-mono text-sm">
                          {typeof value === 'boolean' ? value.toString() : value}
                        </div>
                      </div>
                    )
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Educational Note */}
        <div className="glass p-8 mt-12">
          <h3 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
            <FaLightbulb className="text-yellow-400" />
            SECURITY NOTE
          </h3>
          <div className="space-y-3 text-[#03C988]/80">
            <p className="flex items-start gap-2">
              <HiArrowRight className="mt-1 flex-shrink-0" /> <span><strong>Client-side decode</strong> reveals token structure but provides NO security validation</span>
            </p>
            <p className="flex items-start gap-2">
              <HiArrowRight className="mt-1 flex-shrink-0" /> <span><strong>Server-side validation</strong> verifies signature using your secret key</span>
            </p>
            <p className="flex items-start gap-2">
              <HiArrowRight className="mt-1 flex-shrink-0" /> <span>Always validate tokens on your backend before trusting claims</span>
            </p>
            <p className="flex items-start gap-2">
              <HiArrowRight className="mt-1 flex-shrink-0" /> <span>Never expose your client secret in frontend code</span>
            </p>
          </div>
        </div>

      </div>
    </div>
  );
}