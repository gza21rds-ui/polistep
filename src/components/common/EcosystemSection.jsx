import React from 'react';
import { CheckCircle2, MapPin, MessageCircle, Pin, ReceiptText, Rocket } from 'lucide-react';
import { buildPoliStepUtmUrl, trackEvent } from '../../lib/analytics';

/**
 * PoliStart 式の「連携ツール（写真付き3カード）＋ 統一・大型 PoliSide バナー」
 * 各カードのクリック先は全5サービス一覧ページ（https://poliside.net/services#<key>）へ遷移
 */
export default function EcosystemSection({ activeApp = 'polistep' }) {
  const allCards = [
    {
      key: 'polistart',
      href: buildPoliStepUtmUrl('https://poliside.net/services#polistart', `${activeApp}_eco_polistart`, activeApp),
      img: '/start_roadmap.jpg',
      alt: 'PoliStart 出馬手続きナビ',
      badge: '完全0円 · 出馬手続き',
      badgeColor: '#5B4AE6',
      icon: Rocket,
      title: 'PoliStart',
      desc: '供託金・公費負担上限・必要書類＆逆算スケジュールを一括管理。',
      cta: 'PoliStartの詳細を見る →',
    },
    {
      key: 'polistep',
      href: buildPoliStepUtmUrl('https://poliside.net/services#polistep', `${activeApp}_eco_polistep`, activeApp),
      img: '/auth_visual_modern.jpg',
      alt: 'PoliStep 政治活動マップ',
      badge: '完全0円 · 活動マップ',
      badgeColor: '#2563EB',
      icon: MapPin,
      title: 'PoliStep',
      desc: '地域訪問・駅頭・対話ログをスマホ地図に記録＆30秒SNS日報生成。',
      cta: 'PoliStepの詳細を見る →',
    },
    {
      key: 'polireport',
      href: buildPoliStepUtmUrl('https://poliside.net/services#polireport', `${activeApp}_eco_polireport`, activeApp),
      img: '/money_hero_visual.jpg',
      alt: 'PoliReport 政治資金収支報告書サポート',
      badge: '3ヶ月0円 · 収支報告書',
      badgeColor: '#109B6B',
      icon: ReceiptText,
      title: 'PoliReport',
      desc: 'レシート撮影で法定13費目へ自動仕分け＆総務省様式CSV・A4台紙出力。',
      cta: 'PoliReportの詳細を見る →',
    },
    {
      key: 'polidash',
      href: buildPoliStepUtmUrl('https://poliside.net/services#polidash', `${activeApp}_eco_polidash`, activeApp),
      img: '/ecosystem_polidash.jpg',
      alt: 'PoliDash ポスター管理',
      badge: 'CP中0円 · ポスター管理',
      badgeColor: '#1AA7EC',
      icon: Pin,
      title: 'PoliDash',
      desc: '掲示板の一括地図化・AI最短ルート生成・スタッフ共有で初日完了。',
      cta: 'PoliDashの詳細を見る →',
    },
  ].filter((c) => c.key !== activeApp);

  return (
    <section className="eco-section" aria-label="連携ツール・伴走支援">
      <div className="eco-inner">
        <div className="eco-head">
          <span className="eco-eyebrow">ECOSYSTEM · 1 ACCOUNT</span>
          <h2>同じアカウントで、準備・活動・収支までひとつに。</h2>
          <p>
            出馬手続き・駅頭・ポスター貼り・領収書整理まで、1つのアカウントでシームレスに連携できます。{' '}
            <a
              href={buildPoliStepUtmUrl('https://poliside.net/services', `${activeApp}_eco_all_services`, activeApp)}
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: '#EA580C', fontWeight: 800, textDecoration: 'none', whiteSpace: 'nowrap' }}
            >
              全5サービス一覧を見る ↗
            </a>
          </p>
        </div>

        <div className="eco-grid-3">
          {allCards.map((card) => {
            const Icon = card.icon;
            return (
              <a
                key={card.key}
                href={card.href}
                target="_blank"
                rel="noopener noreferrer"
                className="eco-card"
                onClick={() => trackEvent('ecosystem_outbound_click', { target_product: card.key, cta_location: `${activeApp}_eco_${card.key}` })}
              >
                <div className="eco-card-thumb">
                  <img src={card.img} alt={card.alt} loading="lazy" decoding="async" />
                  <span className="eco-card-badge" style={{ background: card.badgeColor }}>
                    {card.badge}
                  </span>
                </div>
                <div className="eco-card-body">
                  <h3>
                    <Icon size={16} color={card.badgeColor} />
                    <span>{card.title}</span>
                  </h3>
                  <p>{card.desc}</p>
                  <span className="eco-card-link" style={{ color: card.badgeColor }}>
                    {card.cta}
                  </span>
                </div>
              </a>
            );
          })}
        </div>

        {/* 統一・大型 PoliSide 伴走サポートバナー */}
        <div className="eco-poliside-banner">
          <div className="eco-poliside-media">
            <img src="/ecosystem_poliside.jpg" alt="PoliSide 伴走サポート・候補者HP制作のイメージ" loading="lazy" decoding="async" />
          </div>

          <div className="eco-poliside-content">
            <div className="eco-poliside-badge">
              <MessageCircle size={14} />
              <span>PoliSide（ポリサイド）伴走サポート・候補者HP制作</span>
            </div>
            <h3>「やることが多すぎて不安…」と感じたら、プロと壁打ちしませんか？</h3>
            <p className="eco-poliside-lead">
              手続きの進め方、チラシや選挙公報の言葉選び、候補者ホームページ制作まで、無所属新人・若手挑戦者に特化して伴走します。
            </p>
            <ul className="eco-poliside-list">
              <li>
                <CheckCircle2 size={15} />
                <span>初回60分 無料LINE相談（壁打ちだけでもOK）</span>
              </li>
              <li>
                <CheckCircle2 size={15} />
                <span>候補者HP保守＆月1回60分相談（月額5,500円税込・税抜5,000円・先着で初期制作0円モニター※）</span>
              </li>
              <li>
                <CheckCircle2 size={15} />
                <span><strong>PoliDash 1選挙パス・PoliReportスタンダードプランの有料機能もすべて込み</strong>（追加料金なし）</span>
              </li>
            </ul>
            <p className="eco-poliside-note">
              ※初期HP制作費0円モニターは先着枠・継続サポート等の適用条件があります。
            </p>
          </div>

          <div className="eco-poliside-actions">
            <a
              href={buildPoliStepUtmUrl('https://poliside.net/services#poliside', `${activeApp}_poliside_banner`, activeApp)}
              target="_blank"
              rel="noopener noreferrer"
              className="eco-poliside-btn-primary"
            >
              PoliSideの詳細を見る ↗
            </a>
            <a
              href="https://lin.ee/en5smI7"
              target="_blank"
              rel="noopener noreferrer"
              className="eco-poliside-btn-line"
            >
              <MessageCircle size={15} />
              <span>公式LINEで60分無料相談 ↗</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
