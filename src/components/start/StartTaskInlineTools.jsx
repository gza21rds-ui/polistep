import React, { useState } from 'react';
import {
  Calculator,
  Car,
  FileImage,
  FileText,
  AlertTriangle,
  FileCheck2,
  Check,
  Copy,
  ClipboardCheck,
  Mail,
  Info,
  ArrowRight,
  ChevronDown,
  Sparkles,
  BookOpen,
  MinusCircle,
  RotateCcw,
} from 'lucide-react';
import {
  calculatePublicSubsidy,
  calculateForfeitureLine,
  FILING_DOCUMENTS,
  SENKAN_QUESTIONS_TEMPLATE,
  getElectionType,
} from '../../data/startMasterData';
import AnimatedNumber from './AnimatedNumber';

/**
 * 該当タスク行の右端に表示する小さなツール案内ピル定義
 */
const INLINE_TOOL_META = {
  senkan_briefing_schedule: { badge: '質問メモあり', icon: 'note' },
  vendor_quotes_subsidy: { badge: '公費試算あり', icon: 'calc' },
  deposit_payment: { badge: '返還ライン試算', icon: 'calc' },
  filing_four_docs: { badge: '4点セット確認', icon: 'docs' },
  flyer_seal_and_postcard: { badge: '上限枚数を見る', icon: 'note' },
  campaign_expense_report: { badge: '提出書類確認', icon: 'docs' },
};

export function getTaskInlineToolMeta(taskKey) {
  return INLINE_TOOL_META[taskKey] || null;
}

function getDocBadgeClass(badgeType) {
  if (badgeType === 'required') return 'is-required';
  if (badgeType === 'recommended') return 'is-recommended';
  return 'is-optional';
}

/**
 * 1. 公費負担（選挙公営）インライン試算ツール（vendor_quotes_subsidy 内）
 */
function InlineSubsidyCalculator({ profile, onProfileChange }) {
  const subsidy = calculatePublicSubsidy({
    electionType: profile.election_type,
    posterBoardsCount: profile.poster_boards_count,
    carContractType: profile.car_contract_type,
  });
  const spec = subsidy.spec;

  return (
    <div className="ps-inline-tool sky">
      <div className="ps-inline-money-head">
        <img
          src="/start_money.jpg"
          alt="公費負担のイメージ"
          className="ps-inline-money-thumb"
          loading="lazy"
        />
        <div>
          <div className="ps-inline-tool__title">
            <Calculator size={16} color="#0284C7" />
            <span>公費負担（選挙公営）上限シミュレーター</span>
          </div>
          <p className="ps-inline-tool__sub">
            契約方式と掲示場数を変えると、その場で上限目安が再計算されます。
          </p>
        </div>
      </div>

      <div className="ps-inline-intro-tip sky">
        <span>
          <strong>はじめての方へ：</strong>実は<strong>選挙カー・ポスター・ビラ</strong>は税金から補助が出ます！（上限額・自治体条例の適用あり）
        </span>
        <a href="/guides/public-subsidy-election-car-poster-flyer-limits" className="ps-inline-tip-link">
          <BookOpen size={12} /> 仕組みを読む →
        </a>
      </div>

      <div className="ps-contract-pills" role="radiogroup" aria-label="選挙カーの契約方式" style={{ marginBottom: '0.75rem' }}>
        {[
          { id: 'hire', title: 'ハイヤー方式', sub: '64,500円/日（一括）' },
          { id: 'individual', title: '個別契約方式', sub: '最大36,300円/日' },
          { id: 'none', title: '選挙カーなし', sub: '徒歩・自転車' },
        ].map((opt) => (
          <button
            key={opt.id}
            type="button"
            className={`ps-contract-btn ${profile.car_contract_type === opt.id ? 'is-active' : ''}`}
            onClick={() => onProfileChange({ car_contract_type: opt.id })}
          >
            <strong>{opt.title}</strong>
            <span>{opt.sub}</span>
          </button>
        ))}
      </div>

      <div className="ps-inline-boards-row">
        <label htmlFor="ps-inline-boards">ポスター掲示場数（目安）</label>
        <input
          id="ps-inline-boards"
          type="number"
          min="0"
          max="20000"
          className="ps-input"
          style={{ width: '120px', padding: '0.4rem 0.6rem', fontSize: '0.84rem' }}
          value={profile.poster_boards_count}
          onChange={(e) => onProfileChange({ poster_boards_count: Number(e.target.value) || 0 })}
        />
        <span style={{ fontSize: '0.76rem', color: '#64748B', fontWeight: 700 }}>箇所</span>
      </div>

      <div className="ps-breakdown-list" style={{ marginTop: '0.65rem' }}>
        <div className="ps-breakdown-row">
          <div>
            <div className="ps-breakdown-row__name" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              <Car size={14} color="#0284C7" /> 選挙運動用自動車（{subsidy.days}日間）
            </div>
            {subsidy.carBreakdown.map((item, idx) => (
              <div key={idx} className="ps-breakdown-row__formula">
                {item.label}：{item.formula}
              </div>
            ))}
          </div>
          <div className="ps-breakdown-row__amt">
            ¥<AnimatedNumber value={subsidy.carTotal} />
          </div>
        </div>

        <div className="ps-breakdown-row">
          <div>
            <div className="ps-breakdown-row__name" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              <FileImage size={14} color="#EA580C" /> 選挙ポスター作成（{subsidy.boards.toLocaleString()}箇所）
            </div>
            <div className="ps-breakdown-row__formula">
              1枚上限 {subsidy.posterUnitPrice.toLocaleString()}円 × {subsidy.boards.toLocaleString()}枚
            </div>
          </div>
          <div className="ps-breakdown-row__amt">
            ¥<AnimatedNumber value={subsidy.posterTotal} />
          </div>
        </div>

        <div className="ps-breakdown-row">
          <div>
            <div className="ps-breakdown-row__name" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              <FileText size={14} color="#7C3AED" /> 選挙運動用ビラ作成（上限 {subsidy.flyerCount.toLocaleString()}枚）
            </div>
            <div className="ps-breakdown-row__formula">
              単価上限 8.38円/枚・{spec.flyerLimitNote}
            </div>
          </div>
          <div className="ps-breakdown-row__amt">
            ¥<AnimatedNumber value={subsidy.flyerTotal} />
          </div>
        </div>
      </div>

      <div className="ps-total-box" style={{ marginTop: '0.7rem', padding: '0.75rem 0.95rem' }}>
        <div>
          <div style={{ fontSize: '0.75rem', fontWeight: 800, color: '#0369A1' }}>
            公費負担 上限合計（国の標準基準・令和7年6月改正）
          </div>
          <div style={{ fontSize: '0.7rem', color: '#0C4A6E' }}>
            ※自治体から契約業者へ直接支払われます
          </div>
        </div>
        <div style={{ fontSize: '1.35rem', fontWeight: 900, color: '#0C4A6E' }}>
          最大 ¥<AnimatedNumber value={subsidy.grandTotal} />
        </div>
      </div>

      <div className="ps-inline-note">
        <strong>ご注意（自治体差・最新ルール）：</strong>
        公費負担の制度有無（特に町村は任意導入）や上限単価は<strong>各自治体の条例</strong>で決まります。また2026年1月施行の改正により、ポスターは<strong>長さ42cm×幅40cm以内</strong>、選挙カーは<strong>定員10人以下・総重量3.5t未満</strong>に統一され、ポスターには候補者氏名の見やすい表示と品位保持（営業宣伝禁止）が義務付けられています。
      </div>

      <div style={{ marginTop: '0.65rem', display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
        <a href="/simulator" className="ps-action-btn primary" style={{ fontSize: '0.76rem', padding: '0.42rem 0.78rem' }}>
          1日の活動ノルマも試算する <ArrowRight size={13} />
        </a>
      </div>
    </div>
  );
}

/**
 * 2. 供託金＆返還ライン（没収点）インライン試算ツール（deposit_payment 内）
 */
function InlineDepositCalculator({ profile, onProfileChange }) {
  const spec = getElectionType(profile.election_type);
  const forfeiture = calculateForfeitureLine({
    electionType: profile.election_type,
    validVotes: profile.estimated_valid_votes,
    seatCount: profile.seat_count,
  });

  return (
    <div className="ps-inline-tool orange">
      <div className="ps-inline-tool__title" style={{ marginBottom: '0.55rem' }}>
        <AlertTriangle size={16} color="#DC2626" />
        <span>供託金が戻ってくるライン（没収点）試算</span>
      </div>

      <div className="ps-inline-intro-tip orange">
        <span>
          <strong>供託金とは：</strong>一時的に預けるお金で、下の目安ライン以上の得票で全額戻ってきます。
        </span>
        <a href="/guides/local-election-deposit-and-forfeiture-line-guide" className="ps-inline-tip-link">
          <BookOpen size={12} /> 返還まで読む →
        </a>
      </div>

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          background: '#FFFFFF',
          border: '1px solid #FED7AA',
          borderRadius: '10px',
          padding: '0.55rem 0.8rem',
          marginBottom: '0.65rem',
        }}
      >
        <span style={{ fontSize: '0.8rem', fontWeight: 800, color: '#334155' }}>
          {spec.shortLabel}の法定供託金
        </span>
        <strong style={{ fontSize: '1.15rem', fontWeight: 900, color: '#0F172A' }}>
          <AnimatedNumber value={spec.deposit / 10000} />万円
        </strong>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: spec.category === 'assembly' ? '1fr 1fr' : '1fr', gap: '0.55rem', marginBottom: '0.65rem' }}>
        <div className="ps-field">
          <label htmlFor="ps-dep-votes">前回の有効投票総数（目安）</label>
          <input
            id="ps-dep-votes"
            type="number"
            min="100"
            step="500"
            className="ps-input"
            style={{ padding: '0.45rem 0.65rem', fontSize: '0.84rem' }}
            value={profile.estimated_valid_votes || ''}
            onChange={(e) => onProfileChange({ estimated_valid_votes: Number(e.target.value) || 0 })}
          />
        </div>
        {spec.category === 'assembly' && (
          <div className="ps-field">
            <label htmlFor="ps-dep-seats">議員定数（名）</label>
            <input
              id="ps-dep-seats"
              type="number"
              min="1"
              max="200"
              className="ps-input"
              style={{ padding: '0.45rem 0.65rem', fontSize: '0.84rem' }}
              value={profile.seat_count || ''}
              onChange={(e) => onProfileChange({ seat_count: Number(e.target.value) || 1 })}
            />
          </div>
        )}
      </div>

      {forfeiture && (
        <div className="ps-alert-box" style={{ padding: '0.7rem 0.85rem', fontSize: '0.79rem' }}>
          <strong>
            目安ライン：{forfeiture.lineVotes.toLocaleString()} 票以上なら返還＆公費適用
          </strong>
          <div>計算式：{forfeiture.formulaText}</div>
          <div style={{ marginTop: '0.2rem' }}>
            これを下回ると供託金 {(spec.deposit / 10000).toLocaleString()}万円は没収され、公費負担も全額自己負担になります。
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * 3. 立候補届出「必須4点セット」＋条件付き書類インラインチェック（filing_four_docs 内）
 */
function InlineFilingDocsChecklist({ taskStates, onToggleTask }) {
  const requiredGroup = FILING_DOCUMENTS[0];
  const conditionalGroup = FILING_DOCUMENTS[1];
  const reqDone = requiredGroup.items.filter((item) => taskStates[item.key]?.status === 'done').length;
  const activeCondItems = conditionalGroup.items.filter((item) => taskStates[item.key]?.status !== 'not_applicable');
  const skippedCondItems = conditionalGroup.items.filter((item) => taskStates[item.key]?.status === 'not_applicable');
  const condDone = activeCondItems.filter((item) => taskStates[item.key]?.status === 'done').length;

  return (
    <div className="ps-inline-tool emerald">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '0.55rem' }}>
        <div className="ps-inline-tool__title">
          <FileCheck2 size={16} color="#DC2626" />
          <span>立候補届出「必須4点セット」チェック</span>
        </div>
        <span
          className="ps-pill"
          style={{
            background: reqDone === requiredGroup.items.length ? '#D1FAE5' : '#FEF2F2',
            color: reqDone === requiredGroup.items.length ? '#065F46' : '#B91C1C',
          }}
        >
          {reqDone === requiredGroup.items.length ? (
            <>
              <Sparkles size={11} /> 4点コンプリート！
            </>
          ) : (
            `${reqDone} / ${requiredGroup.items.length} 準備済`
          )}
        </span>
      </div>

      <div className="ps-inline-doc-list">
        {requiredGroup.items.map((item) => {
          const isDone = taskStates[item.key]?.status === 'done';
          return (
            <div key={item.key} className={`ps-doc-item is-req-card ${isDone ? 'is-done' : ''}`} style={{ padding: '0.62rem 0.75rem', marginBottom: 0 }}>
              <button
                type="button"
                className={`ps-check-btn ${isDone ? 'is-done' : ''}`}
                style={{ width: '22px', height: '22px' }}
                onClick={() => onToggleTask(item.key, isDone ? 'todo' : 'done')}
                aria-label={`${item.name}を${isDone ? '未完了に戻す' : '準備済みにする'}`}
              >
                {isDone && <Check size={13} strokeWidth={3} />}
              </button>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '0.35rem' }}>
                  <span className="ps-req-pill mini is-required">全員必須</span>
                  <span
                    style={{
                      fontSize: '0.84rem',
                      fontWeight: 800,
                      color: isDone ? '#64748B' : '#0F172A',
                      textDecoration: isDone ? 'line-through' : 'none',
                    }}
                  >
                    {item.name}
                  </span>
                </div>
                <div style={{ fontSize: '0.72rem', color: '#0369A1', fontWeight: 700, marginTop: '0.15rem' }}>
                  窓口：{item.where}
                </div>
                <div style={{ fontSize: '0.73rem', color: '#475569', marginTop: '0.1rem' }}>
                  {item.note}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* 条件付き・任意書類は折りたたみ */}
      <details className="ps-inline-sub-accordion">
        <summary>
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap' }}>
            <span className="ps-req-pill mini is-optional">該当者のみ</span>
            <span>その他の届出書類を確認する（{condDone}/{activeCondItems.length}）</span>
          </span>
          <ChevronDown size={15} color="#64748B" />
        </summary>
        <div className="ps-inline-doc-list" style={{ paddingTop: '0.55rem' }}>
          {activeCondItems.map((item) => {
            const isDone = taskStates[item.key]?.status === 'done';
            const isOptionalDoc = item.badgeType !== 'required';
            return (
              <div
                key={item.key}
                className={`ps-doc-item ${item.badgeType === 'required' ? 'is-req-card' : 'is-opt-card'} ${isDone ? 'is-done' : ''}`}
                style={{ padding: '0.58rem 0.72rem', marginBottom: 0 }}
              >
                <button
                  type="button"
                  className={`ps-check-btn ${isDone ? 'is-done' : ''}`}
                  style={{ width: '21px', height: '21px' }}
                  onClick={() => onToggleTask(item.key, isDone ? 'todo' : 'done')}
                  aria-label={`${item.name}を${isDone ? '未完了に戻す' : '準備済みにする'}`}
                >
                  {isDone && <Check size={12} strokeWidth={3} />}
                </button>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.35rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '0.35rem' }}>
                      <span className={`ps-req-pill mini ${getDocBadgeClass(item.badgeType)}`}>
                        {item.badge || '任意'}
                      </span>
                      <span style={{ fontSize: '0.82rem', fontWeight: 800, color: isDone ? '#64748B' : '#0F172A', textDecoration: isDone ? 'line-through' : 'none' }}>
                        {item.name}
                      </span>
                    </div>
                    {isOptionalDoc && (
                      <button
                        type="button"
                        className="ps-skip-btn"
                        onClick={() => onToggleTask(item.key, 'not_applicable')}
                        title="この書類は提出しない（対象外にする）"
                      >
                        <MinusCircle size={11} />
                        <span>やらない</span>
                      </button>
                    )}
                  </div>
                  <div style={{ fontSize: '0.72rem', color: '#475569', marginTop: '0.12rem' }}>
                    {item.where}／{item.note}
                  </div>
                </div>
              </div>
            );
          })}

          {skippedCondItems.length > 0 && (
            <div className="ps-skipped-box inline">
              <div style={{ fontSize: '0.72rem', fontWeight: 800, color: '#64748B', marginBottom: '0.35rem' }}>
                やらない（対象外）にした書類（{skippedCondItems.length}件）
              </div>
              {skippedCondItems.map((item) => (
                <div key={item.key} className="ps-skipped-item">
                  <span>{item.name}</span>
                  <button
                    type="button"
                    className="ps-restore-btn"
                    onClick={() => onToggleTask(item.key, 'todo')}
                  >
                    <RotateCcw size={11} /> 元に戻す
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </details>
    </div>
  );
}

/**
 * 4. 選管への質問メモ ワンクリックコピー（senkan_briefing_schedule 内）
 */
function InlineSenkanQuestions() {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(SENKAN_QUESTIONS_TEMPLATE);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = SENKAN_QUESTIONS_TEMPLATE;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

  return (
    <div className="ps-inline-tool slate">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.5rem' }}>
        <div className="ps-inline-tool__title">
          <Info size={16} color="#EA580C" />
          <span>選管に電話・訪問するときにそのまま使える質問メモ</span>
        </div>
        <button type="button" onClick={handleCopy} className="ps-action-btn primary" style={{ padding: '0.38rem 0.72rem', fontSize: '0.75rem' }}>
          {copied ? (
            <>
              <ClipboardCheck size={13} /> コピーしました！
            </>
          ) : (
            <>
              <Copy size={13} /> メモをコピー
            </>
          )}
        </button>
      </div>
      <pre className="ps-template-box" style={{ padding: '0.8rem 0.95rem', fontSize: '0.74rem' }}>
        {SENKAN_QUESTIONS_TEMPLATE}
      </pre>
    </div>
  );
}

/**
 * 5. ハガキ・法定ビラの上限枚数カード（flyer_seal_and_postcard 内）
 */
function InlineFlyerPostcardLimits({ electionType }) {
  const spec = getElectionType(electionType);
  return (
    <div className="ps-inline-tool sky">
      <div className="ps-inline-tool__title" style={{ marginBottom: '0.55rem' }}>
        <Mail size={16} color="#7C3AED" />
        <span>{spec.shortLabel}の配れる枚数上限</span>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.55rem' }}>
        <div className="ps-breakdown-row" style={{ background: '#FFFFFF' }}>
          <div>
            <div className="ps-breakdown-row__name" style={{ fontSize: '0.8rem' }}>選挙用ハガキ</div>
            <div className="ps-breakdown-row__formula">「選挙用」表示で郵送料無料</div>
          </div>
          <div className="ps-breakdown-row__amt">{spec.postcardLimit.toLocaleString()}枚</div>
        </div>
        <div className="ps-breakdown-row" style={{ background: '#FFFFFF' }}>
          <div>
            <div className="ps-breakdown-row__name" style={{ fontSize: '0.8rem' }}>法定ビラ（証紙貼付）</div>
            <div className="ps-breakdown-row__formula">ポスティング不可</div>
          </div>
          <div className="ps-breakdown-row__amt">{spec.flyerLimit.toLocaleString()}枚</div>
        </div>
      </div>
    </div>
  );
}

/**
 * 6. 選挙後に提出する書類チェック（campaign_expense_report 内）
 */
function InlineAfterDocsChecklist({ taskStates, onToggleTask }) {
  const afterGroup = FILING_DOCUMENTS[2];
  return (
    <div className="ps-inline-tool emerald">
      <div className="ps-inline-tool__title" style={{ marginBottom: '0.5rem' }}>
        <FileCheck2 size={16} color="#059669" />
        <span>選挙後に提出する書類チェック</span>
      </div>
      <div className="ps-inline-doc-list">
        {afterGroup.items.map((item) => {
          const isDone = taskStates[item.key]?.status === 'done';
          return (
            <div
              key={item.key}
              className={`ps-doc-item ${item.badgeType === 'required' ? 'is-req-card' : 'is-opt-card'} ${isDone ? 'is-done' : ''}`}
              style={{ padding: '0.6rem 0.72rem', marginBottom: 0 }}
            >
              <button
                type="button"
                className={`ps-check-btn ${isDone ? 'is-done' : ''}`}
                style={{ width: '21px', height: '21px' }}
                onClick={() => onToggleTask(item.key, isDone ? 'todo' : 'done')}
                aria-label={`${item.name}を${isDone ? '未完了に戻す' : '準備済みにする'}`}
              >
                {isDone && <Check size={12} strokeWidth={3} />}
              </button>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '0.35rem' }}>
                  <span className={`ps-req-pill mini ${getDocBadgeClass(item.badgeType)}`}>
                    {item.badge || '任意'}
                  </span>
                  <span style={{ fontSize: '0.82rem', fontWeight: 800, color: isDone ? '#64748B' : '#0F172A', textDecoration: isDone ? 'line-through' : 'none' }}>
                    {item.name}
                  </span>
                </div>
                <div style={{ fontSize: '0.72rem', color: '#475569', marginTop: '0.12rem' }}>
                  {item.where}／{item.note}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/**
 * タスクキーに応じて、展開された深い階層へインラインサポートツールを差し込む
 */
export default function StartTaskInlineTool({ taskKey, profile, taskStates, onProfileChange, onToggleTask }) {
  if (taskKey === 'vendor_quotes_subsidy') {
    return <InlineSubsidyCalculator profile={profile} onProfileChange={onProfileChange} />;
  }
  if (taskKey === 'deposit_payment') {
    return <InlineDepositCalculator profile={profile} onProfileChange={onProfileChange} />;
  }
  if (taskKey === 'filing_four_docs') {
    return <InlineFilingDocsChecklist taskStates={taskStates} onToggleTask={onToggleTask} />;
  }
  if (taskKey === 'senkan_briefing_schedule') {
    return <InlineSenkanQuestions />;
  }
  if (taskKey === 'flyer_seal_and_postcard') {
    return <InlineFlyerPostcardLimits electionType={profile.election_type} />;
  }
  if (taskKey === 'campaign_expense_report') {
    return <InlineAfterDocsChecklist taskStates={taskStates} onToggleTask={onToggleTask} />;
  }
  return null;
}
