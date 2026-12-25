import React from "react";
import { brand } from "../../theme/brand";

/** Brand mark + name. Set REACT_APP_BRAND_NAME / REACT_APP_BRAND_LOGO_URL to white-label it. */
export const BrandLogo: React.FC<{ size?: number; light?: boolean }> = ({ size = 40, light = false }) => (
  <span className="aq-auth-brand" data-testid="brand-logo">
    {brand.logoUrl ? <img src={brand.logoUrl} alt={brand.name} style={{ height: size }} /> : (
      <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
        <rect width="32" height="32" rx="8" fill={light ? "rgba(255,255,255,.14)" : brand.primary} />
        <path d="M7 19.5c2.3-2.2 4.7-2.2 7 0s4.7 2.2 7 0 3.4-1.6 4-1.2" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M7 13.5c2.3-2.2 4.7-2.2 7 0s4.7 2.2 7 0" fill="none" stroke="#7DD3FC" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    )}
    <span style={{ fontWeight: 700, fontSize: size * 0.55, color: light ? "#fff" : "#101828", letterSpacing: "-0.3px" }}>{brand.name}</span>
  </span>
);
