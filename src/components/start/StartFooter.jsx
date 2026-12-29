import React from 'react';
import { Link } from 'react-router-dom';
import { buildPoliStepUtmUrl } from '../../lib/analytics';

/**
 * PoliStart 独立サービス専用フッター
 * PoliStart ロゴ・独自ナビゲーションで構成し、他サービスは姉妹サービス列に整理する。
 */
export default function StartFooter() {
  const poliDashUrl = buildPoliStepUtmUrl('https://polidash.jp/', 'polistart_footer', 'polistart');
  const poliSideUrl = buildPoliStepUtmUrl('https://poliside.net/', 'polistart_footer', 'polistart');

  return (
    <footer className="ps-footer">
      <div className="ps-container ps-footer-inner">
        <div className="ps-footer-grid">
          <div className="ps-footer-col">
            <h3 className="ps-footer-heading">PoliStart</h3>
            <ul className="ps-footer-list">
              <li><a href="#how-to-use">使い方</a></li>
              <li><a href="#start-nav-tool">やることリスト</a></li>
              <li><a href="#ecosystem">姉妹ツール</a></li>
              <li><a href="#faq">よくある質問</a></li>
              <li>
                <Link to="/auth?mode=register&from=start" className="ps-footer-accent">
                  無料で進捗を保存
                </Link>
              </li>
            </ul>
          </div>

          <div className="ps-footer-col">
            <h3 className="ps-footer-heading">出馬準備ガイド</h3>
            <ul className="ps-footer-list">
              <li><a href="/guides/political-group-registration-steps-for-beginners">政治団体設立届の出し方</a></li>
              <li><a href="/guides/pre-election-activity-legal-checklist">事前運動違反チェック</a></li>
              <li><a href="/guides/local-election-deposit-and-forfeiture-line-guide">供託金・没収ライン解説</a></li>
              <li><a href="/guides/public-subsidy-election-car-poster-flyer-limits">公費負担の上限と手順</a></li>
              <li><a href="/guides/side-job-company-employee-election-preparation">会社員の出馬準備</a></li>
              <li><a href="/guides/">実践ガイド一覧</a></li>
            </ul>
          </div>

          <div className="ps-footer-col">
            <h3 className="ps-footer-heading">連携ツール（姉妹サービス）</h3>
            <ul className="ps-footer-list">
              <li><Link to="/report">PoliReport（収支報告書）</Link></li>
              <li><Link to="/">PoliStep（活動マップ）</Link></li>
              <li>
                <a href={poliDashUrl} target="_blank" rel="noopener noreferrer">
                  PoliDash（ポスター管理）
                </a>
              </li>
              <li>
                <a href={poliSideUrl} target="_blank" rel="noopener noreferrer">
                  PoliSide（伴走支援・HP）
                </a>
              </li>
            </ul>
          </div>

          <div className="ps-footer-col">
            <h3 className="ps-footer-heading">運営・法務</h3>
            <ul className="ps-footer-list">
              <li><Link to="/terms">利用規約</Link></li>
              <li><Link to="/privacy">プライバシーポリシー</Link></li>
              <li><Link to="/legal">特定商取引法に基づく表記</Link></li>
              <li><Link to="/auth?mode=login&from=start">ログイン</Link></li>
            </ul>
          </div>
        </div>

        <div className="ps-footer-bottom">
          <Link to="/start" aria-label="PoliStart ホーム" className="ps-footer-brand">
            <img
              src="/brand/polistart-logo-dark.svg?v=20261226d"
              alt="PoliStart"
              className="ps-footer-logo"
            />
          </Link>
          <div className="ps-footer-copy">
            &copy; {new Date().getFullYear()} PoliStart. All rights reserved.
          </div>
        </div>
      </div>
    </footer>
  );
}
