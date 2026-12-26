import React from 'react';
import { Link } from 'react-router-dom';
import { Check, Minus, X, ArrowRight, ChevronDown, ShieldCheck, Rocket } from 'lucide-react';
import SeoPageLayout from './common/SeoPageLayout';

const COMPARISON_ROWS = [
  {
    item: '初期費用・月額料金',
    polistep: { badge: 'ok', text: '完全0円', sub: '2027統一選 応援中' },
    paid: { badge: 'warn', text: '月4,000円〜', sub: '年額数万円〜' },
    gmap: { badge: 'ok', text: '0円', sub: '基本機能' },
    paper: { badge: 'warn', text: '数千円〜数万円', sub: '住宅地図・印刷代' },
  },
  {
    item: '始めやすさ',
    polistep: { badge: 'ok', text: '30秒で即開始', sub: 'クレカ不要' },
    paid: { badge: 'ng', text: '資料請求・審査', sub: '導入まで数日〜' },
    gmap: { badge: 'ok', text: 'すぐ作成可', sub: '初期設定は手動' },
    paper: { badge: 'warn', text: '購入・コピー作業', sub: '準備に手間あり' },
  },
  {
    item: 'スタッフ共有',
    polistep: { badge: 'ok', text: 'LINE URLのみ', sub: '登録・アプリ不要' },
    paid: { badge: 'warn', text: 'アカウント発行', sub: '人数課金の場合あり' },
    gmap: { badge: 'warn', text: 'Googleログイン', sub: '共有設定が複雑' },
    paper: { badge: 'ng', text: '手渡し・回収', sub: '転記作業が発生' },
  },
  {
    item: '重複訪問・配布の防止',
    polistep: { badge: 'ok', text: 'リアルタイム反映', sub: '同じ家への重複ゼロ' },
    paid: { badge: 'ok', text: '対応あり', sub: '更新ラグの場合あり' },
    gmap: { badge: 'warn', text: '手動更新', sub: '同時編集で競合しやすい' },
    paper: { badge: 'ng', text: '防ぎにくい', sub: '集約するまで不明' },
  },
  {
    item: '駅頭ビラ枚数・対話メモ',
    polistep: { badge: 'ok', text: '3秒で記録', sub: '枚数＋メモ＋場所' },
    paid: { badge: 'ok', text: '詳細入力可', sub: '名簿入力が中心' },
    gmap: { badge: 'warn', text: 'メモのみ', sub: '枚数集計は不可' },
    paper: { badge: 'warn', text: '手書きメモ', sub: '後から集計が必要' },
  },
  {
    item: '目標票数からの1日目安逆算',
    polistep: { badge: 'ok', text: '自動逆算', sub: '稼働スタイル別' },
    paid: { badge: 'ng', text: '非対応が多い', sub: '別途Excel管理' },
    gmap: { badge: 'ng', text: '非対応', sub: '—' },
    paper: { badge: 'ng', text: '非対応', sub: '手計算・Excel' },
  },
  {
    item: '30秒SNS日報画像生成',
    polistep: { badge: 'ok', text: 'ワンタップ生成', sub: '写真合成にも対応' },
    paid: { badge: 'ng', text: '非対応', sub: '別途画像作成' },
    gmap: { badge: 'ng', text: '非対応', sub: '—' },
    paper: { badge: 'ng', text: '非対応', sub: '—' },
  },
  {
    item: '出馬手続き・収支報告書',
    polistep: { badge: 'ok', text: '無料連携', sub: 'PoliStart / PoliReport' },
    paid: { badge: 'warn', text: '別ソフト契約', sub: '追加費用あり' },
    gmap: { badge: 'ng', text: '非対応', sub: '—' },
    paper: { badge: 'ng', text: '手作業管理', sub: '—' },
  },
];

function StatusMark({ badge }) {
  if (badge === 'ok') {
    return (
      <span className="cmp-mark ok" aria-label="対応">
        <Check size={13} strokeWidth={3} />
      </span>
    );
  }
  if (badge === 'warn') {
    return (
      <span className="cmp-mark warn" aria-label="条件付き">
        <Minus size={13} strokeWidth={3} />
      </span>
    );
  }
  return (
    <span className="cmp-mark ng" aria-label="非対応">
      <X size={13} strokeWidth={3} />
    </span>
  );
}

export default function ComparePage() {
  return (
    <SeoPageLayout activePath="/compare">
      <section className="seo-hero">
        <div className="seo-container">
          <span className="pd-eyebrow sky">COMPARISON</span>
          <h1 className="seo-h1">
            紙地図・有料ソフトと
            <br />
            <span className="text-gradient-animated">ひと目で比較</span>。
          </h1>
          <p className="seo-lead">
            「高い事務所向けソフトはまだ早い」「紙の住宅地図だと集計と共有が追いつかない」そんな方のために、現場目線で4つのやり方を正直に比べました。
          </p>
          <div className="seo-hero-links">
            <Link to="/touitsu-2027" className="seo-inline-pill">
              <Rocket size={14} /> 2027年統一地方選の準備まとめを見る
            </Link>
            <Link to="/security" className="seo-inline-pill">
              <ShieldCheck size={14} /> 安全設計・情報保護を確認する
            </Link>
          </div>
        </div>
      </section>

      <section className="pd-section pd-bg-warm">
        <div className="seo-container">
          <div className="pd-section-head">
            <span className="pd-eyebrow orange">TABLE</span>
            <h2>4つの活動管理方法の比較表</h2>
          </div>

          {/* PC向け比較テーブル */}
          <div className="cmp-table-wrap">
            <table className="cmp-table">
              <thead>
                <tr>
                  <th className="cmp-col-item">比較項目</th>
                  <th className="cmp-col-polistep">
                    <span className="cmp-rec-badge">おすすめ</span>
                    <div>PoliStep</div>
                  </th>
                  <th>有料の後援会<br />管理ソフト（月4,000円〜）</th>
                  <th>Google<br />マイマップ</th>
                  <th>紙の住宅地図<br />・Excel</th>
                </tr>
              </thead>
              <tbody>
                {COMPARISON_ROWS.map((row) => (
                  <tr key={row.item}>
                    <th scope="row">{row.item}</th>
                    <td className="cmp-col-polistep">
                      <div className="cmp-cell">
                        <StatusMark badge={row.polistep.badge} />
                        <div>
                          <strong>{row.polistep.text}</strong>
                          <span>{row.polistep.sub}</span>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div className="cmp-cell">
                        <StatusMark badge={row.paid.badge} />
                        <div>
                          <strong>{row.paid.text}</strong>
                          <span>{row.paid.sub}</span>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div className="cmp-cell">
                        <StatusMark badge={row.gmap.badge} />
                        <div>
                          <strong>{row.gmap.text}</strong>
                          <span>{row.gmap.sub}</span>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div className="cmp-cell">
                        <StatusMark badge={row.paper.badge} />
                        <div>
                          <strong>{row.paper.text}</strong>
                          <span>{row.paper.sub}</span>
                        </div>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* スマホ向けカード比較 */}
          <div className="cmp-mobile-cards">
            {COMPARISON_ROWS.map((row) => (
              <div key={row.item} className="cmp-m-card">
                <div className="cmp-m-title">{row.item}</div>
                <div className="cmp-m-grid">
                  <div className="cmp-m-item is-polistep">
                    <span className="cmp-m-label">PoliStep</span>
                    <div className="cmp-m-val">
                      <StatusMark badge={row.polistep.badge} />
                      <strong>{row.polistep.text}</strong>
                    </div>
                    <small>{row.polistep.sub}</small>
                  </div>
                  <div className="cmp-m-item">
                    <span className="cmp-m-label">有料ソフト</span>
                    <div className="cmp-m-val">
                      <StatusMark badge={row.paid.badge} />
                      <strong>{row.paid.text}</strong>
                    </div>
                    <small>{row.paid.sub}</small>
                  </div>
                  <div className="cmp-m-item">
                    <span className="cmp-m-label">Googleマイマップ</span>
                    <div className="cmp-m-val">
                      <StatusMark badge={row.gmap.badge} />
                      <strong>{row.gmap.text}</strong>
                    </div>
                    <small>{row.gmap.sub}</small>
                  </div>
                  <div className="cmp-m-item">
                    <span className="cmp-m-label">紙地図・Excel</span>
                    <div className="cmp-m-val">
                      <StatusMark badge={row.paper.badge} />
                      <strong>{row.paper.text}</strong>
                    </div>
                    <small>{row.paper.sub}</small>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <p className="cmp-footnote">
            ※ 有料の後援会管理ソフトは一般的な月額制クラウドサービスの傾向をもとに整理しています。紙の住宅地図の併用や大規模事務所のDM印刷などは目的に合わせてお選びください。
          </p>
        </div>
      </section>

      <section className="pd-section pd-bg-white">
        <div className="seo-container">
          <div className="pd-section-head">
            <span className="pd-eyebrow sky">FIT CHECK</span>
            <h2>どちらが合うか、正直に整理しました</h2>
          </div>

          <div className="seo-two-col">
            <div className="seo-fit-card recommended">
              <span className="seo-fit-badge sky">PoliStep が向いている方</span>
              <h3>現場の動きと目標逆算を、まず0円で回したい陣営</h3>
              <ul className="seo-check-list">
                <li><Check size={16} color="#0284C7" /> 2027年統一地方選挙に向けた新人・少人数陣営</li>
                <li><Check size={16} color="#0284C7" /> 会社員や子育てと両立し、平日・土日の配分を決めたい方</li>
                <li><Check size={16} color="#0284C7" /> 駅頭ビラ枚数・対話メモ・SNS日報をスマホ1台で完結したい方</li>
                <li><Check size={16} color="#0284C7" /> ボランティアにアプリ登録を頼まず、LINE URLだけで共有したい方</li>
              </ul>
              <Link to="/auth?mode=register" className="btn-primary tap-scale seo-fit-cta">
                無料で使ってみる <ArrowRight size={16} />
              </Link>
            </div>

            <div className="seo-fit-card neutral">
              <span className="seo-fit-badge slate">有料の事務所ソフトが向いている方</span>
              <h3>専属秘書が複数いて、紙DM・名簿台帳が中心の事務所</h3>
              <ul className="seo-check-list">
                <li><Minus size={16} color="#64748B" /> 数千件〜数万件の紙DM・はがきの縦書き宛名印刷が主業務</li>
                <li><Minus size={16} color="#64748B" /> 祝電・弔電テンプレートや事務所内の電話受付記録が必須</li>
                <li><Minus size={16} color="#64748B" /> 名刺のスキャンOCR・来訪カード管理を秘書チームで運用</li>
                <li><Minus size={16} color="#64748B" /> 政務活動費や事務所予算で月額費用を確保できる現職事務所</li>
              </ul>
              <div className="seo-fit-note">
                ※ 大規模事務所でも「駅頭・ポスティングの現場共有だけ PoliStep を併用する」使い方も可能です。
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="pd-section pd-bg-warm">
        <div className="seo-container-narrow">
          <div className="pd-section-head">
            <span className="pd-eyebrow sky">FAQ</span>
            <h2>比較でよくある質問</h2>
          </div>

          <div className="seo-faq-stack">
            {[
              {
                q: 'Googleマイマップから乗り換えるメリットは何ですか？',
                a: 'マイマップは「同じ家へ同時に行ったときの重複防止」「駅頭ビラ枚数の集計」「目標からの1日目安の逆算」「SNS日報画像の生成」ができません。PoliStepなら日々の活動から報告まで1画面でつながります。',
              },
              {
                q: '今使っている紙の住宅地図やExcelと併用できますか？',
                a: 'はい。現場で回る際の記録・スタッフ共有だけPoliStepを使い、後からCSVで出力して手元のExcelへ取り込むことも可能です。',
              },
              {
                q: '本当に途中で高額な費用が発生しませんか？',
                a: '2027年統一地方選挙応援キャンペーン中は、基本機能をすべて完全0円・クレジットカード登録不要でご利用いただけます。勝手に課金されることはありません。',
              },
            ].map((item, idx) => (
              <details key={idx} className="faq-accordion">
                <summary className="faq-accordion-summary">
                  <span className="faq-accordion-q">
                    <span className="faq-q-mark">Q</span>
                    <span>{item.q}</span>
                  </span>
                  <ChevronDown size={17} className="faq-chevron" />
                </summary>
                <div className="faq-accordion-body">{item.a}</div>
              </details>
            ))}
          </div>
        </div>
      </section>
    </SeoPageLayout>
  );
}
