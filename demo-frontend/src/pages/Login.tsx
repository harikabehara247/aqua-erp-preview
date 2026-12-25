import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { errorText } from "../api/client";
import { Eye, EyeOff, Lock, User } from "lucide-react";
import { BrandLogo } from "../components/erp/BrandLogo";
import { brand } from "../theme/brand";
import { MODULES } from "../theme/modules";

const SHOWCASE = ["purchase", "preprocessing", "production", "coldstore", "qc", "sales", "inventory", "accounts", "hr"];
const STEPS = ["Purchase & arrival", "Pre-processing", "Production", "Cold store", "Sales & export"];

/** Sign-in page. Auth logic = /api/auth/login on the backend (legacy-compatible token). */
export default function Login() {
  const { login } = useAuth();
  const nav = useNavigate();
  const [username, setUsername] = useState("");
  const [userpassword, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null); setBusy(true);
    try {
      const r = await login(username, userpassword);
      if (r.Error) { setError(r.Error); return; }
      const v = r.Validity;
      if (v?.Status === "EXPIRED") nav("/includes/Validate");
      else if (v?.Status === "WARNING") nav(`/ValidityWarning?Q=${btoa(String(v.DaysLeft))}`);
      else nav("/");
    } catch (err) { setError(errorText(err)); } finally { setBusy(false); }
  };

  return (
    <div className="aq-landing" style={{ ["--brand-primary" as any]: brand.primary }} data-testid="login-page">
      <section className="aq-landing-hero" aria-label={`About ${brand.name}`}>
        <BrandLogo size={36} light />
        <h1>One place for every step, from farm gate to export.</h1>
        <p>Purchase, processing, cold storage, quality, sales and accounts work on the same records, so every team sees the same lot, the same weight and the same status.</p>
        <ol className="aq-landing-flow">{STEPS.map((t, i) => <li key={t}><span>{i + 1}</span>{t}</li>)}</ol>
        <div className="aq-landing-mods">
          {MODULES.filter((m) => SHOWCASE.includes(m.key)).map((m) => {
            const Icon = m.icon;
            return <div key={m.key} className="aq-landing-mod"><span style={{ background: m.tint, color: m.color }}><Icon size={18} aria-hidden="true" /></span>{m.label}</div>;
          })}
        </div>
        <div className="aq-landing-foot">{brand.footer || `${new Date().getFullYear()} ${brand.name}`}</div>
      </section>
      <section className="aq-landing-side">
      <div className="aq-auth-card">
        <BrandLogo size={36} />
        <h3 className="aq-auth-title">Sign in</h3>
        <p className="aq-auth-sub">Public portfolio demonstration using fictional records.</p>
        <form onSubmit={submit} data-testid="login-form">
          <label className="aq-auth-label" htmlFor="username">User Name</label>
          <div className="aq-auth-input-wrap">
            <User size={16} aria-hidden="true" />
            <input required type="text" className="aq-auth-input" id="username" name="username" placeholder="Enter user name" autoComplete="username"
              value={username} onChange={(e) => setUsername(e.target.value)} data-testid="login-username-input" />
          </div>
          <label className="aq-auth-label" htmlFor="userpassword">Password</label>
          <div className="aq-auth-input-wrap">
            <Lock size={16} aria-hidden="true" />
            <input required type={show ? "text" : "password"} className="aq-auth-input" id="userpassword" name="userpassword" placeholder="Enter password" autoComplete="current-password"
              value={userpassword} onChange={(e) => setPassword(e.target.value)} data-testid="login-password-input" />
            <button type="button" className="aq-auth-eye" onClick={() => setShow((s) => !s)} aria-label="Toggle password" data-testid="login-toggle-password">{show ? <EyeOff size={16} /> : <Eye size={16} />}</button>
          </div>
          {error && <div className="alert alert-danger erp-alert-inline mt-2" role="alert" data-testid="login-error">{error}</div>}
          <button className="aq-auth-btn w-100" type="submit" disabled={busy} data-testid="login-submit-button">{busy ? "Signing in…" : "Sign In"}</button>
        </form>
        <div className="aq-auth-foot">Demo access: <strong>demo</strong> / <strong>aqua-demo</strong>. These are public demo values, not real account credentials.</div>
      </div>
      </section>
    </div>
  );
}
