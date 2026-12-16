import { useState } from 'react';
import type { Language, Product } from '../types/pharmacy';

interface ProductVisualProps {
  product: Product;
  lang: Language;
  className?: string;
}

export function ProductVisual({ product, lang, className = '' }: ProductVisualProps) {
  const [imgError, setImgError] = useState(false);

  if (product.image && !imgError) {
    return (
      <img
        src={product.image}
        alt={product.name[lang]}
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className={`w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03] ${className}`}
      />
    );
  }

  const key = product.illustrationKey ?? 'omega';

  return (
    <div
      className={`w-full h-full flex items-center justify-center relative overflow-hidden bg-[#F7F7F5] ${className}`}
      role="img"
      aria-label={product.name[lang]}
    >
      {key === 'omega' && (
        <svg viewBox="0 0 120 96" className="w-24 h-20" fill="none">
          <rect x="40" y="24" width="40" height="54" rx="10" fill="#191645" />
          <rect x="46" y="14" width="28" height="12" rx="4" fill="#43C6AC" />
          <rect x="43" y="38" width="34" height="26" rx="4" fill="#FFFFFF" />
          <path d="M51 48h18M54 55h12" stroke="#191645" strokeWidth="2.5" strokeLinecap="round" />
          <ellipse cx="90" cy="68" rx="9" ry="5" transform="rotate(-24 90 68)" fill="#43C6AC" />
          <ellipse cx="30" cy="70" rx="8" ry="4.5" transform="rotate(18 30 70)" fill="#148C76" />
        </svg>
      )}
      {key === 'baby' && (
        <svg viewBox="0 0 120 96" className="w-24 h-20" fill="none">
          <rect x="42" y="26" width="36" height="54" rx="12" fill="#FFFFFF" stroke="#EEEEEA" strokeWidth="2" />
          <path d="M56 14h16v6h-8v6h-8v-12z" fill="#191645" />
          <rect x="48" y="42" width="24" height="22" rx="6" fill="#E8F8F4" />
          <circle cx="60" cy="53" r="5" fill="#43C6AC" />
        </svg>
      )}
      {key === 'device' && (
        <svg viewBox="0 0 120 96" className="w-24 h-20" fill="none">
          <rect x="26" y="18" width="68" height="60" rx="12" fill="#FFFFFF" stroke="#EEEEEA" strokeWidth="2" />
          <rect x="35" y="27" width="50" height="26" rx="6" fill="#191645" />
          <text x="60" y="44" textAnchor="middle" fill="#43C6AC" fontSize="13" fontWeight="700" fontFamily="monospace">
            118/76
          </text>
          <circle cx="60" cy="65" r="6" fill="#43C6AC" />
          <circle cx="42" cy="65" r="3" fill="#888888" />
          <circle cx="78" cy="65" r="3" fill="#888888" />
        </svg>
      )}
      {key === 'cleanser' && (
        <svg viewBox="0 0 120 96" className="w-24 h-20" fill="none">
          <rect x="42" y="26" width="36" height="54" rx="10" fill="#FFFFFF" stroke="#EEEEEA" strokeWidth="2" />
          <rect x="52" y="14" width="16" height="12" rx="3" fill="#191645" />
          <rect x="42" y="42" width="36" height="18" fill="#E8F8F4" />
          <path d="M52 51h16" stroke="#43C6AC" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      )}
    </div>
  );
}
