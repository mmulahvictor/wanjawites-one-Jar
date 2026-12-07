import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { AccessibilitySettings } from '../types';
import { getAccessibilitySettings, saveAccessibilitySettings, A11Y_UPDATE_EVENT } from '../lib/cmsStore';
import { getCurrentAdmin, AUTH_CHANGE_EVENT, AdminUser } from '../lib/authService';
import { ShieldCheck, Eye, Layers, AlignJustify, ZapOff } from 'lucide-react';

export const AccessibilityToolbar: React.FC = () => {
  const [settings, setSettings] = useState<AccessibilitySettings>(getAccessibilitySettings());
  const [adminUser, setAdminUser] = useState<AdminUser | null>(getCurrentAdmin());

  useEffect(() => {
    const handleUpdate = () => {
      const latest = getAccessibilitySettings();
      setSettings(latest);
      applyA11yToDom(latest);
    };
    const handleAuth = () => {
      setAdminUser(getCurrentAdmin());
    };
    window.addEventListener(A11Y_UPDATE_EVENT, handleUpdate);
    window.addEventListener(AUTH_CHANGE_EVENT, handleAuth);
    return () => {
      window.removeEventListener(A11Y_UPDATE_EVENT, handleUpdate);
      window.removeEventListener(AUTH_CHANGE_EVENT, handleAuth);
    };
  }, []);

  const updateSetting = <K extends keyof AccessibilitySettings>(key: K, val: AccessibilitySettings[K]) => {
    const updated = { ...settings, [key]: val };
    setSettings(updated);
    saveAccessibilitySettings(updated);
    applyA11yToDom(updated);
  };

  const applyA11yToDom = (stg: AccessibilitySettings) => {
    if (typeof document === 'undefined') return;
    const root = document.documentElement;

    // Font size scaling
    if (stg.fontSize === 'large') {
      root.style.fontSize = '18px';
    } else if (stg.fontSize === 'xlarge') {
      root.style.fontSize = '20px';
    } else {
      root.style.fontSize = '16px';
    }

    // High contrast class
    if (stg.highContrast) {
      document.body.classList.add('high-contrast-mode');
    } else {
      document.body.classList.remove('high-contrast-mode');
    }

    // Reduced motion class
    if (stg.reducedMotion) {
      document.body.classList.add('reduced-motion-mode');
    } else {
      document.body.classList.remove('reduced-motion-mode');
    }

    // Line spacing
    if (stg.lineSpacing === 'relaxed') {
      document.body.style.lineHeight = '1.8';
    } else if (stg.lineSpacing === 'loose') {
      document.body.style.lineHeight = '2.1';
    } else {
      document.body.style.lineHeight = '1.6';
    }
  };

  useEffect(() => {
    applyA11yToDom(settings);
  }, []);

  const cycleLineSpacing = () => {
    const order: AccessibilitySettings['lineSpacing'][] = ['normal', 'relaxed', 'loose'];
    const nextIdx = (order.indexOf(settings.lineSpacing) + 1) % order.length;
    updateSetting('lineSpacing', order[nextIdx]);
  };

  const [panelOpen, setPanelOpen] = useState(false);

  return (
    <>
      {/* WCAG Skip to Main Content Link */}
      <a
        href="#main-content-region"
        onClick={(e) => {
          e.preventDefault();
          const mainEl = document.getElementById('main-content-region');
          if (mainEl) {
            mainEl.focus();
            mainEl.scrollIntoView({ behavior: 'smooth' });
          }
        }}
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 z-50 bg-[#D81B7A] text-white font-bold px-4 py-2.5 rounded-full shadow-2xl border-2 border-white focus:outline-none focus:ring-4 focus:ring-[#FFD9E6] text-sm print:hidden"
      >
        Skip to main content (Press Enter)
      </a>

      {/* Discreet Floating Accessibility Drawer (keeps top viewport crisp and within mobile sticky limits) */}
      <div className="fixed bottom-4 left-4 z-40 print:hidden">
        {panelOpen && (
          <div 
            className="mb-2.5 w-72 rounded-2xl bg-[#3A1208] text-[#FFF6EC] p-4 shadow-2xl border border-[#FFD9E6]/25 space-y-3 animate-fadeIn"
            role="region"
            aria-label="Reading & Accessibility Settings"
          >
            <div className="flex items-center justify-between border-b border-[#FFD9E6]/15 pb-2">
              <span className="flex items-center gap-1.5 text-xs font-semibold text-[#FFD9E6]">
                <ShieldCheck className="w-4 h-4 text-[#D81B7A]" />
                <span>Reading Preferences</span>
              </span>
              <button
                onClick={() => setPanelOpen(false)}
                className="text-xs text-[#FFF6EC]/70 hover:text-white px-2 py-0.5 cursor-pointer"
                aria-label="Close accessibility menu"
              >
                Close
              </button>
            </div>

            {adminUser && (
              <Link
                to="/admin"
                onClick={() => setPanelOpen(false)}
                className="w-full text-[#FFD9E6] hover:text-white font-semibold bg-[#D81B7A]/25 px-3 py-1.5 rounded-lg border border-[#D81B7A]/40 flex items-center gap-1.5 text-xs"
              >
                <Layers className="w-3.5 h-3.5 text-[#FFD9E6]" />
                <span>Admin Studio ({adminUser.displayName})</span>
              </Link>
            )}

            {/* Font Size */}
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs text-[#FFF6EC]/80">Text size</span>
              <div className="flex items-center gap-1 bg-[#2B0C04] rounded-lg p-1 border border-[#FFD9E6]/15">
                <button
                  onClick={() => updateSetting('fontSize', 'normal')}
                  aria-pressed={settings.fontSize === 'normal'}
                  className={`px-2 py-1 text-xs font-semibold rounded-md cursor-pointer ${
                    settings.fontSize === 'normal' ? 'bg-[#D81B7A] text-white' : 'text-[#FFF6EC]/70 hover:text-white'
                  }`}
                >
                  A
                </button>
                <button
                  onClick={() => updateSetting('fontSize', 'large')}
                  aria-pressed={settings.fontSize === 'large'}
                  className={`px-2 py-1 text-xs font-semibold rounded-md cursor-pointer ${
                    settings.fontSize === 'large' ? 'bg-[#D81B7A] text-white' : 'text-[#FFF6EC]/70 hover:text-white'
                  }`}
                >
                  A+
                </button>
                <button
                  onClick={() => updateSetting('fontSize', 'xlarge')}
                  aria-pressed={settings.fontSize === 'xlarge'}
                  className={`px-2 py-1 text-xs font-semibold rounded-md cursor-pointer ${
                    settings.fontSize === 'xlarge' ? 'bg-[#D81B7A] text-white' : 'text-[#FFF6EC]/70 hover:text-white'
                  }`}
                >
                  A++
                </button>
              </div>
            </div>

            {/* Spacing, Motion & Contrast */}
            <div className="grid grid-cols-1 gap-2">
              <button
                onClick={cycleLineSpacing}
                className={`w-full px-3 py-2 rounded-lg text-xs font-medium transition-colors flex items-center justify-between border cursor-pointer ${
                  settings.lineSpacing !== 'normal'
                    ? 'bg-[#D81B7A] text-white border-[#D81B7A]'
                    : 'bg-[#2B0C04] text-[#FFF6EC] border-[#FFD9E6]/20 hover:border-[#D81B7A]'
                }`}
              >
                <span className="flex items-center gap-2">
                  <AlignJustify className="w-3.5 h-3.5" />
                  <span>Line Spacing</span>
                </span>
                <span className="tabular-nums opacity-85">
                  {settings.lineSpacing === 'normal' ? '1.6×' : settings.lineSpacing === 'relaxed' ? '1.8×' : '2.1×'}
                </span>
              </button>

              <button
                onClick={() => updateSetting('reducedMotion', !settings.reducedMotion)}
                aria-pressed={settings.reducedMotion}
                className={`w-full px-3 py-2 rounded-lg text-xs font-medium transition-colors flex items-center justify-between border cursor-pointer ${
                  settings.reducedMotion
                    ? 'bg-[#D81B7A] text-white border-[#D81B7A]'
                    : 'bg-[#2B0C04] text-[#FFF6EC] border-[#FFD9E6]/20 hover:border-[#D81B7A]'
                }`}
              >
                <span className="flex items-center gap-2">
                  <ZapOff className="w-3.5 h-3.5" />
                  <span>Reduced Motion</span>
                </span>
                <span>{settings.reducedMotion ? 'On' : 'Off'}</span>
              </button>

              <button
                onClick={() => updateSetting('highContrast', !settings.highContrast)}
                aria-pressed={settings.highContrast}
                className={`w-full px-3 py-2 rounded-lg text-xs font-medium transition-colors flex items-center justify-between border cursor-pointer ${
                  settings.highContrast
                    ? 'bg-[#D81B7A] text-white border-[#D81B7A]'
                    : 'bg-[#2B0C04] text-[#FFF6EC] border-[#FFD9E6]/20 hover:border-[#D81B7A]'
                }`}
              >
                <span className="flex items-center gap-2">
                  <Eye className="w-3.5 h-3.5" />
                  <span>High Contrast</span>
                </span>
                <span>{settings.highContrast ? 'On' : 'Off'}</span>
              </button>
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={() => setPanelOpen(!panelOpen)}
          aria-expanded={panelOpen}
          aria-label="Accessibility and reading preferences"
          title="Reading & accessibility options"
          className="w-10 h-10 rounded-full bg-[#3A1208]/90 hover:bg-[#D81B7A] text-[#FFF6EC] border border-[#FFD9E6]/30 shadow-lg flex items-center justify-center transition-colors cursor-pointer backdrop-blur-xs"
        >
          <Eye className="w-4 h-4" />
        </button>
      </div>
    </>
  );
};
