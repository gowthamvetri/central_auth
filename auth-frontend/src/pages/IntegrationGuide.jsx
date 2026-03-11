import { useState, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import CodeBlock, { InlineCode } from '../components/CodeBlock';
import { HiArrowRight } from 'react-icons/hi';
import { FaExclamationTriangle } from 'react-icons/fa';

gsap.registerPlugin(ScrollTrigger);

/**
 * INTEGRATION GUIDE EXPERIENCE
 * 
 * API documentation as machine exploration.
 * Terminal aesthetic. Spatial code samples.
 * 
 * UX Philosophy:
 * - Documentation is interactive, not static
 * - Code samples are first-class citizens
 * - Navigation is spatial, not linear
 * - Exploration over instruction
 */
export default function IntegrationGuide() {
  const containerRef = useRef();
  const [selectedLanguage, setSelectedLanguage] = useState('javascript');

  const apiBase = 'http://localhost:8081/api';

  // Scroll-driven reveals
  useEffect(() => {
    const ctx = gsap.context(() => {
      ScrollTrigger.batch('.api-section', {
        onEnter: (elements) => {
          gsap.fromTo(elements,
            { opacity: 0, y: 60 },
            { 
              opacity: 1, 
              y: 0,
              stagger: 0.15,
              duration: 0.8,
              ease: 'power3.out'
            }
          );
        },
        start: 'top 80%',
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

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
        <div className="text-center mb-20">
          <div className="inline-block px-4 py-2 bg-[#1C82AD]/20 border border-[#1C82AD]/30 rounded-full mb-6">
            <span className="text-[#03C988] font-mono text-sm">API DOCUMENTATION</span>
          </div>
          <h1 className="text-7xl font-black text-white mb-6 leading-none">
            INTEGRATION
            <br />
            <span className="bg-gradient-to-r from-[#1C82AD] to-[#03C988] bg-clip-text text-transparent">
              PROTOCOL
            </span>
          </h1>
          <p className="text-2xl text-[#03C988]/70 max-w-3xl mx-auto leading-relaxed">
            Complete API reference for authentication integration.
            <br />
            Four endpoints. Infinite applications.
          </p>
        </div>

        {/* Quick Reference */}
        <div className="api-section terminal p-10 mb-12">
          <div className="flex items-center justify-between mb-8 pb-6 border-b border-[#1C82AD]/30">
            <div className="flex items-center gap-3">
              <div className="flex gap-2">
                <div className="w-3 h-3 rounded-full bg-red-500" />
                <div className="w-3 h-3 rounded-full bg-yellow-500" />
                <div className="w-3 h-3 rounded-full bg-green-500" />
              </div>
              <span className="text-[#03C988] font-mono text-sm">quick-reference.sh</span>
            </div>
            <div className="text-[#1C82AD] font-mono text-xs">BASE: {apiBase}</div>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            
            <div>
              <div className="text-[#1C82AD] font-mono text-sm mb-4 flex items-center gap-1"><HiArrowRight /> REQUIRED HEADERS</div>
              <div className="space-y-2 text-[#03C988] font-mono text-sm">
                <div>Content-Type: application/json</div>
                <div>X-Client-ID: {'{your-client-id}'}</div>
              </div>
            </div>

            <div>
              <div className="text-[#1C82AD] font-mono text-sm mb-4 flex items-center gap-1"><HiArrowRight /> CORE ENDPOINTS</div>
              <div className="space-y-2 font-mono text-sm">
                <div className="text-green-400">POST /auth/register</div>
                <div className="text-green-400">POST /auth/login</div>
                <div className="text-green-400">POST /auth/refresh</div>
                <div className="text-green-400">POST /auth/logout</div>
              </div>
            </div>

          </div>

          {/* Language Toggle */}
          <div className="mt-8 pt-6 border-t border-[#1C82AD]/20">
            <div className="text-[#1C82AD] font-mono text-sm mb-3 flex items-center gap-1"><HiArrowRight /> CODE EXAMPLES</div>
            <div className="flex gap-3">
              <button
                onClick={() => setSelectedLanguage('javascript')}
                className={`px-4 py-2 font-mono text-sm transition-all ${
                  selectedLanguage === 'javascript'
                    ? 'bg-[#1C82AD] text-white'
                    : 'bg-[#00337C] text-[#03C988] border border-[#1C82AD]/30 hover:border-[#1C82AD]'
                }`}
              >
                JavaScript
              </button>
              <button
                onClick={() => setSelectedLanguage('curl')}
                className={`px-4 py-2 font-mono text-sm transition-all ${
                  selectedLanguage === 'curl'
                    ? 'bg-[#1C82AD] text-white'
                    : 'bg-[#00337C] text-[#03C988] border border-[#1C82AD]/30 hover:border-[#1C82AD]'
                }`}
              >
                cURL
              </button>
            </div>
          </div>
        </div>

        {/* API Endpoints - Spatial Layout */}
        <div className="space-y-16">
          
          {/* Register */}
          <div className="api-section">
            <APIEndpoint
              method="POST"
              path="/auth/register"
              title="USER REGISTRATION"
              description="Create new user account within your application's namespace"
              requestBody={{
                email: "user@example.com",
                password: "SecurePass123!",
                role: "USER",
                clientId: "your-client-id"
              }}
              responseSuccess={{
                message: "User registered successfully",
                userId: "usr_abc123xyz"
              }}
              codeExample={selectedLanguage === 'javascript' ? 
`fetch('${apiBase}/auth/register', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'X-Client-ID': 'your-client-id'
  },
  body: JSON.stringify({
    email: 'user@example.com',
    password: 'SecurePass123!',
    role: 'USER',
    clientId: 'your-client-id'
  })
}).then(res => res.json());` :
`curl -X POST ${apiBase}/auth/register \\
  -H "Content-Type: application/json" \\
  -H "X-Client-ID: your-client-id" \\
  -d '{
    "email": "user@example.com",
    "password": "SecurePass123!",
    "role": "USER",
    "clientId": "your-client-id"
  }'`}
            />
          </div>

          {/* Login */}
          <div className="api-section">
            <APIEndpoint
              method="POST"
              path="/auth/login"
              title="USER LOGIN"
              description="🔒 PRODUCTION-READY: Access token in response, refresh token in HTTPOnly cookie"
              requestBody={{
                email: "user@example.com",
                password: "SecurePass123!",
                clientId: "your-client-id"
              }}
              responseSuccess={{
                accessToken: "eyJhbGciOiJIUzI1NiIs...",
                // refreshToken: IN HTTPONLY COOKIE (not in response body),
                role: "USER",
                clientId: "your-client-id"
              }}
              codeExample={selectedLanguage === 'javascript' ?
`fetch('${apiBase}/auth/login', {
  method: 'POST',
  credentials: 'include', // CRITICAL: Enables HTTPOnly cookies
  headers: {
    'Content-Type': 'application/json',
    'X-Client-ID': 'your-client-id'
  },
  body: JSON.stringify({
    email: 'user@example.com',
    password: 'SecurePass123!',
    clientId: 'your-client-id'
  })
}).then(res => res.json());
// Refresh token automatically stored in HTTPOnly cookie` :
`curl -X POST ${apiBase}/auth/login \\
  -H "Content-Type: application/json" \\
  -H "X-Client-ID: your-client-id" \\
  -c cookies.txt \\
  -d '{
    "email": "user@example.com",
    "password": "SecurePass123!",
    "clientId": "your-client-id"
  }'
# Refresh token saved in cookies.txt (HTTPOnly)`}
            />
          </div>

          {/* Refresh */}
          <div className="api-section">
            <APIEndpoint
              method="POST"
              path="/auth/refresh"
              title="TOKEN REFRESH"
              description="🔒 PRODUCTION-READY: Refresh token sent via HTTPOnly cookie (not in request body)"
              requestBody={{
                // Empty body - refresh token is in HTTPOnly cookie
              }}
              responseSuccess={{
                accessToken: "eyJhbGciOiJIUzI1NiIs...",
                // New refresh token automatically rotated in HTTPOnly cookie,
                tokenType: "Bearer",
                expiresIn: 900
              }}
              codeExample={selectedLanguage === 'javascript' ?
`fetch('${apiBase}/auth/refresh', {
  method: 'POST',
  credentials: 'include', // CRITICAL: Sends HTTPOnly cookies
  headers: {
    'Content-Type': 'application/json',
    'X-Client-ID': 'your-client-id'
  },
  body: JSON.stringify({}) // Empty body
}).then(res => res.json());
// Browser automatically sends HTTPOnly cookie` :
`curl -X POST ${apiBase}/auth/refresh \\
  -H "Content-Type: application/json" \\
  -H "X-Client-ID: your-client-id" \\
  -b cookies.txt \\
  -c cookies.txt \\
  -d '{}'
# Cookies sent with -b, new cookie saved with -c`}
            />
          </div>

          {/* Logout */}
          <div className="api-section">
            <APIEndpoint
              method="POST"
              path="/auth/logout"
              title="REVOKE SESSION"
              description="🔒 PRODUCTION-READY: Invalidate refresh token via HTTPOnly cookie, clear server-side"
              requestBody={{
                // Empty body - refresh token is in HTTPOnly cookie
              }}
              responseSuccess={{
                message: "Logout successful"
              }}
              codeExample={selectedLanguage === 'javascript' ?
`fetch('${apiBase}/auth/logout', {
  method: 'POST',
  credentials: 'include', // CRITICAL: Sends HTTPOnly cookies
  headers: {
    'Content-Type': 'application/json',
    'X-Client-ID': 'your-client-id'
  },
  body: JSON.stringify({}) // Empty body
}).then(res => res.json());
// HTTPOnly cookie cleared by backend` :
`curl -X POST ${apiBase}/auth/logout \\
  -H "Content-Type: application/json" \\
  -H "X-Client-ID: your-client-id" \\
  -b cookies.txt \\
  -d '{}'
# Cookie sent and invalidated server-side`}
            />
          </div>

        </div>

        {/* Error Handling */}
        <div className="api-section glass p-10 mt-16">
          <h3 className="text-3xl font-bold text-white mb-6 flex items-center gap-3">
            <FaExclamationTriangle className="text-red-400" />
            ERROR HANDLING
          </h3>
          <div className="space-y-4">
            <ErrorCode code="400" message="Bad Request - Invalid input parameters" />
            <ErrorCode code="401" message="Unauthorized - Invalid credentials or token" />
            <ErrorCode code="403" message="Forbidden - Client access denied" />
            <ErrorCode code="404" message="Not Found - Resource does not exist" />
            <ErrorCode code="500" message="Internal Server Error - Contact support" />
          </div>
        </div>

      </div>
    </div>
  );
}

// Endpoint Component
function APIEndpoint({ method, path, title, description, requestBody, responseSuccess, codeExample }) {
  return (
    <div className="glass border-l-4 border-[#1C82AD] p-8">
      <div className="flex items-start justify-between mb-6">
        <div>
          <div className="flex items-center gap-3 mb-3">
            <span className={`px-3 py-1 font-mono text-sm font-bold ${
              method === 'POST' ? 'bg-green-500/20 text-green-300 border border-green-500/50' :
              method === 'GET' ? 'bg-blue-500/20 text-blue-300 border border-blue-500/50' :
              'bg-yellow-500/20 text-yellow-300 border border-yellow-500/50'
            }`}>
              {method}
            </span>
            <code className="text-[#03C988] font-mono text-lg">{path}</code>
          </div>
          <h3 className="text-2xl font-bold text-white mb-2">{title}</h3>
          <p className="text-[#03C988]/70">{description}</p>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        
        {/* Request */}
        <div>
          <div className="text-[#1C82AD] font-mono text-sm mb-3 flex items-center gap-1"><HiArrowRight /> REQUEST BODY</div>
          <CodeBlock code={JSON.stringify(requestBody, null, 2)} language="json" />
        </div>

        {/* Response */}
        <div>
          <div className="text-green-400 font-mono text-sm mb-3 flex items-center gap-1"><HiArrowRight /> SUCCESS RESPONSE</div>
          <CodeBlock code={JSON.stringify(responseSuccess, null, 2)} language="json" />
        </div>

      </div>

      {/* Code Example */}
      <div className="mt-6">
        <div className="text-[#1C82AD] font-mono text-sm mb-3 flex items-center gap-1"><HiArrowRight /> CODE EXAMPLE</div>
        <CodeBlock code={codeExample} language={codeExample.includes('curl') ? 'bash' : 'javascript'} />
      </div>
    </div>
  );
}

// Error Code Component
function ErrorCode({ code, message }) {
  return (
    <div className="flex items-center gap-4 bg-[#13005A]/50 p-4 rounded border border-red-500/20">
      <span className="text-red-400 font-mono font-bold text-lg">{code}</span>
      <span className="text-[#03C988]/80">{message}</span>
    </div>
  );
}
