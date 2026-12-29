import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  X,
  Camera,
  Loader2,
  Sparkles,
  AlertTriangle,
  Trash2,
  Upload,
  Image as ImageIcon,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { buildPoliStepUtmUrl, trackEvent } from '../../lib/analytics';
import {
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  diagnoseExpenseQuick,
  evaluateTransactionAlerts,
  getComplianceTips,
} from '../../data/moneyMasterData';
import { compressReceiptImage, getTodayIso } from '../../lib/moneyUtils';

export default function MoneyTransactionModal({
  isOpen,
  mode = 'expense', // 'expense' | 'income'
  initialTx = null,
  org,
  fiscalYear,
  userId,
  allTransactions = [],
  onSave,
  onDelete,
  onClose,
}) {
  const cameraInputRef = useRef(null);
  const albumInputRef = useRef(null);
  const [txType, setTxType] = useState(mode);
  const [txDate, setTxDate] = useState(getTodayIso());
  const [amount, setAmount] = useState('');
  const [categoryCode, setCategoryCode] = useState('supplies');
  const [purpose, setPurpose] = useState('');
  const [counterpartyName, setCounterpartyName] = useState('');
  const [counterpartyAddress, setCounterpartyAddress] = useState('');
  const [counterpartyOccupation, setCounterpartyOccupation] = useState('');
  const [memo, setMemo] = useState('');
  const [receiptPath, setReceiptPath] = useState(null);
  const [pendingBlob, setPendingBlob] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [aiClassified, setAiClassified] = useState(false);
  const [aiReason, setAiReason] = useState('');
  const [aiWarnings, setAiWarnings] = useState([]);
  const [foreignConfirmed, setForeignConfirmed] = useState(false);
  const [aiStatusMsg, setAiStatusMsg] = useState('');
  const [ocrLoading, setOcrLoading] = useState(false);
  const [ocrQuota, setOcrQuota] = useState(null);
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen || !userId) return;
    let active = true;
    supabase
      .rpc('get_money_ocr_quota')
      .then(({ data, error: qErr }) => {
        if (!active || qErr || !data) return;
        setOcrQuota({
          used: Number(data.used ?? 0),
          limit: Number(data.limit ?? 10),
          remaining: Number(data.remaining ?? 10),
          usage_month: data.usage_month || '',
        });
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [isOpen, userId]);

  useEffect(() => {
    if (!isOpen) return;
    if (initialTx) {
      setTxType(initialTx.tx_type || 'expense');
      setTxDate(initialTx.tx_date || getTodayIso());
      setAmount(String(initialTx.amount || ''));
      setCategoryCode(
        initialTx.category_code || (initialTx.tx_type === 'income' ? 'donation_individual' : 'supplies')
      );
      setPurpose(initialTx.purpose || '');
      setCounterpartyName(initialTx.counterparty_name || '');
      setCounterpartyAddress(initialTx.counterparty_address || '');
      setCounterpartyOccupation(initialTx.counterparty_occupation || '');
      setMemo(initialTx.memo || '');
      setReceiptPath(initialTx.receipt_path || null);
      setAiClassified(Boolean(initialTx.ai_classified));
    } else {
      const nextType = mode === 'income' ? 'income' : 'expense';
      setTxType(nextType);
      setTxDate(getTodayIso());
      setAmount('');
      setCategoryCode(nextType === 'income' ? 'donation_individual' : 'supplies');
      setPurpose('');
      setCounterpartyName('');
      setCounterpartyAddress('');
      setCounterpartyOccupation('');
      setMemo('');
      setReceiptPath(null);
      setAiClassified(false);
    }
    setPendingBlob(null);
    setPreviewUrl('');
    setAiReason('');
    setAiWarnings([]);
    setForeignConfirmed(Boolean(initialTx));
    setAiStatusMsg('');
    setError('');

    if (initialTx?.receipt_path) {
      supabase.storage
        .from('money-receipts')
        .createSignedUrl(initialTx.receipt_path, 600)
        .then(({ data }) => {
          if (data?.signedUrl) setPreviewUrl(data.signedUrl);
        })
        .catch(() => {});
    }
  }, [isOpen, initialTx, mode]);

  useEffect(() => {
    return () => {
      if (previewUrl && previewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const liveAlerts = useMemo(() => {
    const parsedAmount = Math.max(0, Math.round(Number(amount || 0)));
    if (parsedAmount <= 0 && categoryCode !== 'donation_corp_alert') return [];
    const candidate = {
      id: initialTx?.id || '__draft__',
      tx_type: txType,
      category_code: categoryCode,
      amount: parsedAmount,
      fiscal_year: Number(txDate?.slice(0, 4) || fiscalYear),
      counterparty_name: counterpartyName,
      counterparty_address: counterpartyAddress,
      counterparty_occupation: counterpartyOccupation,
      receipt_path: pendingBlob ? '__pending__' : receiptPath,
    };
    const others = allTransactions.filter((t) => t.id !== initialTx?.id);
    return evaluateTransactionAlerts(candidate, org?.org_type, [...others, candidate]);
  }, [
    txType,
    categoryCode,
    amount,
    txDate,
    fiscalYear,
    counterpartyName,
    counterpartyAddress,
    counterpartyOccupation,
    receiptPath,
    pendingBlob,
    org?.org_type,
    allTransactions,
    initialTx?.id,
  ]);

  const localSuggestion = useMemo(() => {
    if (txType !== 'expense') return null;
    const trimmed = purpose.trim();
    if (trimmed.length < 2) return null;
    const res = diagnoseExpenseQuick({
      text: trimmed,
      amount: Number(amount || 0),
      orgType: org?.org_type,
    });
    if (!res?.category || res.category.code === 'other_expense') return null;
    if (res.category.code === categoryCode) return null;
    return res.category;
  }, [txType, purpose, amount, org?.org_type, categoryCode]);

  const counterpartySuggestions = useMemo(() => {
    const map = new Map();
    allTransactions.forEach((t) => {
      const name = String(t.counterparty_name || '').trim();
      if (!name) return;
      if (!map.has(name) || (!map.get(name) && t.counterparty_address)) {
        map.set(name, String(t.counterparty_address || '').trim());
      }
    });
    const q = counterpartyName.trim().toLowerCase();
    const list = Array.from(map.entries()).map(([name, address]) => ({ name, address }));
    if (!q) return list.slice(0, 4);
    return list
      .filter((item) => item.name.toLowerCase().includes(q) && item.name !== counterpartyName.trim())
      .slice(0, 4);
  }, [allTransactions, counterpartyName]);

  const complianceTips = useMemo(() => {
    return getComplianceTips({
      tx_type: txType,
      category_code: categoryCode,
    });
  }, [txType, categoryCode]);

  const needsForeignCheck =
    txType === 'income' && ['donation_individual', 'donation_group', 'party_income'].includes(categoryCode);

  const isQuotaExhausted = ocrQuota !== null && ocrQuota.remaining <= 0;
  const isStandardQuota = ocrQuota !== null && ocrQuota.limit >= 100;

  const handleStartCheckoutFromModal = async () => {
    setCheckoutLoading(true);
    setError('');
    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const accessToken = sessionData?.session?.access_token;
      if (!accessToken) {
        setError('決済手続きに進むには再ログインしてください。');
        return;
      }
      const res = await fetch('/api/stripe-checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
      });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok || !payload?.url) {
        setError(payload?.error || '決済画面の起動に失敗しました。');
        return;
      }
      trackEvent('money_checkout_start', { event_category: 'billing', source: 'ocr_quota_modal' });
      window.location.href = payload.url;
    } catch {
      setError('決済画面の起動に失敗しました。時間をおいて再度お試しください。');
    } finally {
      setCheckoutLoading(false);
    }
  };

  if (!isOpen) return null;

  const categories = txType === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  const handleTypeSwitch = (nextType) => {
    setTxType(nextType);
    setCategoryCode(nextType === 'income' ? 'donation_individual' : 'supplies');
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';
    setError('');
    setAiReason('');
    setAiWarnings([]);
    setAiStatusMsg('');
    setOcrLoading(true);

    try {
      const compressed = await compressReceiptImage(file, 1280, 0.8);
      if (previewUrl && previewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(previewUrl);
      }
      setPendingBlob(compressed.blob);
      setPreviewUrl(compressed.previewUrl);

      if (txType !== 'expense') {
        setOcrLoading(false);
        setAiStatusMsg('画像を添付しました（収入のためAI費目抽出はスキップしました）。');
        return;
      }

      if (isQuotaExhausted) {
        setOcrLoading(false);
        setAiStatusMsg(
          '画像を添付しました。今月のAI自動仕分け無料枠（10枚）に達しているため、手動入力または費目の自動候補をご利用ください。'
        );
        return;
      }

      const { data: sessionData } = await supabase.auth.getSession();
      const accessToken = sessionData?.session?.access_token;
      if (!accessToken) {
        setAiStatusMsg('画像を添付しました。AI読み取りを行うには再ログインしてください。');
        setOcrLoading(false);
        return;
      }

      const res = await fetch('/api/money-ocr', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          imageBase64: compressed.base64,
          mimeType: compressed.mimeType,
        }),
      });

      const payload = await res.json().catch(() => ({}));
      if (payload?.quota) {
        setOcrQuota({
          used: Number(payload.quota.used ?? 0),
          limit: Number(payload.quota.limit ?? 10),
          remaining: Number(payload.quota.remaining ?? 0),
          usage_month: payload.quota.usage_month || '',
        });
      }
      if (!res.ok) {
        trackEvent('money_ocr_scan', {
          event_category: 'ai_ocr',
          status: payload?.code === 'QUOTA_EXCEEDED' ? 'quota_exceeded' : payload?.code === 'RATE_LIMITED' ? 'rate_limited' : 'fallback_manual',
          error_code: payload?.code || String(res.status),
        });
        if (payload?.code === 'QUOTA_EXCEEDED') {
          setOcrQuota((prev) => ({
            used: payload?.quota?.used ?? prev?.limit ?? 10,
            limit: payload?.quota?.limit ?? prev?.limit ?? 10,
            remaining: 0,
            usage_month: payload?.quota?.usage_month || prev?.usage_month || '',
          }));
        }
        setAiStatusMsg(
          payload?.error || 'AI読み取りが利用できないため、画像を添付して手動入力モードへ切り替えました。'
        );
        return;
      }

      if (payload.tx_date) setTxDate(payload.tx_date);
      if (payload.amount > 0) setAmount(String(payload.amount));
      if (payload.counterparty_name) setCounterpartyName(payload.counterparty_name);
      if (payload.counterparty_address) setCounterpartyAddress(payload.counterparty_address);
      if (payload.category_code) setCategoryCode(payload.category_code);
      if (payload.purpose) setPurpose(payload.purpose);
      setAiClassified(true);
      setAiReason(payload.ai_reason || '領収書の内容から自動推定しました。内容を確認のうえ保存してください。');
      setAiWarnings(Array.isArray(payload.receipt_warnings) ? payload.receipt_warnings : []);
      setAiStatusMsg(`AI読み取り完了（精度: ${payload.confidence || 'medium'}）`);

      trackEvent('money_ocr_scan', {
        event_category: 'ai_ocr',
        status: 'success',
        category_code: payload.category_code || 'unknown',
        confidence: payload.confidence || 'medium',
      });
    } catch (err) {
      setError(err?.message || '画像の処理に失敗しました。');
    } finally {
      setOcrLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const parsedAmount = Math.round(Number(amount || 0));
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setError('金額は1円以上の整数で入力してください。');
      return;
    }
    if (!txDate) {
      setError('日付を入力してください。');
      return;
    }
    const parsedYear = Number(txDate.slice(0, 4));
    if (!Number.isFinite(parsedYear) || parsedYear < 2020 || parsedYear > 2100) {
      setError('日付の年は 2020年〜2100年 の範囲で入力してください。');
      return;
    }

    setSaving(true);
    setError('');
    try {
      let nextReceiptPath = receiptPath;
      let previousReceiptPath = null;
      if (pendingBlob && userId) {
        const fileUuid =
          typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
            ? crypto.randomUUID()
            : `${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
        const uploadPath = `${userId}/${fileUuid}.jpg`;
        const { error: uploadErr } = await supabase.storage
          .from('money-receipts')
          .upload(uploadPath, pendingBlob, {
            contentType: 'image/jpeg',
            upsert: false,
          });
        if (uploadErr) {
          throw new Error(`領収書画像のアップロードに失敗しました: ${uploadErr.message}`);
        }
        if (receiptPath && receiptPath !== uploadPath) {
          previousReceiptPath = receiptPath;
        }
        nextReceiptPath = uploadPath;
      }

      const txYear = parsedYear || fiscalYear;
      await onSave({
        id: initialTx?.id || undefined,
        org_id: org.id,
        fiscal_year: txYear,
        tx_type: txType,
        tx_date: txDate,
        amount: parsedAmount,
        category_code: categoryCode,
        purpose: purpose.trim(),
        counterparty_name: counterpartyName.trim(),
        counterparty_address: counterpartyAddress.trim(),
        counterparty_occupation: counterpartyOccupation.trim(),
        receipt_path: nextReceiptPath,
        ai_classified: aiClassified,
        memo: memo.trim(),
        _previousReceiptPath: previousReceiptPath,
      });

      trackEvent('money_tx_save', {
        event_category: 'engagement',
        tx_type: txType,
        category_code: categoryCode,
        ai_classified: aiClassified,
        has_receipt: Boolean(nextReceiptPath),
        is_edit: Boolean(initialTx),
      });
    } catch (err) {
      setError(err?.message || '収支明細の保存に失敗しました。');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteClick = async () => {
    if (!initialTx || !onDelete) return;
    if (!window.confirm('この収支明細を削除しますか？')) return;
    setSaving(true);
    try {
      await onDelete(initialTx);
    } catch (err) {
      setError(err?.message || '削除に失敗しました。');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="pm-modal-backdrop pm-no-print"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pm-tx-modal-title"
      onClick={onClose}
    >
      <div className="pm-modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="pm-modal-header">
          <h2 id="pm-tx-modal-title">
            {initialTx ? '収支明細を編集' : txType === 'income' ? '収入を登録' : '支出を登録（レシート撮影 / 手動）'}
          </h2>
          <button type="button" className="pm-icon-btn" onClick={onClose} aria-label="閉じる">
            <X size={18} />
          </button>
        </div>

        <div className="pm-tabs" style={{ marginBottom: '1rem' }}>
          <button
            type="button"
            className={`pm-tab-btn ${txType === 'expense' ? 'is-active' : ''}`}
            onClick={() => handleTypeSwitch('expense')}
          >
            支出
          </button>
          <button
            type="button"
            className={`pm-tab-btn ${txType === 'income' ? 'is-active' : ''}`}
            onClick={() => handleTypeSwitch('income')}
          >
            収入
          </button>
        </div>

        {/* レシート撮影 / 画像選択 */}
        <div className="pm-ocr-box" style={{ marginBottom: '1rem' }}>
          <input
            ref={cameraInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            style={{ display: 'none' }}
            onChange={handleFileChange}
          />
          <input
            ref={albumInputRef}
            type="file"
            accept="image/*"
            style={{ display: 'none' }}
            onChange={handleFileChange}
          />
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', justifyContent: 'center' }}>
            <button
              type="button"
              className="pm-btn pm-btn-primary pm-btn-sm"
              onClick={() => cameraInputRef.current?.click()}
              disabled={ocrLoading}
            >
              {ocrLoading ? (
                <>
                  <Loader2 size={15} className="animate-spin" /> AI読み取り中...
                </>
              ) : (
                <>
                  <Camera size={15} /> {previewUrl ? 'カメラで撮り直す' : 'カメラで撮影'}
                </>
              )}
            </button>
            <button
              type="button"
              className="pm-btn pm-btn-outline pm-btn-sm"
              onClick={() => albumInputRef.current?.click()}
              disabled={ocrLoading}
            >
              <ImageIcon size={15} /> 画像を選ぶ
            </button>
          </div>
          {txType === 'expense' && (
            <div style={{ fontSize: '0.76rem', color: isQuotaExhausted ? '#92400E' : '#065F46', marginTop: '0.45rem', fontWeight: 700 }}>
              <Sparkles size={13} style={{ verticalAlign: '-2px' }} />{' '}
              {ocrQuota
                ? isStandardQuota
                  ? `スタンダード枠：残り ${ocrQuota.remaining} / ${ocrQuota.limit}枚`
                  : `今月のAI自動仕分け無料枠：残り ${ocrQuota.remaining} / ${ocrQuota.limit}枚`
                : 'AIが費目・金額を自動入力（月10枚まで無料）'}
            </div>
          )}

          {txType === 'expense' && isQuotaExhausted && !isStandardQuota && (
            <div className="pm-inline-alert is-warning" style={{ marginTop: '0.65rem', textAlign: 'left' }}>
              <AlertTriangle size={15} style={{ flexShrink: 0, marginTop: '2px' }} />
              <div>
                今月のAI自動仕分け無料枠（10枚）に達しました。<strong>スタンダードプラン（申込時クレカ登録・初回90日間0円 → 4ヶ月目から月額980円税込／月100枚まで）</strong>なら期間内の解約で0円のままお試しいただけます。領収書画像の添付・手動登録・費目の自動候補は引き続き無料で無制限にご利用いただけます。
                <div style={{ marginTop: '0.45rem', display: 'flex', flexWrap: 'wrap', gap: '0.6rem', alignItems: 'center' }}>
                  <button
                    type="button"
                    className="pm-btn pm-btn-primary pm-btn-sm"
                    disabled={checkoutLoading}
                    onClick={handleStartCheckoutFromModal}
                  >
                    {checkoutLoading ? <Loader2 size={14} className="animate-spin" /> : null}
                    初回3ヶ月無料でスタンダード開始（クレカ登録）
                  </button>
                  <a
                    href={buildPoliStepUtmUrl('https://poliside.net/#pricing', 'report_modal_quota_poliside', 'polireport_app')}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ color: '#C2410C', fontWeight: 900, textDecoration: 'underline', fontSize: '0.78rem' }}
                  >
                    PoliSide込みプランを見る ↗
                  </a>
                </div>
              </div>
            </div>
          )}

          {txType === 'expense' && isQuotaExhausted && isStandardQuota && (
            <div className="pm-inline-alert is-warning" style={{ marginTop: '0.65rem', textAlign: 'left' }}>
              <AlertTriangle size={15} style={{ flexShrink: 0, marginTop: '2px' }} />
              <div>
                今月のスタンダードプランAI自動仕分け上限（{ocrQuota.limit}枚）に達しました。来月に枠がリセットされます。領収書画像の添付・手動登録・費目の自動候補は引き続き無制限にご利用いただけます。
              </div>
            </div>
          )}

          {aiStatusMsg && (
            <div style={{ fontSize: '0.78rem', color: '#065F46', marginTop: '0.55rem', fontWeight: 700 }}>
              {aiStatusMsg}
            </div>
          )}

          {aiReason && (
            <div className="pm-ai-reason">
              <strong>AI仕分け理由：</strong>{aiReason}
            </div>
          )}

          {aiWarnings.length > 0 && (
            <div className="pm-inline-alert is-warning" style={{ marginTop: '0.55rem', textAlign: 'left', flexDirection: 'column', gap: '0.25rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontWeight: 900 }}>
                <AlertTriangle size={14} style={{ flexShrink: 0 }} />
                <span>領収書の不備チェック（AI確認）</span>
              </div>
              <ul style={{ margin: 0, paddingLeft: '1.15rem', lineHeight: 1.55 }}>
                {aiWarnings.map((w, idx) => (
                  <li key={`${idx}-${w}`}>{w}</li>
                ))}
              </ul>
            </div>
          )}

          {previewUrl && (
            <div>
              <img src={previewUrl} alt="領収書プレビュー" className="pm-ocr-preview" />
              <div style={{ fontSize: '0.72rem', color: '#64748B', marginTop: '0.35rem' }}>
                <ImageIcon size={12} style={{ verticalAlign: '-2px', marginRight: '3px' }} />
                本人アカウントのみ閲覧できる安全な非公開領域に保管されます
              </div>
            </div>
          )}
        </div>

        <form onSubmit={handleSubmit} className="pm-form-stack">
          <div className="pm-form-row-2">
            <div className="pm-field">
              <label htmlFor="pm-tx-date">日付（必須）</label>
              <input
                id="pm-tx-date"
                type="date"
                className="pm-input"
                value={txDate}
                onChange={(e) => setTxDate(e.target.value)}
                required
              />
            </div>
            <div className="pm-field">
              <label htmlFor="pm-tx-amount">金額・円（必須）</label>
              <input
                id="pm-tx-amount"
                type="number"
                min="1"
                className="pm-input"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="例：1500"
                required
              />
            </div>
          </div>

          <div className="pm-field">
            <label htmlFor="pm-tx-category">法定費目（総務省様式準拠）</label>
            <select
              id="pm-tx-category"
              className="pm-select"
              value={categoryCode}
              onChange={(e) => setCategoryCode(e.target.value)}
            >
              {txType === 'expense' ? (
                <>
                  <optgroup label="I. 経常経費">
                    {categories
                      .filter((c) => c.groupCode === 'ordinary')
                      .map((c) => (
                        <option key={c.code} value={c.code}>{c.label}</option>
                      ))}
                  </optgroup>
                  <optgroup label="II. 政治活動費">
                    {categories
                      .filter((c) => c.groupCode === 'political')
                      .map((c) => (
                        <option key={c.code} value={c.code}>{c.label}</option>
                      ))}
                  </optgroup>
                </>
              ) : (
                categories.map((c) => (
                  <option key={c.code} value={c.code}>{c.label}</option>
                ))
              )}
            </select>
          </div>

          <div className="pm-field">
            <label htmlFor="pm-tx-purpose">{txType === 'income' ? '収入の内容・摘要' : '支出の目的（例：ガソリン代、ポスター印刷代）'}</label>
            <input
              id="pm-tx-purpose"
              type="text"
              className="pm-input"
              value={purpose}
              onChange={(e) => setPurpose(e.target.value)}
              placeholder={txType === 'income' ? '例：2026年分後援会会費' : '例：2連ポスター印刷代'}
            />
            {localSuggestion && (
              <div style={{ marginTop: '0.35rem', display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '0.75rem', color: '#065F46', fontWeight: 700 }}>
                  おすすめの費目候補：
                </span>
                <button
                  type="button"
                  onClick={() => setCategoryCode(localSuggestion.code)}
                  className="pm-preset-btn"
                  style={{ padding: '0.2rem 0.65rem', fontSize: '0.75rem', borderColor: '#6EE7B7', background: '#ECFDF5', color: '#065F46' }}
                >
                  「{localSuggestion.label}」を適用
                </button>
              </div>
            )}
          </div>

          <div className="pm-form-row-2">
            <div className="pm-field">
              <label htmlFor="pm-tx-name">{txType === 'income' ? '寄附者・支払元氏名' : '支払先名称'}</label>
              <input
                id="pm-tx-name"
                type="text"
                className="pm-input"
                value={counterpartyName}
                onChange={(e) => setCounterpartyName(e.target.value)}
                placeholder={txType === 'income' ? '例：山田 太郎' : '例：〇〇印刷株式会社'}
              />
              {counterpartySuggestions.length > 0 && (
                <div style={{ marginTop: '0.3rem', display: 'flex', flexWrap: 'wrap', gap: '0.35rem', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.7rem', color: '#64748B', fontWeight: 700 }}>過去の候補：</span>
                  {counterpartySuggestions.map((s) => (
                    <button
                      key={s.name}
                      type="button"
                      className="pm-preset-btn"
                      style={{ padding: '0.16rem 0.55rem', fontSize: '0.72rem' }}
                      onClick={() => {
                        setCounterpartyName(s.name);
                        if (s.address) setCounterpartyAddress(s.address);
                      }}
                    >
                      {s.name}
                    </button>
                  ))}
                </div>
              )}
            </div>
            {txType === 'income' && (categoryCode === 'donation_individual' || categoryCode === 'party_income') && (
              <div className="pm-field">
                <label htmlFor="pm-tx-occ">職業（5万円超の公開対象で必須）</label>
                <input
                  id="pm-tx-occ"
                  type="text"
                  className="pm-input"
                  value={counterpartyOccupation}
                  onChange={(e) => setCounterpartyOccupation(e.target.value)}
                  placeholder="例：会社員"
                />
              </div>
            )}
          </div>

          {txDate && Number(txDate.slice(0, 4)) !== Number(fiscalYear) && (
            <div className="pm-inline-alert is-warning">
              <AlertTriangle size={14} style={{ flexShrink: 0, marginTop: '1px' }} />
              <span>
                この日付は <strong>{txDate.slice(0, 4)}年分</strong> として登録されます（保存後に表示年度を自動切替します）。
              </span>
            </div>
          )}

          <div className="pm-field">
            <label htmlFor="pm-tx-memo">メモ（任意）</label>
            <input
              id="pm-tx-memo"
              type="text"
              className="pm-input"
              value={memo}
              onChange={(e) => setMemo(e.target.value)}
              placeholder="打合せ相手・按分根拠など"
            />
          </div>

          <div className="pm-field">
            <label htmlFor="pm-tx-addr">
              {txType === 'income' ? '住所（年5万円超の寄附・パーティー等で必要）' : '支払先住所（基準額以上の支出で必須）'}
            </label>
            <input
              id="pm-tx-addr"
              type="text"
              className="pm-input"
              value={counterpartyAddress}
              onChange={(e) => setCounterpartyAddress(e.target.value)}
              placeholder="例：愛媛県松山市〇〇町1-2-3"
            />
          </div>

          {needsForeignCheck && (
            <label
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: '0.5rem',
                padding: '0.65rem 0.8rem',
                borderRadius: '10px',
                background: foreignConfirmed ? '#ECFDF5' : '#FFFBEB',
                border: `1px solid ${foreignConfirmed ? '#A7F3D0' : '#FCD34D'}`,
                fontSize: '0.8rem',
                fontWeight: 700,
                color: foreignConfirmed ? '#065F46' : '#92400E',
                cursor: 'pointer',
              }}
            >
              <input
                type="checkbox"
                checked={foreignConfirmed}
                onChange={(e) => setForeignConfirmed(e.target.checked)}
                style={{ marginTop: '2px', flexShrink: 0 }}
              />
              <span>
                外国人・外国法人からの寄附／購入でないことを確認しました（政治資金規正法）
              </span>
            </label>
          )}

          {complianceTips.length > 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
              {complianceTips.map((tip) => (
                <div
                  key={tip.code}
                  style={{
                    fontSize: '0.76rem',
                    lineHeight: 1.5,
                    color: '#334155',
                    background: '#F1F5F9',
                    border: '1px solid #CBD5E1',
                    borderRadius: '10px',
                    padding: '0.5rem 0.75rem',
                  }}
                >
                  <strong>実務メモ：</strong>{tip.text}
                </div>
              ))}
            </div>
          )}

          {liveAlerts.length > 0 && (
            <div className="pm-tx-alerts" aria-live="polite">
              {liveAlerts.map((a) => (
                <div key={a.code} className={`pm-inline-alert is-${a.level}`}>
                  <AlertTriangle size={15} style={{ flexShrink: 0, marginTop: '1px' }} />
                  <span>{a.message}</span>
                </div>
              ))}
            </div>
          )}

          {error && (
            <div className="pm-inline-alert is-error" role="alert">
              {error}
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.6rem', marginTop: '0.4rem' }}>
            <div>
              {initialTx && onDelete && (
                <button
                  type="button"
                  className="pm-btn pm-btn-danger pm-btn-sm"
                  onClick={handleDeleteClick}
                  disabled={saving}
                >
                  <Trash2 size={14} /> 削除
                </button>
              )}
            </div>
            <div style={{ display: 'flex', gap: '0.55rem' }}>
              <button type="button" className="pm-btn pm-btn-outline" onClick={onClose} disabled={saving}>
                キャンセル
              </button>
              <button type="submit" className="pm-btn pm-btn-primary" disabled={saving || ocrLoading}>
                {saving ? <Loader2 size={16} className="animate-spin" /> : <Upload size={15} />}
                {initialTx ? '変更を保存' : '登録する'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
