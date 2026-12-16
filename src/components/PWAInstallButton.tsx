import { useState } from 'react';
import { Check, Copy, Download, ExternalLink, MonitorDown, Share } from 'lucide-react';
import { Modal } from './Modal';
import { useCampus } from '../context/CampusContext';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';

export function PWAInstallButton() {
  const { isInstallable, isInstalled, isIOS, isEmbedded, install } = usePWAInstall();
  const { showToast } = useCampus();
  const [guideOpen, setGuideOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      const accepted = await install();
      if (accepted) {
        showToast('CAMPUS360 installed to your device');
      }
      return;
    }
    setGuideOpen(true);
  };

  const standaloneUrl = typeof window !== 'undefined' ? window.location.href : '/';

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(standaloneUrl);
      setCopied(true);
      showToast('App link copied to clipboard', 'info');
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      showToast('Copy the URL from your browser address bar', 'info');
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        aria-label="Install CAMPUS360 application"
        className="select-none inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
      >
        <Download className="w-3.5 h-3.5 text-blue-700 dark:text-blue-400 shrink-0" />
        <span>Install App</span>
      </button>

      <Modal
        open={guideOpen}
        onClose={() => setGuideOpen(false)}
        title="Install CAMPUS360"
        subtitle="Install as a standalone desktop or mobile web app."
      >
        <div className="space-y-4 text-xs text-slate-600 dark:text-slate-300">
          {isEmbedded ? (
            <div className="space-y-3 leading-relaxed">
              <p className="font-semibold text-slate-900 dark:text-slate-100">
                Open outside the preview frame to install
              </p>
              <p className="text-slate-600 dark:text-slate-400">
                Browsers prevent app installation prompts inside embedded preview panes. Open CAMPUS360 in its own browser tab, then click <strong>Install App</strong> in the top bar or the browser address bar.
              </p>
              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <a
                  href={standaloneUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="select-none inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-700 text-white font-medium hover:bg-blue-600 transition-colors whitespace-nowrap"
                >
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                  <span>Open Standalone Tab</span>
                </a>
                <button
                  type="button"
                  onClick={handleCopyUrl}
                  className="select-none inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-medium hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
                >
                  {copied ? (
                    <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  ) : (
                    <Copy className="w-3.5 h-3.5 shrink-0" />
                  )}
                  <span>{copied ? 'Link Copied' : 'Copy App Link'}</span>
                </button>
              </div>
            </div>
          ) : isIOS ? (
            <div className="space-y-2.5 leading-relaxed">
              <p className="font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <Share className="w-4 h-4 text-blue-700 dark:text-blue-400 shrink-0" />
                Install on iPhone or iPad (Safari)
              </p>
              <ol className="list-decimal pl-5 space-y-1.5">
                <li>
                  Tap the <strong>Share</strong> icon in Safari&apos;s toolbar.
                </li>
                <li>
                  Scroll down and tap <strong>Add to Home Screen</strong>.
                </li>
                <li>
                  Tap <strong>Add</strong> to launch CAMPUS360 as a standalone app.
                </li>
              </ol>
            </div>
          ) : (
            <div className="space-y-3 leading-relaxed">
              <p className="font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <MonitorDown className="w-4 h-4 text-blue-700 dark:text-blue-400 shrink-0" />
                Install Now in Chrome, Edge, or Mobile
              </p>
              <ol className="list-decimal pl-5 space-y-2">
                <li>
                  <strong>Desktop Chrome / Edge (Always Works):</strong> Open the browser menu (<strong>⋮</strong> or <strong>⋯</strong>) → <strong>Cast, save, and share</strong> → <strong>Install page as app…</strong> (or <strong>Create shortcut…</strong> and check <strong>Open as window</strong>).
                </li>
                <li>
                  <strong>Address Bar Icon:</strong> If the <strong>Install</strong> icon appears on the right side of the address bar, click it to install directly.
                </li>
                <li>
                  <strong>Android Chrome:</strong> Open the browser menu (<strong>⋮</strong>) and tap <strong>Add to Home screen</strong> → <strong>Install</strong>.
                </li>
              </ol>
              <div className="pt-1 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyUrl}
                  className="select-none inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-medium hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
                >
                  {copied ? (
                    <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  ) : (
                    <Copy className="w-3.5 h-3.5 shrink-0" />
                  )}
                  <span>{copied ? 'Link Copied' : 'Copy App Link'}</span>
                </button>
              </div>
            </div>
          )}

          <div className="flex justify-end pt-3 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setGuideOpen(false)}
              className="select-none px-4 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              Close
            </button>
          </div>
        </div>
      </Modal>
    </>
  );
}

export function OfflineBanner() {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-4 left-4 z-50 px-3.5 py-2 rounded-lg bg-amber-600 text-white text-xs font-medium shadow-lg"
    >
      Offline Mode — Cached campus records remain available.
    </div>
  );
}
