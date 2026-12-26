import React from 'react';
import { Link } from 'react-router-dom';
import { buildPoliStepUtmUrl } from '../../lib/analytics';

/**
 * PoliReport 独立サービス専用フッター（StartFooter 準拠）
 */
export default function ReportFooter({ isApp = false }) {
  const anchorPrefix = isApp ? '/report' : '';
  const poliDashUrl = buildPoliStepUtmUrl('https://polidash.jp/', 'polireport_footer', 'polireport');
  const poliSideUrl = buildPoliStepUtmUrl('https://poliside.net/', 'polireport_footer', 'polireport');

  return (
    <footer className="ps-footer pm-no-print">
      <div className="ps-container ps-footer-inner">
        <div className="ps-footer-grid">
          <div className="ps-footer-col">
            <h3 className="ps-footer-heading">PoliReport</h3>
            <ul className="ps-footer-list">
              <li><a href={`${anchorPrefix}#demo`}>操作デモ</a></li>
              <li><a href={`${anchorPrefix}#soumu`}>総務省様式対応</a></li>
              <li><a href={`${anchorPrefix}#pricing`}>料金・比較</a></li>
              <li><a href={`${anchorPrefix}#faq`}>よくある質問</a></li>
              <li>
                <Link to="/auth?mode=register&from=report" className="ps-footer-accent">
                  3ヶ月無料で始める
                </Link>
              </li>
            </ul>
          </div>

          <div className="ps-footer-col">
            <h3 className="ps-footer-heading">収支報告お役立ちガイド</h3>
            <ul className="ps-footer-list">
              <li><a href="/guides/political-group-registration-steps-for-beginners">政治団体設立届の出し方</a></li>
              <li><a href="/guides/local-election-deposit-and-forfeiture-line-guide">供託金・公費負担ガイド</a></li>
              <li><a href="/guides/public-subsidy-election-car-poster-flyer-limits">公費負担の上限と手順</a></li>
              <li><a href="/guides/independent-newcomer-6month-activity-budget">半年の活動スケジュールと費用</a></li>
              <li><a href="/guides/">実践ガイド一覧</a></li>
            </ul>
          </div>

          <div className="ps-footer-col">
            <h3 className="ps-footer-heading">連携ツール</h3>
            <ul className="ps-footer-list">
              <li><Link to="/start">PoliStart（出馬手続き）</Link></li>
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
              <li><Link to="/auth?mode=login&from=report">ログイン</Link></li>
            </ul>
          </div>
        </div>

        <div className="ps-footer-bottom">
          <Link to="/report" aria-label="PoliReport ホーム" className="ps-footer-brand">
            <img
              src="/brand/polireport-logo-dark.svg?v=20261226d"
              alt="PoliReport"
              className="ps-footer-logo"
            />
          </Link>
          <div className="ps-footer-copy">
            &copy; {new Date().getFullYear()} PoliReport. All rights reserved.
          </div>
        </div>
      </div>
    </footer>
  );
}
