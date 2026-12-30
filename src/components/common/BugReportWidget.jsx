import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Bug, X, Send, CheckCircle2, Loader2 } from 'lucide-react';

const CATEGORIES = [
  { key: 'bug', label: 'バグ・不具合' },
  { key: 'feature', label: '改善要望' },
  { key: 'question', label: '使い方がわからない' },
];

function detectService(pathname, search) {
  const path = String(pathname || '').toLowerCase();
  const qs = String(search || '').toLowerCase();
  if (path.startsWith('/start') || qs.includes('from=start')) {
    return { key: 'polistart', name: 'PoliStart', color: '#5B4AE6', bg: '#F5F3FF', border: '#DDD6FE' };
  }
  if (
    path.startsWith('/report') ||
    path.startsWith('/money') ||
    qs.includes('from=report') ||
    qs.includes('from=money')
  ) {
    return { key: 'polireport', name: 'PoliReport', color: '#109B6B', bg: '#ECFDF5', border: '#A7F3D0' };
  }
  return { key: 'polistep', name: 'PoliStep', color: '#0284C7', bg: '#F0F9FF', border: '#BAE6FD' };
}

export default function BugReportWidget() {
  const location = useLocation();
  const service = detectService(location.pathname, location.search);

  const [open, setOpen] = useState(false);
  const [category, setCategory] = useState('bug');
  const [message, setMessage] = useState('');
  const [email, setEmail] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open]);

  const handleOpen = () => {
    setError('');
    setSubmitted(false);
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = message.trim();
    if (trimmed.length < 2) {
      setError('内容を2文字以上で入力してください。');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      const res = await fetch('/api/report-bug', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          service: service.key,
          category,
          message: trimmed,
          email: email.trim(),
          pageUrl: window.location.href,
          viewport: `${window.innerWidth}x${window.innerHeight}`,
          userAgent: navigator.userAgent,
          honeypot,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data?.error || '送信に失敗しました。時間をおいて再度お試しください。');
        return;
      }
      setSubmitted(true);
      setMessage('');
      setEmail('');
      setCategory('bug');
    } catch {
      setError('通信エラーが発生しました。ネットワーク状況をご確認ください。');
    } finally {
      setSubmitting(false);
    }
  };

  // オーナー管理画面では非表示
  if (location.pathname.startsWith('/owner')) return null;

  return (
    <>
      <style>{`
        .bug-report-fab {
          position: fixed;
          right: 16px;
          bottom: 76px;
          z-index: 950;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 8px 13px;
          border-radius: 9999px;
          border: 1px solid #CBD5E1;
          background: rgba(255, 255, 255, 0.94);
          color: #334155;
          font-size: 12px;
          font-weight: 700;
          box-shadow: 0 4px 16px rgba(15, 23, 42, 0.12);
          backdrop-filter: blur(8px);
          cursor: pointer;
          transition: transform 0.15s ease, box-shadow 0.15s ease, color 0.15s ease, border-color 0.15s ease;
        }
        .bug-report-fab:hover {
          color: #0F172A;
          border-color: #94A3B8;
          box-shadow: 0 8px 22px rgba(15, 23, 42, 0.16);
          transform: translateY(-1px);
        }
        @media (min-width: 768px) {
          .bug-report-fab {
            right: 20px;
            bottom: 20px;
            padding: 9px 14px;
            font-size: 12.5px;
          }
        }
        @media print {
          .bug-report-fab,
          .bug-report-modal-backdrop {
            display: none !important;
          }
        }
      `}</style>

      <button
        type="button"
        className="bug-report-fab"
        onClick={handleOpen}
        aria-label="不具合・要望を報告する"
      >
        <Bug size={14} strokeWidth={2.2} />
        <span>不具合報告</span>
      </button>

      {open && (
        <div
          className="bug-report-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="bug-report-title"
          onClick={handleClose}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 99998,
            background: 'rgba(15, 23, 42, 0.55)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px',
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: '440px',
              background: '#FFFFFF',
              borderRadius: '18px',
              border: '1px solid #E2E8F0',
              boxShadow: '0 24px 60px rgba(15, 23, 42, 0.25)',
              padding: '22px',
              color: '#0F172A',
              maxHeight: '90vh',
              overflowY: 'auto',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                <h2 id="bug-report-title" style={{ margin: 0, fontSize: '1.05rem', fontWeight: 900 }}>
                  不具合・改善要望の報告
                </h2>
                <span
                  style={{
                    fontSize: '0.72rem',
                    fontWeight: 800,
                    padding: '2px 8px',
                    borderRadius: '9999px',
                    color: service.color,
                    background: service.bg,
                    border: `1px solid ${service.border}`,
                  }}
                >
                  {service.name}
                </span>
              </div>
              <button
                type="button"
                onClick={handleClose}
                aria-label="閉じる"
                style={{
                  border: 'none',
                  background: '#F1F5F9',
                  color: '#475569',
                  width: '32px',
                  height: '32px',
                  borderRadius: '9999px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  flexShrink: 0,
                }}
              >
                <X size={16} />
              </button>
            </div>

            {submitted ? (
              <div style={{ textAlign: 'center', padding: '18px 8px' }}>
                <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '48px', height: '48px', borderRadius: '9999px', background: '#DCFCE7', color: '#16A34A', marginBottom: '12px' }}>
                  <CheckCircle2 size={26} />
                </div>
                <p style={{ margin: '0 0 6px', fontWeight: 800, fontSize: '1rem' }}>
                  ご報告ありがとうございます！
                </p>
                <p style={{ margin: '0 0 18px', fontSize: '0.84rem', color: '#64748B', lineHeight: 1.6 }}>
                  運営チームへ通知しました。内容を確認の上、順次改善いたします。
                </p>
                <button
                  type="button"
                  onClick={handleClose}
                  style={{
                    padding: '10px 22px',
                    borderRadius: '9999px',
                    border: 'none',
                    background: '#0F172A',
                    color: '#FFFFFF',
                    fontSize: '0.88rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  閉じる
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <p style={{ margin: 0, fontSize: '0.8rem', color: '#64748B', lineHeight: 1.55 }}>
                  現在のページURLと画面サイズは自動で添えて送信されます。お気軽にご報告ください。
                </p>

                <div>
                  <div style={{ fontSize: '0.78rem', fontWeight: 800, color: '#334155', marginBottom: '6px' }}>
                    種別
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                    {CATEGORIES.map((c) => {
                      const active = category === c.key;
                      return (
                        <button
                          key={c.key}
                          type="button"
                          onClick={() => setCategory(c.key)}
                          aria-pressed={active}
                          style={{
                            border: `1.5px solid ${active ? service.color : '#CBD5E1'}`,
                            background: active ? service.bg : '#FFFFFF',
                            color: active ? service.color : '#475569',
                            borderRadius: '9999px',
                            padding: '5px 12px',
                            fontSize: '0.78rem',
                            fontWeight: active ? 800 : 600,
                            cursor: 'pointer',
                          }}
                        >
                          {c.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label htmlFor="bug-report-message" style={{ display: 'block', fontSize: '0.78rem', fontWeight: 800, color: '#334155', marginBottom: '5px' }}>
                    内容 <span style={{ color: '#DC2626' }}>*</span>
                  </label>
                  <textarea
                    id="bug-report-message"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="例：保存ボタンを押しても反応しない、表示が崩れている 等"
                    maxLength={1000}
                    rows={4}
                    required
                    style={{
                      width: '100%',
                      borderRadius: '11px',
                      border: '1.5px solid #CBD5E1',
                      padding: '10px 12px',
                      fontSize: '0.9rem',
                      color: '#0F172A',
                      resize: 'vertical',
                      fontFamily: 'inherit',
                    }}
                  />
                  <div style={{ textAlign: 'right', fontSize: '0.72rem', color: '#94A3B8', marginTop: '2px' }}>
                    {message.length} / 1000
                  </div>
                </div>

                <div>
                  <label htmlFor="bug-report-email" style={{ display: 'block', fontSize: '0.78rem', fontWeight: 800, color: '#334155', marginBottom: '5px' }}>
                    返信先メールアドレス <span style={{ fontWeight: 500, color: '#94A3B8' }}>（任意）</span>
                  </label>
                  <input
                    id="bug-report-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="返信が必要な場合のみご入力ください"
                    maxLength={160}
                    style={{
                      width: '100%',
                      borderRadius: '11px',
                      border: '1.5px solid #CBD5E1',
                      padding: '9px 12px',
                      fontSize: '0.88rem',
                      color: '#0F172A',
                      fontFamily: 'inherit',
                    }}
                  />
                </div>

                {/* ボット対策ハニーポット */}
                <div aria-hidden="true" style={{ position: 'absolute', left: '-9999px', width: '1px', height: '1px', overflow: 'hidden' }}>
                  <input
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={honeypot}
                    onChange={(e) => setHoneypot(e.target.value)}
                  />
                </div>

                {error && (
                  <div style={{ background: '#FEF2F2', border: '1px solid #FECACA', color: '#B91C1C', borderRadius: '10px', padding: '8px 12px', fontSize: '0.8rem', fontWeight: 700 }}>
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  style={{
                    width: '100%',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '7px',
                    padding: '11px 16px',
                    borderRadius: '12px',
                    border: 'none',
                    background: '#0F172A',
                    color: '#FFFFFF',
                    fontSize: '0.9rem',
                    fontWeight: 800,
                    cursor: submitting ? 'not-allowed' : 'pointer',
                    opacity: submitting ? 0.65 : 1,
                  }}
                >
                  {submitting ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      <span>送信中...</span>
                    </>
                  ) : (
                    <>
                      <Send size={15} />
                      <span>報告を送信する</span>
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
