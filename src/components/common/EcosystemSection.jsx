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
      desc: '供託金・必要書類・逆算スケジュールを一括管理。',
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
      desc: '訪問・駅頭・対話ログを地図記録＆30秒SNS日報化。',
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
      desc: 'レシート撮影で自動仕分け＆収支報告書を出力。',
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
      desc: '掲示板を一括地図化・AI最短ルートで初日完了。',
      cta: 'PoliDashの詳細を見る →',
    },
  ].filter((c) => c.key !== activeApp);

  return (
    <section className="eco-section" aria-label="連携ツール・伴走支援">
      <div className="eco-inner">
        <div className="eco-head">
          <span className="eco-eyebrow">ECOSYSTEM · 1 ACCOUNT</span>
          <h2>同じアカウントで、準備から収支まで。</h2>
          <p>
            1つのアカウントでシームレスに連携。{' '}
            <a
              href={buildPoliStepUtmUrl('https://poliside.net/services', `${activeApp}_eco_all_services`, activeApp)}
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: '#EA580C', fontWeight: 800, textDecoration: 'none', whiteSpace: 'nowrap' }}
            >
              全5サービス一覧 ↗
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
              <span>PoliSide 伴走サポート・HP制作</span>
            </div>
            <h3>迷ったら、プロと壁打ちしませんか？</h3>
            <ul className="eco-poliside-list">
              <li>
                <CheckCircle2 size={15} />
                <span>初回60分 無料LINE相談（壁打ちだけでもOK）</span>
              </li>
              <li>
                <CheckCircle2 size={15} />
                <span>候補者HP保守＋月1相談（月額5,500円税込・初期0円モニター※）</span>
              </li>
              <li>
                <CheckCircle2 size={15} />
                <span><strong>PoliDash・PoliReport の有料機能も追加料金なし</strong></span>
              </li>
            </ul>
            <p className="eco-poliside-note">
              ※初期0円モニターは先着・条件あり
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
