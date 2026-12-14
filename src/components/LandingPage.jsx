import React, { useEffect, useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight, ChevronDown, BarChart2, Share2, CheckCircle2, MapPin, Calculator, BookOpen, Users } from 'lucide-react';
import polistepGuides from '../data/polistepGuides.json';
import { buildPoliStepUtmUrl } from '../lib/analytics';
import { MapTapDemo, QuotaCalcDemo, SnsReportDemo, TeamSyncDemo } from './FeatureDemos';

const STORY_PAGES = [
  {
    step: 'STEP 01 · 課題',
    badgeBg: '#334155',
    badgeColor: '#F8FAFC',
    img: '/story1_anxiety.jpg',
    alt: '夕暮れの住宅街で紙の地図を見て途方に暮れる',
    title: '「このペースで、間に合うのか…？」',
    desc: '紙の地図と勘頼みの活動。ゴールが見えず、焦りだけが募る日々。'
  },
  {
    step: 'STEP 02 · 逆算計画',
    badgeBg: '#0284C7',
    badgeColor: '#FFFFFF',
    img: '/story2_clarity.jpg',
    alt: '夜の街でスマホのPoliStepアプリを操作',
    title: '決戦日から「今日のノルマ」を自動逆算',
    desc: '目標日と件数を入れるだけ。今日やるべき行動量がひと目で明確に。'
  },
  {
    step: 'STEP 03 · 日々の可視化',
    badgeBg: '#0284C7',
    badgeColor: '#FFFFFF',
    img: '/story3_map.jpg',
    alt: 'スマホの画面を支援者に見せる',
    title: '歩いた軌跡が「ピン」と「達成率」に',
    desc: '現在地をタップするだけで地図が埋まり、進捗バーが伸びていく。'
  },
  {
    step: 'STEP 04 · 達成と団結',
    badgeBg: '#16A34A',
    badgeColor: '#FFFFFF',
    img: '/story4_success.jpg',
    alt: 'チーム全員でスマホを持ち笑顔で歩く',
    title: '毎晩の日報画像で、チームが一つに',
    desc: '実績を30秒でSNS・LINE用画像に変換。仲間の熱量が一気に高まる。'
  }
];

export default function LandingPage() {
  const navigate = useNavigate();
  const [showFloatingCta, setShowFloatingCta] = useState(false);
  const [lineGuideModal, setLineGuideModal] = useState(false);
  const [storyPage, setStoryPage] = useState(0);
  const [flipping, setFlipping] = useState(null); // { from, to, dir: 'next' | 'prev' } | null
  const [flipActive, setFlipActive] = useState(false);
  const [playHeroVideo, setPlayHeroVideo] = useState(false);
  const touchStartXRef = useRef(null);

  const changeStoryPage = (nextIndex) => {
    if (nextIndex === storyPage || flipping) return;
    const bounded = Math.max(0, Math.min(STORY_PAGES.length - 1, nextIndex));
    if (bounded === storyPage) return;
    const dir = bounded > storyPage ? 'next' : 'prev';
    setFlipping({ from: storyPage, to: bounded, dir });
    setFlipActive(false);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setFlipActive(true);
      });
    });
    setTimeout(() => {
      setStoryPage(bounded);
      setFlipping(null);
      setFlipActive(false);
    }, 620);
  };

  useEffect(() => { 
    // LINEアプリ内ブラウザでアクセスされた場合
    const isLine = /Line\//i.test(navigator.userAgent);
    const lastTeamId = localStorage.getItem('polistep_last_team_id');

    if (isLine) {
      if (lastTeamId) {
        navigate(`/m/${lastTeamId}`, { replace: true });
        return;
      } else {
        setLineGuideModal(true);
      }
    }

    window.scrollTo(0, 0); 
    const handleScroll = () => {
      if (window.scrollY > 400) {
        setShowFloatingCta(true);
      } else {
        setShowFloatingCta(false);
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, [navigate]);

  return (
    <div className="page-container" style={{ paddingBottom: showFloatingCta ? '70px' : '0' }}>
      {/* ===== Header ===== */}
      <header className="glass-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.875rem 1.25rem' }}>
        <Link to="/" style={{ textDecoration: 'none', color: 'inherit', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1.25rem', fontWeight: 900 }} className="logo-text">
          <img src="/polistep_logo_new.jpg?v=4" alt="PoliStep Logo" style={{ width: '30px', height: '30px', borderRadius: '8px', boxShadow: '0 2px 6px rgba(0,0,0,0.1)' }} />
          PoliStep
        </Link>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <a href="/simulator" data-cta-location="header_simulator" className="desktop-only tap-scale" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', padding: '0.45rem 0.9rem', fontSize: '0.84rem', fontWeight: 800, color: '#0369A1', background: '#F0F9FF', border: '1px solid #BAE6FD', borderRadius: '9999px', textDecoration: 'none', whiteSpace: 'nowrap' }}>
            <Calculator size={15} /> 無料シミュレーター
          </a>
          <a href="/guides/" data-cta-location="header_guides" className="desktop-only" style={{ padding: '0.5rem 0.75rem', fontSize: '0.85rem', fontWeight: 700, color: '#334155', textDecoration: 'none', whiteSpace: 'nowrap' }}>
            ブログ
          </a>
          <Link to="/auth?mode=login" className="btn-outline tap-scale" style={{ padding: '0.5rem 0.75rem', fontSize: '0.85rem', borderRadius: '9999px', whiteSpace: 'nowrap' }}>
            ログイン
          </Link>
          <Link to="/auth?mode=register" data-cta-location="header_signup" className="btn-primary tap-scale" style={{ padding: '0.5rem 1rem', fontSize: '0.85rem', borderRadius: '9999px', display: 'inline-flex', alignItems: 'center', gap: '0.25rem', whiteSpace: 'nowrap' }}>
            無料で始める <ArrowRight size={14} className="desktop-only" />
          </Link>
        </div>
      </header>

      {/* ===== Hero (Japanese Volunteer Style) ===== */}
      <div className="hero-wrapper">
        <section className="hero-section">
          <div className="hero-content">
            <div className="hero-badge-pill">
              <span className="badge-pulse-dot"></span>
              <span className="badge-text">2027年 統一地方選挙 応援キャンペーン中</span>
              <span className="badge-highlight">完全0円</span>
            </div>
            <h1 className="hero-title">
              孤独なドブ板は、<br/><span className="text-gradient-animated">可視化</span>で終わる。
            </h1>
            <p className="hero-subtitle" style={{ marginBottom: '1.25rem' }}>
              地域回り・ポスター・駅頭の記録を、地図とグラフでひと目で管理。
            </p>
            <div className="hero-quick-chips">
              <span className="hero-quick-chip"><MapPin size={15} color="#0284C7" /> 片手で地図記録</span>
              <span className="hero-quick-chip"><BarChart2 size={15} color="#EA580C" /> ノルマ自動逆算</span>
              <span className="hero-quick-chip"><Share2 size={15} color="#7C3AED" /> 30秒SNS日報</span>
            </div>
            <div className="hero-cta-group">
              <Link to="/auth?mode=register" data-cta-location="home_hero_signup" className="btn-primary hero-btn-glow tap-scale">
                無料でアカウント作成 <ArrowRight size={18} />
              </Link>
              <a href="/simulator" data-cta-location="home_hero_simulator" className="hero-sim-btn tap-scale">
                <Calculator size={18} /> 10秒で活動量＆費用を試算
              </a>
            </div>
          </div>

          <div className="hero-visual-container">
            {/* シネマティックなアンビエント光彩 */}
            <div className="ambient-glow"></div>

            {/* 洗練された極薄ベゼル・シネマフレーム */}
            <div className="cinema-video-frame">
              <div className="frame-header-minimal">
                <div className="window-dots">
                  <span className="window-dot dot-red"></span>
                  <span className="window-dot dot-yellow"></span>
                  <span className="window-dot dot-green"></span>
                </div>
              </div>
              <div className="video-aspect-box">
                {playHeroVideo ? (
                  <iframe
                    className="hero-iframe"
                    src="https://www.youtube-nocookie.com/embed/1LqbyVq2ByY?autoplay=1&rel=0&playsinline=1&cc_load_policy=3&iv_load_policy=3"
                    title="PoliStep 紹介動画"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  ></iframe>
                ) : (
                  <button
                    type="button"
                    onClick={() => setPlayHeroVideo(true)}
                    aria-label="PoliStep 紹介動画を再生"
                    style={{ position: 'relative', width: '100%', height: '100%', padding: 0, border: 'none', background: '#0F172A', cursor: 'pointer', display: 'block', overflow: 'hidden' }}
                  >
                    <img
                      src="https://i.ytimg.com/vi/1LqbyVq2ByY/hqdefault.jpg"
                      alt="PoliStep 紹介動画サムネイル"
                      width="480"
                      height="360"
                      fetchPriority="high"
                      style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.9, display: 'block' }}
                    />
                    <span style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '8px', background: 'rgba(15,23,42,0.28)' }}>
                      <span style={{ width: '64px', height: '64px', borderRadius: '50%', background: 'rgba(2,132,199,0.95)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 24px rgba(2,132,199,0.45)', fontSize: '1.6rem', paddingLeft: '4px' }}>▶</span>
                      <span style={{ background: 'rgba(15,23,42,0.82)', color: '#fff', fontSize: '0.78rem', fontWeight: 800, padding: '4px 12px', borderRadius: '999px' }}>1分でわかる紹介動画を再生</span>
                    </span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* ===== Photo Story (Page-Flip Story Book) ===== */}
      <section className="section" style={{ background: 'var(--bg-main)', padding: '4.5rem 1.5rem' }}>
        <div className="section-inner" style={{ textAlign: 'center', maxWidth: '720px', margin: '0 auto 2.25rem auto' }}>
          <div className="section-label" style={{ margin: '0 auto 0.75rem', background: '#E0F2FE', color: '#0369A1' }}>Story</div>
          <h2 className="section-title" style={{ marginBottom: '0.6rem' }}>「見えない不安」を、見える確信へ</h2>
          <p className="section-desc" style={{ margin: '0 auto', fontSize: '0.96rem', color: '#64748B' }}>
            紙の地図からスマホ管理へ。4ステップの変化をめくって体感してください。
          </p>
        </div>

        <div className="storybook-container">
          {/* 上部ステップタブ（サムネイル写真付きで4シーンを一目表示） */}
          <div className="storybook-tabs" role="tablist" aria-label="ストーリーステップ">
            {STORY_PAGES.map((p, idx) => (
              <button
                key={p.step}
                type="button"
                role="tab"
                aria-selected={storyPage === idx}
                onClick={() => changeStoryPage(idx)}
                className={`storybook-tab storybook-tab-visual ${storyPage === idx ? 'active' : ''}`}
              >
                <img src={p.img} alt="" aria-hidden="true" className="storybook-tab-thumb" loading="lazy" />
                <div className="storybook-tab-text">
                  <span className="storybook-tab-num">0{idx + 1}</span>
                  <span className="storybook-tab-label">{p.step.split(' · ')[1]}</span>
                </div>
              </button>
            ))}
          </div>

          {/* 3D ページめくりステージ */}
          <div
            className="storybook-stage"
            onTouchStart={(e) => {
              touchStartXRef.current = e.touches[0].clientX;
            }}
            onTouchEnd={(e) => {
              if (touchStartXRef.current === null) return;
              const diff = touchStartXRef.current - e.changedTouches[0].clientX;
              touchStartXRef.current = null;
              if (diff > 45 && storyPage < STORY_PAGES.length - 1) {
                changeStoryPage(storyPage + 1);
              } else if (diff < -45 && storyPage > 0) {
                changeStoryPage(storyPage - 1);
              }
            }}
          >
            {/* 背表紙・下敷きのページ厚み表現 */}
            <div className="storybook-stack-layer layer-1"></div>
            <div className="storybook-stack-layer layer-2"></div>

            {/* ページレンダリング用ヘルパー */}
            {(() => {
              const renderPageInner = (idx, isStatic = true) => {
                const page = STORY_PAGES[idx];
                return (
                  <>
                    <div
                      className="storybook-page-media"
                      onClick={() => {
                        if (isStatic && idx < STORY_PAGES.length - 1) changeStoryPage(idx + 1);
                      }}
                      title={isStatic && idx < STORY_PAGES.length - 1 ? 'クリックして次のページへ' : ''}
                      style={{ cursor: isStatic && idx < STORY_PAGES.length - 1 ? 'pointer' : 'default' }}
                    >
                      <img src={page.img} alt={page.alt} className="storybook-img" />
                      <div className="story-step-badge" style={{ background: page.badgeBg, color: page.badgeColor }}>
                        {page.step}
                      </div>
                    </div>

                    <div className="storybook-spine-shadow"></div>

                    <div className="storybook-page-content">
                      <div className="storybook-page-counter">
                        PAGE 0{idx + 1} / 0{STORY_PAGES.length}
                      </div>
                      <h3 className="storybook-title">{page.title}</h3>
                      <p className="storybook-desc">{page.desc}</p>

                      <div className="storybook-controls">
                        <button
                          type="button"
                          onClick={() => isStatic && changeStoryPage(idx - 1)}
                          disabled={idx === 0}
                          className="storybook-nav-btn prev"
                        >
                          <ChevronLeft size={18} /> 前のページ
                        </button>

                        {idx < STORY_PAGES.length - 1 ? (
                          <button
                            type="button"
                            onClick={() => isStatic && changeStoryPage(idx + 1)}
                            className="storybook-nav-btn next tap-scale"
                          >
                            次のページをめくる <ChevronRight size={18} />
                          </button>
                        ) : (
                          <Link to="/auth?mode=register" className="storybook-nav-btn finish tap-scale">
                            無料で始める <ArrowRight size={18} />
                          </Link>
                        )}
                      </div>
                    </div>

                    {idx < STORY_PAGES.length - 1 && (
                      <button
                        type="button"
                        aria-label="次のページをめくる"
                        onClick={() => isStatic && changeStoryPage(idx + 1)}
                        className="storybook-page-curl"
                      ></button>
                    )}
                  </>
                );
              };

              const basePageIndex = flipping ? (flipping.dir === 'next' ? flipping.to : flipping.from) : storyPage;
              const flipSheetIndex = flipping ? (flipping.dir === 'next' ? flipping.from : flipping.to) : null;

              return (
                <div className="storybook-book-wrap">
                  {/* 下層ページ（常時表示・次ページが下に控えている） */}
                  <div className="storybook-page storybook-base-page">
                    {renderPageInner(basePageIndex, !flipping)}
                  </div>

                  {/* めくれ上がるページシート（3D回転） */}
                  {flipping && (
                    <div
                      className={`storybook-flipper ${flipping.dir === 'next' ? 'dir-next' : 'dir-prev'} ${flipActive ? 'is-flipped' : ''}`}
                    >
                      <div className="storybook-flipper-front storybook-page">
                        {renderPageInner(flipSheetIndex, false)}
                        <div className="storybook-flip-cast-shadow"></div>
                      </div>
                      <div className="storybook-flipper-back">
                        <div className="storybook-back-paper"></div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })()}
          </div>
        </div>
      </section>

      {/* ===== 無料シミュレーター 特設スポットライト ===== */}
      <section className="simulator-spotlight-section" aria-label="地方選挙 活動ノルマ＆費用シミュレーター">
        <div className="simulator-spotlight-inner">
          <div>
            <div className="simulator-spotlight-badge">
              <Calculator size={15} /> 登録不要・10秒で試算
            </div>
            <h2 className="simulator-spotlight-title">
              <span>「1日何件・いくら？」</span>を<br />
              10秒で逆算
            </h2>
            <p className="simulator-spotlight-desc" style={{ marginBottom: '1.25rem' }}>
              選挙規模と残日数を選ぶだけ。仕事・子育て両立ペースの必要行動量と費用目安が一瞬で出ます。
            </p>
            <div className="simulator-pill-row">
              <span className="simulator-pill-chip">🗓️ 1日ノルマ</span>
              <span className="simulator-pill-chip">💰 供託金・自己資金</span>
              <span className="simulator-pill-chip">📉 無料DX節約額</span>
            </div>
            <a href="/simulator" data-cta-location="home_simulator_spotlight" className="simulator-spotlight-cta tap-scale">
              無料でシミュレーションする <ArrowRight size={18} />
            </a>
            <div className="simulator-spotlight-note">
              ※ 登録不要・完全無料
            </div>
          </div>

          <a href="/simulator" data-cta-location="home_simulator_preview_card" className="simulator-preview-card">
            <div className="simulator-preview-header">
              <span className="simulator-preview-pill">
                <Calculator size={13} /> 試算イメージ
              </span>
              <span className="simulator-preview-tag">一般市議選・残180日</span>
            </div>

            <div className="simulator-preview-hero">
              <div className="simulator-preview-hero-label">1人あたりの推奨ノルマ</div>
              <div className="simulator-preview-hero-num">17件 / 日</div>
              <div className="simulator-preview-hero-sub">平日 10件 ＋ 土日祝 35件（会社員両立）</div>
            </div>

            <div className="simulator-preview-grid">
              <div className="simulator-preview-metric">
                <div className="simulator-preview-metric-label">法定供託金</div>
                <div className="simulator-preview-metric-val">30万円</div>
              </div>
              <div className="simulator-preview-metric">
                <div className="simulator-preview-metric-label">自己資金目安</div>
                <div className="simulator-preview-metric-val">60〜120万円</div>
              </div>
              <div className="simulator-preview-metric">
                <div className="simulator-preview-metric-label">公営掲示板</div>
                <div className="simulator-preview-metric-val">約100箇所</div>
              </div>
              <div className="simulator-preview-metric saving">
                <div className="simulator-preview-metric-label">無料DX節約目安</div>
                <div className="simulator-preview-metric-val">約25〜40万円</div>
              </div>
            </div>

            <div className="simulator-preview-footer">
              自分の条件で計算してみる <ArrowRight size={15} />
            </div>
          </a>
        </div>
      </section>

      {/* ===== 4つの特徴 (Bento Grid) ===== */}
      <section className="section" style={{ background: '#FFFFFF', padding: '4.5rem 2rem' }}>
        <div className="section-inner" style={{ textAlign: 'center', maxWidth: '720px', margin: '0 auto 2.5rem auto' }}>
          <div className="section-label" style={{ margin: '0 auto 0.75rem' }}>Features</div>
          <h2 className="section-title" style={{ marginBottom: '0.6rem' }}>スマホひとつで、ぜんぶ完結</h2>
          <p className="section-desc" style={{ color: 'var(--text-muted)', fontSize: '0.96rem' }}>
            現場で歩くスタッフも、管理者も、迷わず直感操作。
          </p>
        </div>

        <div className="bento-grid">
          {/* Bento 1 (Span 8): 直感タップ記録 */}
          <div className="bento-card bento-span-8">
            <div className="bento-card-header">
              <div className="bento-pill-tag" style={{ background: '#F0F9FF', color: '#0284C7', border: '1px solid #BAE6FD' }}>
                地図ワンタップ
              </div>
              <h3 className="bento-card-title">歩きながら3秒でピン留め</h3>
              <p className="bento-card-desc">
                留守・対話・ポスター・マンション・駅頭まで片手で記録。メモも写真もその場で添付。
              </p>
            </div>
            <div className="bento-card-visual bento-demo-wrap">
              <MapTapDemo />
            </div>
          </div>

          {/* Bento 2 (Span 4): 目標逆算 */}
          <div className="bento-card bento-span-4">
            <div className="bento-card-header">
              <div className="bento-pill-tag" style={{ background: '#FFF7ED', color: '#EA580C', border: '1px solid #FED7AA' }}>
                自動逆算
              </div>
              <h3 className="bento-card-title">今日のノルマがひと目でわかる</h3>
              <p className="bento-card-desc">
                残り日数と目標から、今日あと何件動くべきか進捗バーで自動表示。
              </p>
            </div>
            <div className="bento-card-visual bento-demo-wrap">
              <QuotaCalcDemo />
            </div>
          </div>

          {/* Bento 3 (Span 4): 日報画像自動生成 */}
          <div className="bento-card bento-span-4">
            <div className="bento-card-header">
              <div className="bento-pill-tag" style={{ background: '#FAF5FF', color: '#7C3AED', border: '1px solid #E9D5FF' }}>
                30秒SNS日報
              </div>
              <h3 className="bento-card-title">活動実績を1タップで画像化</h3>
              <p className="bento-card-desc">
                縦型レポート画像を自動合成。背景写真の切り替えやSNS共有もワンタップ。
              </p>
            </div>
            <div className="bento-card-visual bento-demo-wrap">
              <SnsReportDemo />
            </div>
          </div>

          {/* Bento 4 (Span 8): チームリアルタイム分担 */}
          <div className="bento-card bento-span-8">
            <div className="bento-card-header">
              <div className="bento-pill-tag" style={{ background: '#F0FDF4', color: '#16A34A', border: '1px solid #BBF7D0' }}>
                チーム同期
              </div>
              <h3 className="bento-card-title">URLを送るだけで重複訪問ゼロ</h3>
              <p className="bento-card-desc">
                スタッフは登録・アプリ不要。共有マップがリアルタイム更新され、手分けして一気に回れます。
              </p>
            </div>
            <div className="bento-card-visual bento-demo-wrap">
              <TeamSyncDemo />
            </div>
          </div>
        </div>
      </section>

      {/* ===== Pricing Section (Visual Split Campaign Card) ===== */}
      <section className="section" style={{ background: 'var(--bg-main)', textAlign: 'center', padding: '4.5rem 1.5rem' }}>
        <div className="section-inner" style={{ maxWidth: '960px', margin: '0 auto' }}>
          <div className="section-label" style={{ margin: '0 auto 0.75rem' }}>Pricing</div>
          <h2 className="section-title" style={{ marginBottom: '0.6rem' }}>2027年 統一地方選挙 応援プラン</h2>
          <p className="section-desc" style={{ color: 'var(--text-muted)', fontSize: '0.96rem' }}>
            挑戦者を応援するため、全機能を完全0円で開放中。
          </p>

          <div className="pricing-visual-card">
            <div className="pricing-visual-media">
              <img src="/pricing_campaign_visual.jpg" alt="スマホで地域活動を可視化するイメージ" loading="lazy" decoding="async" />
              <div className="pricing-visual-overlay">
                <span className="pricing-visual-pill">● 2027 統一地方選 応援</span>
                <div className="pricing-visual-caption">登録30秒・クレカ不要で全機能オープン</div>
              </div>
            </div>

            <div className="pricing-visual-body">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', borderBottom: '1px solid var(--border-light)', paddingBottom: '1.15rem', marginBottom: '1.25rem', gap: '0.75rem' }}>
                <div>
                  <h3 style={{ fontSize: '1.3rem', fontWeight: 900, color: 'var(--text-main)', margin: '0 0 0.2rem 0' }}>フルアクセス</h3>
                  <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', margin: 0, textDecoration: 'line-through' }}>通常 月額 980円</p>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '2.85rem', fontWeight: 900, color: '#0284C7', lineHeight: 1 }}>
                    ¥0
                    <span style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-light)', marginLeft: '0.2rem' }}>/ 月</span>
                  </div>
                </div>
              </div>

              <div className="pricing-chip-grid">
                <div className="pricing-chip-item"><MapPin size={15} color="#0284C7" /> 地図ピン無制限</div>
                <div className="pricing-chip-item"><BarChart2 size={15} color="#EA580C" /> ノルマ自動逆算</div>
                <div className="pricing-chip-item"><Users size={15} color="#16A34A" /> スタッフ登録不要</div>
                <div className="pricing-chip-item"><Share2 size={15} color="#7C3AED" /> 30秒SNS日報</div>
              </div>

              <Link to="/auth?mode=register" data-cta-location="home_pricing_signup" className="btn-primary tap-scale" style={{ width: '100%', padding: '0.95rem', fontSize: '1rem', fontWeight: 800, justifyContent: 'center', borderRadius: 'var(--radius-md)' }}>
                今すぐ無料で始める <ArrowRight size={18} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ===== PoliSide Ecosystem (姉妹サービス & 専門コンサル) ===== */}
      <section style={{ background: '#FFFFFF', padding: '4.5rem 1.5rem', borderTop: '1px solid var(--border-light)' }}>
        <div style={{ maxWidth: '1080px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
            <div className="section-label" style={{ margin: '0 auto 0.75rem' }}>Ecosystem</div>
            <h2 className="section-title" style={{ marginBottom: '0.6rem' }}>姉妹ツール・伴走支援</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.96rem', margin: 0 }}>
              ポスター貼り最適化とHP・広報の伴走サポートで、活動全体をバックアップ。
            </p>
          </div>

          <div className="ecosystem-visual-grid">
            {/* PoliDash */}
            <div className="ecosystem-visual-card light">
              <div className="ecosystem-visual-thumb">
                <img src="/ecosystem_polidash.jpg" alt="PoliDash ポスター貼り最適化イメージ" loading="lazy" decoding="async" />
                <span className="ecosystem-thumb-badge light">SISTER APP · 完全0円</span>
              </div>
              <div className="ecosystem-visual-body">
                <h3>ポスター貼り最適化「PoliDash」</h3>
                <p>公営掲示場を自動マッピング＆最短ルート案内。告示初日の貼付を最速完了。</p>
                <a href={buildPoliStepUtmUrl('https://polidash.jp/', 'home_ecosystem_polidash', 'homepage')} data-cta-location="home_ecosystem_polidash" target="_blank" rel="noopener noreferrer" className="btn-outline tap-scale" style={{ textAlign: 'center', textDecoration: 'none', fontWeight: 800, padding: '0.75rem' }}>
                  PoliDash を見る →
                </a>
              </div>
            </div>

            {/* PoliSide */}
            <div className="ecosystem-visual-card dark">
              <div className="ecosystem-visual-thumb">
                <img src="/ecosystem_poliside.jpg" alt="PoliSide 伴走サポート＆HP構築イメージ" loading="lazy" decoding="async" />
                <span className="ecosystem-thumb-badge dark">先着10名 · 初期HP制作0円モニター</span>
              </div>
              <div className="ecosystem-visual-body">
                <h3>HP構築＆伴走相談「PoliSide」</h3>
                <p>候補者HP制作（通常5万円→モニター0円※）と、月1回の個別壁打ち（月額5,000円〜）で並走。</p>
                <div style={{ fontSize: '0.72rem', color: '#64748B', marginBottom: '1rem' }}>※継続サポート＋ポスター印刷委託条件あり</div>
                <a href={buildPoliStepUtmUrl('https://poliside.net/', 'home_ecosystem_poliside', 'homepage')} data-cta-location="home_ecosystem_poliside" target="_blank" rel="noopener noreferrer" className="btn-primary tap-scale" style={{ textAlign: 'center', textDecoration: 'none', fontWeight: 800, padding: '0.75rem', background: '#0284C7' }}>
                  PoliSide を見る →
                </a>
              </div>
            </div>
          </div>

          {/* スリムなブログ・実践ガイド導線（記事一覧は /guides/ に集約） */}
          <div className="blog-callout-bar">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', flex: '1 1 280px' }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: '#F0F9FF', color: '#0284C7', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <BookOpen size={20} />
              </div>
              <div>
                <div style={{ fontSize: '0.7rem', fontWeight: 800, color: '#0284C7', letterSpacing: '0.04em' }}>
                  POLISTEP BLOG · 全{polistepGuides.length}記事
                </div>
                <div style={{ fontSize: '0.96rem', fontWeight: 900, color: '#0F172A' }}>
                  政治活動DXブログ・公選法チェックリスト集
                </div>
              </div>
            </div>
            <a href="/guides/" data-cta-location="home_guides_all" className="btn-outline tap-scale" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', padding: '0.6rem 1.2rem', fontSize: '0.85rem', fontWeight: 800, color: '#0369A1', borderColor: '#BAE6FD', background: '#FFFFFF', whiteSpace: 'nowrap' }}>
              ブログを読む <ArrowRight size={15} />
            </a>
          </div>
        </div>
      </section>

      {/* ===== FAQ Section (Accordion for clean visuals + SEO/AEO retention) ===== */}
      <section className="section" style={{ background: 'var(--bg-main)', padding: '4rem 1.5rem', borderTop: '1px solid var(--border-light)' }}>
        <div style={{ maxWidth: '820px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
            <div className="section-label" style={{ margin: '0 auto 0.75rem' }}>FAQ</div>
            <h2 className="section-title" style={{ marginBottom: 0 }}>よくあるご質問</h2>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {[
              {
                q: 'ボランティアスタッフも登録やアプリ導入が必要ですか？',
                a: '不要です。管理者が発行した専用URLをLINE等で送るだけで、スマホブラウザからすぐ地図に参加できます。'
              },
              {
                q: '利用料金は本当に無料ですか？',
                a: 'はい。2027年統一地方選挙応援キャンペーン中は、マップ共有・目標逆算・SNS日報生成まで全機能を完全無料でご利用いただけます。'
              },
              {
                q: '紙の住宅地図やGoogleマイマップと何が違いますか？',
                a: 'リアルタイム重複訪問防止、留守・対話・ポスター・マンションのワンタップ記録、目標日からの1日ノルマ自動逆算、30秒SNS日報生成が一体化している点が特徴です。'
              },
              {
                q: 'スマートフォン片手でも操作しやすいですか？',
                a: 'はい。歩きながら片手で操作できるよう設計されており、GPS連動で現在地から3秒でピン留めできます。'
              }
            ].map((item, idx) => (
              <details key={idx} className="faq-accordion">
                <summary className="faq-accordion-summary">
                  <span className="faq-accordion-q">
                    <span className="faq-q-mark">Q</span>
                    <span>{item.q}</span>
                  </span>
                  <ChevronDown size={18} className="faq-chevron" />
                </summary>
                <div className="faq-accordion-body">
                  {item.a}
                </div>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* ===== Footer with Legal & Structure ===== */}
      <footer className="footer-clean">
        <div className="footer-inner-clean">
          <div className="footer-disclaimer-box">
            <strong>【法的免責事項およびご利用について】</strong><br />
            ・当サービスは、政治家および立候補予定者の平時における「政治活動（後援会拡大等の日常活動）」の効率化・連絡調整を目的とした業務管理ツールです。公職選挙法で規定される選挙期間中の「選挙運動」を直接的に目的としたサービスではありません。<br />
            ・本来は月額980円の有料サービスですが、2027年の統一地方選挙に向けて今だけ「完全0円」でご提供中です。現在システムは「お試し期間（β版）」であり、万が一の不具合によるデータ消失等について完全な保証はできかねる場合がございます。あらかじめご了承ください。<br />
            ・当サービスのUI/UX、デザイン、および独自の巡回最適化アルゴリズム等の無断複製・リバースエンジニアリング・模倣を固く禁じます。
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1.5rem', borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '2rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1.25rem', fontWeight: 900, color: 'white' }}>
              <img src="/polistep_logo_new.jpg?v=4" alt="Logo" style={{ width: '28px', height: '28px', borderRadius: '8px' }} />
              PoliStep
            </div>
            
            <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap', fontSize: '0.875rem' }}>
              <a href="/simulator" data-cta-location="footer_simulator" style={{ color: '#94A3B8', textDecoration: 'none' }}>活動ノルマ＆費用シミュレーター</a>
              <a href="/guides/" data-cta-location="footer_guides" style={{ color: '#94A3B8', textDecoration: 'none' }}>政治活動DXブログ（実践ガイド）</a>
              <a href={buildPoliStepUtmUrl('https://poliside.net/', 'footer_poliside', 'footer')} data-cta-location="footer_poliside" target="_blank" rel="noopener noreferrer" style={{ color: '#94A3B8', textDecoration: 'none' }}>PoliSide（伴走支援・初期HP制作0円）</a>
              <a href={buildPoliStepUtmUrl('https://polidash.jp/', 'footer_polidash', 'footer')} data-cta-location="footer_polidash" target="_blank" rel="noopener noreferrer" style={{ color: '#94A3B8', textDecoration: 'none' }}>PoliDash（ポスター管理）</a>
              <a href={buildPoliStepUtmUrl('https://poliside.net/insight/', 'footer_insight', 'footer')} data-cta-location="footer_insight" target="_blank" rel="noopener noreferrer" style={{ color: '#94A3B8', textDecoration: 'none' }}>政治活動ノウハウ記事</a>
              <Link to="/terms" style={{ color: '#94A3B8', textDecoration: 'none' }}>利用規約</Link>
              <Link to="/privacy" style={{ color: '#94A3B8', textDecoration: 'none' }}>プライバシーポリシー</Link>
              <Link to="/legal" style={{ color: '#94A3B8', textDecoration: 'none' }}>特定商取引法に基づく表記</Link>
              <Link to="/auth?mode=register" style={{ color: '#94A3B8', textDecoration: 'none' }}>無料登録 / ログイン</Link>
            </div>

            <div style={{ fontSize: '0.8rem', color: '#64748B' }}>
              &copy; {new Date().getFullYear()} PoliStep. All rights reserved.
            </div>
          </div>
        </div>
      </footer>

      {/* ===== Mobile Floating CTA Bar ===== */}
      {showFloatingCta && (
        <div className="mobile-floating-cta" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.75rem 1.25rem' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.15rem' }}>
            <span style={{ fontSize: '0.75rem', color: '#0C4A6E', fontWeight: 800 }}>統一地方選 応援</span>
            <span style={{ fontSize: '0.9rem', color: '#EF4444', fontWeight: 900 }}>完全0円で全機能開放！</span>
          </div>
          <Link to="/auth?mode=register" data-cta-location="mobile_floating_signup" className="btn-primary tap-scale" style={{ padding: '0.6rem 1rem', fontSize: '0.9rem', borderRadius: '9999px', display: 'inline-flex', alignItems: 'center', gap: '0.25rem', boxShadow: '0 4px 12px rgba(14,165,233,0.3)', whiteSpace: 'nowrap' }}>
            無料で始める <ArrowRight size={16} />
          </Link>
        </div>
      )}

      {/* ===== LINE OA Guidance Modal (If opened without teamId) ===== */}
      {lineGuideModal && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 99999, background: 'rgba(15, 23, 42, 0.75)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
          <div style={{ background: '#ffffff', borderRadius: '24px', padding: '28px 24px', maxWidth: '380px', width: '100%', textAlign: 'center', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)', border: '1px solid rgba(226, 232, 240, 0.8)' }}>
            <div style={{ width: '56px', height: '56px', borderRadius: '50%', background: '#F0F9FF', color: '#0284C7', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px', boxShadow: '0 4px 12px rgba(14,165,233,0.15)' }}>
              <MapPin size={28} />
            </div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 900, color: '#0F172A', marginBottom: '8px' }}>
              チーム専用URLが必要です
            </h3>
            <p style={{ fontSize: '0.9rem', color: '#64748B', lineHeight: 1.6, marginBottom: '24px', textAlign: 'left', background: '#F8FAFC', padding: '12px 16px', borderRadius: '12px', border: '1px solid #E2E8F0' }}>
              PoliStepで活動を記録するには、候補者や陣営の管理者から共有された<strong>「マップ専用URL」</strong>を一度タップしてください。<br/><br/>
              一度アクセスすれば、次回からはこのリッチメニューから<strong>自動的にあなたの陣営マップが開く</strong>ようになります！
            </p>
            <button 
              onClick={() => setLineGuideModal(false)}
              className="tap-scale"
              style={{ width: '100%', padding: '14px', background: '#0284C7', color: '#ffffff', border: 'none', borderRadius: '9999px', fontWeight: 800, fontSize: '0.95rem', boxShadow: '0 4px 12px rgba(14,165,233,0.25)', cursor: 'pointer' }}
            >
              閉じる（トップページを見る）
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
