'use client';

import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { PictureInPicture2, QrCode, RefreshCw, X } from 'lucide-react';
import { useBootcamp } from '@/lib/bootcamp-store';
import { SessionQrCode } from './SessionQrCode';

interface DocumentPictureInPictureApi {
  requestWindow: (options?: {
    width?: number;
    height?: number;
  }) => Promise<Window>;
}

declare global {
  interface Window {
    documentPictureInPicture?: DocumentPictureInPictureApi;
  }
}

const MINI_PLAYER_CSS = `
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: 100%;
    height: 100%;
    background: #0A0A0F;
    color: #F3EFF7;
    font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    overflow: hidden;
    user-select: none;
  }
  .mini-shell {
    width: 100%;
    height: 100%;
    padding: clamp(10px, 4vmin, 20px);
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: clamp(8px, 2.5vmin, 14px);
    background:
      radial-gradient(circle at 80% 20%, rgba(34, 245, 122, 0.12), transparent 55%),
      radial-gradient(circle at 20% 80%, rgba(139, 92, 246, 0.12), transparent 55%),
      #0A0A0F;
  }
  .mini-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    font-size: clamp(10px, 3.2vmin, 13px);
  }
  .mini-status {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    color: #ACAAB1;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .mini-dot {
    width: 8px;
    height: 8px;
    border-radius: 9999px;
    flex-shrink: 0;
  }
  .mini-dot.live { background: #22F57A; box-shadow: 0 0 8px rgba(34, 245, 122, 0.7); }
  .mini-dot.paused { background: #FF4D6D; }
  .mini-count {
    padding: 2px 8px;
    border-radius: 9999px;
    background: #23005C;
    color: #D0BCFF;
    white-space: nowrap;
    font-variant-numeric: tabular-nums;
  }
  .mini-center {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 0;
  }
  .mini-code {
    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    font-weight: 800;
    font-size: clamp(1.75rem, 16vw, 5rem);
    letter-spacing: 0.14em;
    color: #22F57A;
    line-height: 1;
    text-shadow: 0 0 24px rgba(34, 245, 122, 0.25);
    font-variant-numeric: tabular-nums;
  }
  .mini-code.paused {
    color: #5F5D64;
    text-decoration: line-through;
    text-shadow: none;
  }
  .mini-qr-wrap {
    padding: 8px;
    border-radius: 10px;
    background: #F3EFF7;
    display: flex;
    align-items: center;
    justify-content: center;
    max-height: 100%;
    aspect-ratio: 1 / 1;
  }
  .mini-qr-wrap svg {
    width: clamp(72px, 34vmin, 180px);
    height: clamp(72px, 34vmin, 180px);
    display: block;
  }
  .mini-bottom {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .mini-bar-track {
    width: 100%;
    height: 4px;
    border-radius: 9999px;
    background: #1A1A26;
    overflow: hidden;
  }
  .mini-bar-fill {
    height: 100%;
    background: #22F57A;
    transition: width 0.3s linear;
  }
  .mini-bar-fill.paused {
    background: #FF4D6D;
  }
  .mini-actions {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    font-size: clamp(10px, 3.2vmin, 12px);
    color: #ACAAB1;
  }
  .mini-btn-group {
    display: flex;
    align-items: center;
    gap: 6px;
  }
  .mini-btn {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 4px 8px;
    border-radius: 6px;
    border: 1px solid #262636;
    background: #12121A;
    color: #F3EFF7;
    font-family: inherit;
    font-size: inherit;
    cursor: pointer;
  }
  .mini-btn:hover {
    border-color: #22F57A;
    color: #22F57A;
  }
`;

export function MiniCodePlayerButton() {
  const { session, secondsRemaining, presentCount, rotateCodeNow } =
    useBootcamp();

  const [pipWindow, setPipWindow] = useState<Window | null>(null);
  const [mountNode, setMountNode] = useState<HTMLElement | null>(null);
  const [showQr, setShowQr] = useState(false);

  const closeMiniPlayer = () => {
    if (pipWindow && !pipWindow.closed) {
      pipWindow.close();
    }
    setPipWindow(null);
    setMountNode(null);
  };

  useEffect(() => {
    if (!pipWindow) return;
    const handleClose = () => {
      setPipWindow(null);
      setMountNode(null);
    };
    pipWindow.addEventListener('pagehide', handleClose);
    return () => {
      pipWindow.removeEventListener('pagehide', handleClose);
    };
  }, [pipWindow]);

  const openMiniPlayer = async () => {
    if (pipWindow && !pipWindow.closed) {
      closeMiniPlayer();
      return;
    }

    let win: Window | null = null;
    try {
      if (window.documentPictureInPicture?.requestWindow) {
        win = await window.documentPictureInPicture.requestWindow({
          width: 340,
          height: 200,
        });
      } else {
        win = window.open(
          '',
          'csec_mini_code_player',
          'popup=yes,width=340,height=210,resizable=yes'
        );
      }
    } catch {
      win = window.open(
        '',
        'csec_mini_code_player',
        'popup=yes,width=340,height=210,resizable=yes'
      );
    }

    if (!win) return;

    const doc = win.document;
    doc.title = 'Attendance Code • CSEC ASTU';
    doc.head.innerHTML = '';
    const style = doc.createElement('style');
    style.textContent = MINI_PLAYER_CSS;
    doc.head.appendChild(style);

    doc.body.innerHTML = '';
    const rootDiv = doc.createElement('div');
    rootDiv.style.width = '100%';
    rootDiv.style.height = '100%';
    doc.body.appendChild(rootDiv);

    setPipWindow(win);
    setMountNode(rootDiv);
  };

  const pct =
    session.rotationInterval > 0
      ? Math.max(
          0,
          Math.min(100, (secondsRemaining / session.rotationInterval) * 100)
        )
      : 0;

  const isOpen = Boolean(pipWindow && !pipWindow.closed && mountNode);

  return (
    <>
      <button
        type="button"
        onClick={openMiniPlayer}
        className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-[8px] border font-label text-label-lg transition-colors whitespace-nowrap cursor-pointer ${
          isOpen
            ? 'bg-primary-container text-on-primary-container border-primary'
            : 'bg-surface-container-high text-on-surface border-outline-variant hover:border-primary'
        }`}
      >
        {isOpen ? (
          <>
            <X className="w-[18px] h-[18px]" aria-hidden="true" />
            <span>Close Mini Player</span>
          </>
        ) : (
          <>
            <PictureInPicture2
              className="w-[18px] h-[18px]"
              aria-hidden="true"
            />
            <span>Pop Out Mini Player</span>
          </>
        )}
      </button>

      {isOpen && mountNode
        ? createPortal(
            <div className="mini-shell">
              <div className="mini-top">
                <span className="mini-status">
                  <span
                    className={`mini-dot ${
                      session.isActive ? 'live' : 'paused'
                    }`}
                  />
                  <span>
                    {session.weekLabel} • S#{session.sessionNumber}
                  </span>
                </span>
                <span className="mini-count">
                  {presentCount}/{session.capacity}
                </span>
              </div>

              <div className="mini-center">
                {showQr ? (
                  <div className="mini-qr-wrap">
                    <SessionQrCode code={session.code} />
                  </div>
                ) : (
                  <p
                    className={`mini-code ${session.isActive ? '' : 'paused'}`}
                  >
                    {session.code}
                  </p>
                )}
              </div>

              <div className="mini-bottom">
                <div className="mini-bar-track">
                  <div
                    className={`mini-bar-fill ${
                      session.isActive ? '' : 'paused'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <div className="mini-actions">
                  <span>
                    {session.isActive
                      ? `Rotates in ${secondsRemaining}s`
                      : 'Window paused'}
                  </span>
                  <div className="mini-btn-group">
                    <button
                      type="button"
                      className="mini-btn"
                      onClick={() => setShowQr((prev) => !prev)}
                      title={showQr ? 'Show code' : 'Show QR'}
                    >
                      <QrCode size={12} />
                      <span>{showQr ? 'Code' : 'QR'}</span>
                    </button>
                    <button
                      type="button"
                      className="mini-btn"
                      onClick={rotateCodeNow}
                      title="Rotate code now"
                    >
                      <RefreshCw size={12} />
                      <span>Rotate</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>,
            mountNode
          )
        : null}
    </>
  );
}
