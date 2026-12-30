import React, { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  Download,
  FileSpreadsheet,
  Info,
  Loader2,
  ShieldCheck,
  Upload,
  X,
} from 'lucide-react';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '../../data/moneyMasterData';
import { buildBankImportRows, downloadBankCsvTemplate, parseBankCsvBuffer } from '../../lib/bankCsvParser';
import { formatDateJp, formatYen } from '../../lib/moneyUtils';

const UNSUPPORTED_EXT_REGEX = /\.(xlsx|xls|xlsm|xlsb|pdf|numbers|ods|doc|docx|jpg|jpeg|png|heic|webp|zip)$/i;

export default function MoneyBankCsvModal({
  isOpen,
  org,
  fiscalYear,
  existingTransactions = [],
  onImport,
  onClose,
}) {
  const fileInputRef = useRef(null);
  const [dragging, setDragging] = useState(false);
  const [parsing, setParsing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [fileName, setFileName] = useState('');

  const [parsedMatrix, setParsedMatrix] = useState(null);
  const [headerRowIdx, setHeaderRowIdx] = useState(0);
  const [headers, setHeaders] = useState([]);
  const [mapping, setMapping] = useState({
    dateCol: -1,
    incomeCol: -1,
    expenseCol: -1,
    amountCol: -1,
    descCol: -1,
    memoCol: -1,
  });
  const [rows, setRows] = useState([]);
  const [typeFilter, setTypeFilter] = useState('income'); // 'income' | 'all' | 'expense'
  const [mappingOpen, setMappingOpen] = useState(false);
  const [fileMeta, setFileMeta] = useState({ encoding: '', delimiter: '' });

  const resetState = () => {
    setErrorMsg('');
    setFileName('');
    setParsedMatrix(null);
    setHeaderRowIdx(0);
    setHeaders([]);
    setRows([]);
    setTypeFilter('income');
    setMappingOpen(false);
    setFileMeta({ encoding: '', delimiter: '' });
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleClose = () => {
    if (submitting) return;
    resetState();
    onClose?.();
  };

  const processFile = async (file) => {
    if (!file) return;
    if (UNSUPPORTED_EXT_REGEX.test(file.name || '')) {
      setErrorMsg(
        'Excel（.xlsx / .xls）・PDF・画像などはそのまま読み込めません。銀行サイトから「CSV」形式でダウンロードするか、Excelで「CSV（コンマ区切り）」として保存してから選択してください。'
      );
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setErrorMsg('ファイルサイズは5MB以下にしてください。');
      return;
    }
    setParsing(true);
    setErrorMsg('');
    setFileName(file.name || 'bank.csv');
    try {
      const buffer = await file.arrayBuffer();
      const result = await parseBankCsvBuffer(buffer, existingTransactions);
      setParsedMatrix(result.matrix);
      setHeaderRowIdx(result.headerRowIdx);
      setHeaders(result.headers);
      setMapping(result.mapping);
      setRows(result.rows);
      setFileMeta({
        encoding: result.detectedEncoding || '',
        delimiter: result.delimiter || 'CSV',
      });
      if (result.rows.length === 0) {
        setMappingOpen(true);
        setErrorMsg('日付と金額の行を読み取れませんでした。自動で開いた「列の割り当てを調整する」から各列を選んでください。');
      } else {
        setMappingOpen(false);
        const hasIncome = result.rows.some((r) => r.tx_type === 'income');
        setTypeFilter(hasIncome ? 'income' : 'all');
      }
    } catch (err) {
      setErrorMsg(err?.message || 'CSVの読み込みに失敗しました。');
    } finally {
      setParsing(false);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer?.files?.[0];
    if (file) processFile(file);
  };

  const handleMappingChange = (key, rawValue) => {
    const idx = Number(rawValue);
    const nextMapping = { ...mapping, [key]: idx };
    setMapping(nextMapping);
    if (parsedMatrix) {
      const nextRows = buildBankImportRows(parsedMatrix, headerRowIdx, nextMapping, existingTransactions);
      setRows(nextRows);
      if (nextRows.length === 0) {
        setErrorMsg('この列割り当てでは有効な明細が見つかりません。他の列を選んでください。');
      } else {
        setErrorMsg('');
      }
    }
  };

  const visibleRows = useMemo(() => {
    if (typeFilter === 'all') return rows;
    return rows.filter((r) => r.tx_type === typeFilter);
  }, [rows, typeFilter]);

  const counts = useMemo(() => {
    const income = rows.filter((r) => r.tx_type === 'income').length;
    const expense = rows.filter((r) => r.tx_type === 'expense').length;
    const selectedVisible = visibleRows.filter((r) => r.selected).length;
    const duplicateCount = rows.filter((r) => r.isDuplicate).length;
    const corpCount = rows.filter((r) => r.corpWarning).length;
    return { income, expense, all: rows.length, selectedVisible, duplicateCount, corpCount };
  }, [rows, visibleRows]);

  const updateRow = (rowId, patch) => {
    setRows((prev) => prev.map((r) => (r.rowId === rowId ? { ...r, ...patch } : r)));
  };

  const toggleAllVisible = (checked) => {
    const visibleIds = new Set(visibleRows.map((r) => r.rowId));
    setRows((prev) => prev.map((r) => (visibleIds.has(r.rowId) ? { ...r, selected: checked } : r)));
  };

  const allVisibleChecked = visibleRows.length > 0 && visibleRows.every((r) => r.selected);

  const handleSubmit = async () => {
    const targetRows = visibleRows.filter((r) => r.selected);
    if (targetRows.length === 0) {
      setErrorMsg('登録する行にチェックを入れてください。');
      return;
    }
    setSubmitting(true);
    setErrorMsg('');
    try {
      await onImport(targetRows);
      resetState();
      onClose?.();
    } catch (err) {
      setErrorMsg(err?.message || '一括登録に失敗しました。時間をおいて再度お試しください。');
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="pm-modal-backdrop" role="presentation" onClick={handleClose}>
      <div
        className="pm-modal-card pm-modal-wide"
        role="dialog"
        aria-modal="true"
        aria-labelledby="pm-bank-csv-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="pm-modal-header">
          <div>
            <h2 id="pm-bank-csv-title" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
              <FileSpreadsheet size={20} color="#059669" />
              銀行CSV一括取込（{org?.name || `${fiscalYear}年分`}）
            </h2>
            <div className="pm-csv-subtitle">
              Mac・Windowsどちらの銀行CSV（Shift_JIS / UTF-8）にも対応。
            </div>
          </div>
          <button
            type="button"
            className="pm-icon-btn"
            onClick={handleClose}
            aria-label="閉じる"
            disabled={submitting}
          >
            <X size={18} />
          </button>
        </div>

        <div className="pm-csv-modal-body">
          {/* 安心注記 */}
          <div className="pm-csv-safe-note">
            <ShieldCheck size={16} color="#059669" style={{ flexShrink: 0 }} />
            <span>銀行CSVはブラウザ内のみで読み取られ、外部AIへは送信されません。</span>
          </div>

          {errorMsg && (
            <div className="pm-inline-alert is-error" role="alert">
              <AlertTriangle size={15} style={{ flexShrink: 0, marginTop: '2px' }} />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* ファイル選択／ドロップゾーン */}
          {!parsedMatrix ? (
            <>
              <div
                className={`pm-csv-dropzone ${dragging ? 'is-dragging' : ''}`}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    fileInputRef.current?.click();
                  }
                }}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".csv,text/csv,text/plain,.txt"
                  onChange={handleFileChange}
                  style={{ display: 'none' }}
                />
                {parsing ? (
                  <>
                    <Loader2 size={28} className="animate-spin" color="#059669" />
                    <strong>CSVを解析しています...</strong>
                  </>
                ) : (
                  <>
                    <Upload size={30} color="#059669" />
                    <strong>銀行の入出金明細CSVを選択、またはここにドロップ</strong>
                    <span>三菱UFJ・三井住友・みずほ・ゆうちょ・楽天・住信SBI・各地銀に対応</span>
                  </>
                )}
              </div>

              <div className="pm-csv-format-guide" aria-label="取り込めるファイル形式">
                <div className="pm-csv-format-head">
                  <Info size={16} color="#059669" style={{ flexShrink: 0 }} />
                  <strong>取り込める形式（かんたん確認）</strong>
                </div>
                <ul className="pm-csv-format-list">
                  <li>
                    <strong>ファイル：</strong>CSV形式（<code>.csv</code> / <code>.txt</code>、Shift_JIS・UTF-8・タブ区切り・Mac/Windows自動対応・5MBまで）
                  </li>
                  <li>
                    <strong>必要な3項目：</strong>①日付（例：<code>2026/05/12</code>・<code>R8/5/12</code>）、②入金 または 出金（金額）、③摘要（相手先・内容）
                  </li>
                  <li>
                    <strong>非対応：</strong>Excel（<code>.xlsx</code> / <code>.xls</code>）やPDFは不可。CSV形式で保存してご利用ください。
                  </li>
                </ul>
                <div className="pm-csv-format-actions">
                  <button
                    type="button"
                    className="pm-btn pm-btn-outline pm-btn-sm"
                    onClick={downloadBankCsvTemplate}
                  >
                    <Download size={14} /> 見本CSVをダウンロード
                  </button>
                  <span>※ 列順・見出し名が異なっても自動判定＆手動調整できます</span>
                </div>
              </div>
            </>
          ) : (
            <>
              {/* ファイル情報バー */}
              <div className="pm-csv-file-bar">
                <div className="pm-csv-file-info">
                  <FileSpreadsheet size={16} color="#059669" />
                  <strong>{fileName}</strong>
                  <span>
                    全{counts.all}件（入金 {counts.income} / 出金 {counts.expense}）
                    {fileMeta.encoding ? ` ・ ${fileMeta.delimiter} / ${fileMeta.encoding}` : ''}
                    {counts.duplicateCount > 0 ? ` ・ 重複 ${counts.duplicateCount}件を自動OFF` : ''}
                  </span>
                </div>
                <button
                  type="button"
                  className="pm-btn pm-btn-outline pm-btn-sm"
                  onClick={resetState}
                  disabled={submitting}
                >
                  別のCSVを選ぶ
                </button>
              </div>

              {/* 法人寄附注意サマリー */}
              {counts.corpCount > 0 && (
                <div className="pm-inline-alert is-error">
                  <AlertTriangle size={15} style={{ flexShrink: 0, marginTop: '2px' }} />
                  <span>
                    法人名義と思われる入金が <strong>{counts.corpCount}件</strong> 見つかりました。資金管理団体等は企業・法人からの寄附が原則禁止のため、登録前に必ず確認してください。
                  </span>
                </div>
              )}

              {/* フィルタタブ */}
              <div className="pm-csv-toolbar">
                <div className="pm-tabs" role="tablist" aria-label="表示種別">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={typeFilter === 'income'}
                    className={`pm-tab-btn ${typeFilter === 'income' ? 'is-active' : ''}`}
                    onClick={() => setTypeFilter('income')}
                  >
                    入金（収入）のみ ({counts.income})
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={typeFilter === 'all'}
                    className={`pm-tab-btn ${typeFilter === 'all' ? 'is-active' : ''}`}
                    onClick={() => setTypeFilter('all')}
                  >
                    すべて（入金＋出金） ({counts.all})
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={typeFilter === 'expense'}
                    className={`pm-tab-btn ${typeFilter === 'expense' ? 'is-active' : ''}`}
                    onClick={() => setTypeFilter('expense')}
                  >
                    出金（支出）のみ ({counts.expense})
                  </button>
                </div>

                <label className="pm-csv-checkall">
                  <input
                    type="checkbox"
                    checked={allVisibleChecked}
                    onChange={(e) => toggleAllVisible(e.target.checked)}
                    disabled={visibleRows.length === 0}
                  />
                  <span>表示中をすべて選択</span>
                </label>
              </div>

              {/* 列割り当て調整（折りたたみ・0件時は自動展開） */}
              <details
                className="pm-csv-mapping-details"
                open={mappingOpen}
                onToggle={(e) => setMappingOpen(e.currentTarget.open)}
              >
                <summary className="pm-csv-mapping-summary">
                  <span>列の割り当てを調整する（自動判定がずれた場合）</span>
                  <ChevronDown size={16} className="pm-csv-mapping-chevron" />
                </summary>
                <div className="pm-csv-mapping-grid">
                  {[
                    { key: 'dateCol', label: '日付列' },
                    { key: 'incomeCol', label: '入金（収入）列' },
                    { key: 'expenseCol', label: '出金（支出）列' },
                    { key: 'amountCol', label: '単一金額列（+/-）' },
                    { key: 'descCol', label: '摘要・相手先列' },
                    { key: 'memoCol', label: 'メモ・備考列' },
                  ].map((col) => (
                    <label key={col.key} className="pm-csv-map-field">
                      <span>{col.label}</span>
                      <select
                        className="pm-select"
                        value={mapping[col.key]}
                        onChange={(e) => handleMappingChange(col.key, e.target.value)}
                      >
                        <option value={-1}>（使用しない）</option>
                        {headers.map((h, idx) => (
                          <option key={`${col.key}-${idx}`} value={idx}>
                            {idx + 1}列目：{h || '(空)'}
                          </option>
                        ))}
                      </select>
                    </label>
                  ))}
                </div>
              </details>

              {/* プレビュー一覧 */}
              <div className="pm-csv-preview-wrap">
                {visibleRows.length === 0 ? (
                  <div className="pm-empty-state" style={{ padding: '2rem 1rem' }}>
                    該当する明細はありません。上のタブを切り替えてください。
                  </div>
                ) : (
                  <table className="pm-csv-table">
                    <thead>
                      <tr>
                        <th style={{ width: '36px' }}>取込</th>
                        <th>日付</th>
                        <th>種別</th>
                        <th className="num">金額</th>
                        <th>相手先</th>
                        <th>目的・内容</th>
                        <th>法定費目</th>
                      </tr>
                    </thead>
                    <tbody>
                      {visibleRows.map((row) => {
                        const cats = row.tx_type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
                        return (
                          <tr
                            key={row.rowId}
                            className={`${row.isDuplicate ? 'is-dup' : ''} ${row.corpWarning ? 'is-corp' : ''}`}
                          >
                            <td>
                              <input
                                type="checkbox"
                                checked={row.selected}
                                aria-label={`${row.counterparty_name || row.purpose}を取り込む`}
                                onChange={(e) => updateRow(row.rowId, { selected: e.target.checked })}
                              />
                            </td>
                            <td className="pm-csv-nowrap">{formatDateJp(row.tx_date)}</td>
                            <td className="pm-csv-nowrap">
                              <span className={`pm-badge ${row.tx_type === 'income' ? 'pm-badge-income' : 'pm-badge-expense'}`}>
                                {row.tx_type === 'income' ? '収入' : '支出'}
                              </span>
                            </td>
                            <td className="num pm-csv-nowrap">
                              <strong>{formatYen(row.amount)}</strong>
                            </td>
                            <td>
                              <input
                                type="text"
                                className="pm-input pm-csv-cell-input"
                                value={row.counterparty_name}
                                aria-label="相手先"
                                onChange={(e) => updateRow(row.rowId, { counterparty_name: e.target.value })}
                              />
                              <div className="pm-csv-row-badges">
                                {row.isDuplicate && <span className="pm-badge pm-badge-warn">登録済み（重複）</span>}
                                {row.corpWarning && <span className="pm-badge pm-badge-error">企業寄附NG確認</span>}
                              </div>
                            </td>
                            <td>
                              <input
                                type="text"
                                className="pm-input pm-csv-cell-input"
                                value={row.purpose}
                                aria-label="目的"
                                onChange={(e) => updateRow(row.rowId, { purpose: e.target.value })}
                              />
                            </td>
                            <td>
                              <select
                                className="pm-select pm-csv-cell-select"
                                value={row.category_code}
                                aria-label="法定費目"
                                onChange={(e) => updateRow(row.rowId, { category_code: e.target.value })}
                              >
                                {cats.map((c) => (
                                  <option key={c.code} value={c.code}>
                                    {c.label}
                                  </option>
                                ))}
                              </select>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                )}
              </div>

              <div className="pm-csv-foot-hint">
                ※ 個人寄附の住所・職業は、取り込み後に明細一覧の「編集」から追記できます（年間5万円超の場合に必須）。
              </div>
            </>
          )}
        </div>

        <div className="pm-csv-modal-footer">
          <button
            type="button"
            className="pm-btn pm-btn-outline"
            onClick={handleClose}
            disabled={submitting}
          >
            キャンセル
          </button>
          {parsedMatrix && (
            <button
              type="button"
              className="pm-btn pm-btn-primary"
              disabled={submitting || counts.selectedVisible === 0}
              onClick={handleSubmit}
            >
              {submitting ? (
                <>
                  <Loader2 size={16} className="animate-spin" /> 登録中...
                </>
              ) : (
                <>
                  <CheckCircle2 size={16} /> 選択した {counts.selectedVisible}件 を一括登録する
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
