import React, { useEffect, useMemo, useState } from 'react';
import { Printer, AlertTriangle, ImageOff } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { trackEvent } from '../../lib/analytics';
import {
  getCategoryMeta,
  getOrgTypeMeta,
  isReceiptDetailRequired,
} from '../../data/moneyMasterData';
import { formatDateJp, formatYen } from '../../lib/moneyUtils';

export default function MoneyReceiptPrintView({ org, fiscalYear, transactions = [] }) {
  const [signedUrls, setSignedUrls] = useState({});
  const [loadingUrls, setLoadingUrls] = useState(false);

  const orgMeta = getOrgTypeMeta(org?.org_type);

  // 基準額以上の支出、または「その他の政治団体」なら画像がある全支出を対象
  const targetReceipts = useMemo(
    () =>
      transactions
        .filter((tx) => {
          if (tx.tx_type !== 'expense') return false;
          if (orgMeta.receiptThreshold === null) {
            return Boolean(tx.receipt_path);
          }
          return isReceiptDetailRequired(tx, org?.org_type);
        })
        .sort((a, b) => String(a.tx_date || '').localeCompare(String(b.tx_date || ''))),
    [transactions, orgMeta.receiptThreshold, org?.org_type]
  );

  const receiptPathsKey = useMemo(
    () => targetReceipts.map((t) => t.receipt_path || '').filter(Boolean).join('|'),
    [targetReceipts]
  );

  useEffect(() => {
    let active = true;
    const paths = receiptPathsKey ? receiptPathsKey.split('|') : [];
    if (paths.length === 0) {
      return undefined;
    }

    (async () => {
      setLoadingUrls(true);
      try {
        const nextMap = {};
        const { data, error } = await supabase.storage
          .from('money-receipts')
          .createSignedUrls(paths, 1800);
        if (!error && Array.isArray(data)) {
          data.forEach((item) => {
            if (item?.path && item?.signedUrl) {
              nextMap[item.path] = item.signedUrl;
            }
          });
        }
        if (active) setSignedUrls(nextMap);
      } catch {
        // ignore signed url errors
      } finally {
        if (active) setLoadingUrls(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [receiptPathsKey]);

  const handlePrint = () => {
    trackEvent('money_print_receipts', {
      event_category: 'export',
      org_type: org?.org_type,
      fiscal_year: fiscalYear,
      count: targetReceipts.length,
    });
    window.print();
  };

  return (
    <div className="pm-panel">
      <div className="pm-print-header-bar pm-no-print">
        <div>
          <h2 style={{ fontSize: '1.05rem', fontWeight: 900, margin: '0 0 0.25rem' }}>
            領収書写し A4台紙印刷ビュー（{targetReceipts.length}件）
          </h2>
          <p style={{ fontSize: '0.82rem', color: '#475569', margin: 0 }}>
            {orgMeta.receiptThreshold
              ? `${orgMeta.shortLabel}基準（${orgMeta.receiptThreshold.toLocaleString()}円以上・人件費除く）の支出を自動抽出しています。`
              : 'その他の政治団体は原則総額記載のみですが、保存済みの領収書画像を一覧印刷できます。'}
          </p>
        </div>
        <button
          type="button"
          className="pm-btn pm-btn-primary pm-btn-sm"
          onClick={handlePrint}
          disabled={targetReceipts.length === 0 || loadingUrls}
        >
          <Printer size={15} /> A4で印刷 / PDF保存
        </button>
      </div>

      {/* 印刷時のみ表示される見出し */}
      <div className="pm-print-sheet-header">
        <strong>領収書等の写し貼付台紙（{fiscalYear}年分）</strong>
        <div style={{ fontSize: '9.5pt', marginTop: '2mm' }}>
          団体名：{org?.name || ''} ／ 区分：{orgMeta.label} ／ 対象件数：{targetReceipts.length}件
        </div>
      </div>

      {targetReceipts.length === 0 ? (
        <div className="pm-empty-state">
          <Printer size={34} color="#94A3B8" />
          <h3>印刷対象の領収書がありません</h3>
          <p style={{ fontSize: '0.86rem', margin: 0 }}>
            {orgMeta.receiptThreshold
              ? `${orgMeta.receiptThreshold.toLocaleString()}円以上の支出（人件費除く）を登録すると、ここに自動で整列されます。`
              : '領収書画像を添付した支出を登録すると、ここに台紙形式で一覧表示されます。'}
          </p>
        </div>
      ) : (
        <div className="pm-print-grid">
          {targetReceipts.map((tx, idx) => {
            const cat = getCategoryMeta(tx.tx_type, tx.category_code);
            const imgUrl = tx.receipt_path ? signedUrls[tx.receipt_path] : '';
            return (
              <div key={tx.id} className="pm-print-card">
                <div className="pm-print-card-meta">
                  <div>
                    <span className="pm-print-card-num">No.{idx + 1}</span>
                    <strong>{cat.label}</strong>
                    <span style={{ float: 'right', fontWeight: 900 }}>{formatYen(tx.amount)}</span>
                  </div>
                  <div style={{ marginTop: '0.2rem' }}>
                    日付：{formatDateJp(tx.tx_date)} ／ 目的：{tx.purpose || '（未入力）'}
                  </div>
                  <div>
                    支払先：{tx.counterparty_name || '（未入力）'}
                    {tx.counterparty_address ? `（${tx.counterparty_address}）` : '（住所未入力）'}
                  </div>
                </div>
                <div className="pm-print-card-img-wrap">
                  {imgUrl ? (
                    <img src={imgUrl} alt={`領収書 No.${idx + 1}`} />
                  ) : tx.receipt_path ? (
                    <div style={{ fontSize: '0.8rem', color: '#64748B', padding: '1rem' }}>
                      画像を読み込み中...
                    </div>
                  ) : (
                    <div style={{ fontSize: '0.8rem', color: '#92400E', padding: '1rem', textAlign: 'center' }}>
                      <ImageOff size={22} style={{ marginBottom: '0.3rem' }} />
                      <div>
                        <AlertTriangle size={12} style={{ verticalAlign: '-1px', marginRight: '3px' }} />
                        領収書画像が未添付です
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
