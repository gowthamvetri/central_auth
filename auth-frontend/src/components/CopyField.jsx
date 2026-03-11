import { useState } from 'react';
import { useSuccessFeedback } from '../hooks/useReveal';
import { FaCheck, FaCopy } from 'react-icons/fa';

/**
 * CopyField - Professional copy-to-clipboard component
 * 
 * Features:
 * - Visual GSAP feedback on copy
 * - Secret field highlighting (red border)
 * - Security warnings
 * - Accessible keyboard navigation
 * - Responsive layout
 * 
 * Critical UX pattern for developer portals - secrets shown ONCE only.
 */
export default function CopyField({ 
  label, 
  value, 
  secret = false, 
  warning = null,
  description = null 
}) {
  const [copied, setCopied] = useState(false);
  const [buttonRef, triggerSuccess] = useSuccessFeedback();

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      triggerSuccess();
      
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
      // Fallback: show error to user
      alert('Failed to copy to clipboard. Please copy manually.');
    }
  };

  return (
    <div className="space-y-2">
      {label && (
        <div>
          <label className="block text-sm font-semibold text-[#03C988]">
            {label}
          </label>
          {description && (
            <p className="text-xs text-[#03C988] mt-1">{description}</p>
          )}
        </div>
      )}
      
      <div className="flex gap-2">
        {/* Value Display */}
        <div className={`flex-1 bg-[#13005A] border rounded-lg px-4 py-3 font-mono text-sm transition-all ${
          secret 
            ? 'border-red-500/50 shadow-red-500/10 shadow-lg' 
            : 'border-[#1C82AD]/30'
        }`}>
          <div className="flex items-center justify-between gap-3">
            <span className={`break-all ${secret ? 'text-red-300' : 'text-green-400'}`}>
              {value}
            </span>
            {secret && (
              <span className="flex-shrink-0 text-xs bg-red-500/20 text-red-400 px-2 py-1 rounded font-bold border border-red-500/50 flex items-center gap-1">
                <FaLock /> SECRET
              </span>
            )}
          </div>
        </div>
        
        {/* Copy Button with GSAP feedback */}
        <button
          ref={buttonRef}
          onClick={handleCopy}
          className={`px-6 py-3 rounded-lg font-semibold transition-all flex-shrink-0 ${
            copied
              ? 'bg-green-600 text-white shadow-lg shadow-green-500/30'
              : 'bg-[#1C82AD] hover:bg-[#1C82AD] text-white hover:shadow-lg hover:shadow-[#1C82AD]/30'
          }`}
          aria-label={`Copy ${label || 'value'} to clipboard`}
        >
          {copied ? (
            <span className="flex items-center gap-2">
              <FaCheck className="w-5 h-5" />
              Copied!
            </span>
          ) : (
            <span className="flex items-center gap-2">
              <FaCopy className="w-5 h-5" />
              Copy
            </span>
          )}
        </button>
      </div>

      {/* Warning Message */}
      {warning && (
        <div className="flex items-start gap-2 bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-3">
          <FaExclamationTriangle className="text-yellow-500 text-lg flex-shrink-0" />
          <p className="text-sm text-yellow-200">{warning}</p>
        </div>
      )}

      {/* Auto-warning for secret fields */}
      {secret && !warning && (
        <div className="flex items-start gap-2 bg-red-500/10 border border-red-500/30 rounded-lg p-3">
          <FaKey className="text-red-500 text-lg flex-shrink-0" />
          <div className="text-sm text-red-200">
            <p className="font-semibold mb-1">Security Notice</p>
            <p>
              This secret is shown <strong>once only</strong>. Store it securely in your environment variables or secrets manager. 
              If lost, you must rotate the secret.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * SimpleCopyField - Minimal variant without warnings (for clientId, etc.)
 */
export function SimpleCopyField({ value, label = 'Copy' }) {
  const [copied, setCopied] = useState(false);
  const [buttonRef, triggerSuccess] = useSuccessFeedback();

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      triggerSuccess();
      setTimeout(() => setCopied(false), 1500);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  return (
    <button
      ref={buttonRef}
      onClick={handleCopy}
      className={`px-3 py-1.5 rounded-lg text-sm font-semibold transition-all flex items-center gap-1.5 ${
        copied
          ? 'bg-green-600 text-white'
          : 'bg-[#1C82AD]/20 hover:bg-[#1C82AD]/40 text-[#03C988] hover:text-white border border-[#1C82AD]/30'
      }`}
      title={`Copy ${value}`}
    >
      {copied ? <><FaCheck className="w-4 h-4" /> {label}</> : <><FaCopy className="w-4 h-4" /> {label}</>}
    </button>
  );
}
