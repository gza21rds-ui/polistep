import React, { useState, useEffect } from 'react';
import { X, Loader2 } from 'lucide-react';
import { ORG_TYPES } from '../../data/moneyMasterData';

const YEAR_OPTIONS = [2025, 2026, 2027, 2028];

export default function MoneyOrgSetupModal({
  isOpen,
  initialOrg = null,
  onSave,
  onClose,
  canClose = true,
}) {
  const [name, setName] = useState('');
  const [orgType, setOrgType] = useState('fund_management');
  const [fiscalYear, setFiscalYear] = useState(2026);
  const [carryoverAmount, setCarryoverAmount] = useState('0');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setName(initialOrg?.name || '');
    setOrgType(initialOrg?.org_type || 'fund_management');
    setFiscalYear(Number(initialOrg?.fiscal_year || 2026));
    setCarryoverAmount(String(initialOrg?.carryover_amount ?? 0));
    setError('');
  }, [isOpen, initialOrg]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      setError('政治団体名を入力してください。');
      return;
    }
    const parsedCarry = Math.max(0, Math.round(Number(carryoverAmount || 0)));
    if (!Number.isFinite(parsedCarry)) {
      setError('前年からの繰越額は0以上の数値で入力してください。');
      return;
    }

    setSaving(true);
    setError('');
    try {
      await onSave({
        name: trimmedName,
        org_type: orgType,
        fiscal_year: Number(fiscalYear),
        carryover_amount: parsedCarry,
      });
    } catch (err) {
      setError(err?.message || '団体設定の保存に失敗しました。');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="pm-modal-backdrop pm-no-print"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pm-org-modal-title"
      onClick={() => canClose && onClose?.()}
    >
      <div className="pm-modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="pm-modal-header">
          <h2 id="pm-org-modal-title">
            {initialOrg ? '政治団体の設定を変更' : '政治団体の初期設定（30秒）'}
          </h2>
          {canClose && (
            <button type="button" className="pm-icon-btn" onClick={onClose} aria-label="閉じる">
              <X size={18} />
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="pm-form-stack">
          <div className="pm-field">
            <label htmlFor="pm-org-name">政治団体名（必須）</label>
            <input
              id="pm-org-name"
              type="text"
              className="pm-input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="例：〇〇太郎後援会／〇〇太郎政治経済研究会"
              required
            />
          </div>

          <div className="pm-field">
            <label>団体区分（後からいつでも変更できます）</label>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {ORG_TYPES.map((t) => (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setOrgType(t.key)}
                  className={`pm-org-pill ${orgType === t.key ? 'is-active' : ''}`}
                >
                  <strong>{t.label}</strong>
                  <span>{t.ruleBadge}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="pm-form-row-2">
            <div className="pm-field">
              <label htmlFor="pm-org-year">対象年度</label>
              <select
                id="pm-org-year"
                className="pm-select"
                value={fiscalYear}
                onChange={(e) => setFiscalYear(Number(e.target.value))}
              >
                {YEAR_OPTIONS.map((y) => (
                  <option key={y} value={y}>{y}年分</option>
                ))}
              </select>
            </div>
            <div className="pm-field">
              <label htmlFor="pm-org-carry">前年からの繰越額（円）</label>
              <input
                id="pm-org-carry"
                type="number"
                min="0"
                className="pm-input"
                value={carryoverAmount}
                onChange={(e) => setCarryoverAmount(e.target.value)}
                placeholder="0"
              />
            </div>
          </div>

          {error && (
            <div className="pm-inline-alert is-error" role="alert">
              {error}
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem', marginTop: '0.4rem' }}>
            {canClose && (
              <button type="button" className="pm-btn pm-btn-outline" onClick={onClose} disabled={saving}>
                キャンセル
              </button>
            )}
            <button type="submit" className="pm-btn pm-btn-primary" disabled={saving}>
              {saving && <Loader2 size={16} className="animate-spin" />}
              {initialOrg ? '設定を保存する' : '設定して記帳を始める'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
