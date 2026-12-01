import React, { useEffect, useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, ArrowLeft, ChevronLeft, ChevronRight, MessageSquare, BarChart2, Share2, CheckCircle2, Sparkles, MapPin, X } from 'lucide-react';
import ecosystemArticles from '../data/ecosystemArticles.json';
import polistepGuides from '../data/polistepGuides.json';
import { buildPoliStepUtmUrl } from '../lib/analytics';

const STORY_PAGES = [
  {
    step: 'STEP 01 · 課題',
    badgeBg: '#334155',
    badgeColor: '#F8FAFC',
    img: '/story1_anxiety.jpg',
    alt: '夕暮れの住宅街で紙の地図を見て途方に暮れる',
    title: '「このペースで、本当に間に合うのか…？」',
    desc: '紙の地図と勘だけが頼りの活動では、ゴールが見えず常に漠然とした不安がつきまといます。自分が今日どれだけ進んだのかも分からず、焦りだけが募る日々。'
  },
  {
    step: 'STEP 02 · 逆算計画',
    badgeBg: '#2563EB',
    badgeColor: '#FFFFFF',
    img: '/story2_clarity.jpg',
    alt: '夜の街でスマホのPoliStepアプリを操作',
    title: '目標日からの逆算で、1日のノルマが明確に',
    desc: 'PoliStepに決戦日と目標支持者数を入力すると、1日に必要な訪問件数やチラシ配布枚数を自動計算。今日やるべき行動量がクリアになり、迷いが自信に変わります。'
  },
  {
    step: 'STEP 03 · 日々の可視化',
    badgeBg: '#0284C7',
    badgeColor: '#FFFFFF',
    img: '/story3_map.jpg',
    alt: 'スマホの画面を支援者に見せる',
    title: '歩いた軌跡が「ピン」と「達成率（％）」に',
    desc: '歩いた場所をタップするだけで、地図が鮮やかなピンで埋まり、ダッシュボードの進捗バーがぐんぐん伸びる。「あと少しで今日クリアだ」と、足が自然と前へ進みます。'
  },
  {
    step: 'STEP 04 · 達成と団結',
    badgeBg: '#16A34A',
    badgeColor: '#FFFFFF',
    img: '/story4_success.jpg',
    alt: 'チーム全員でスマホを持ち笑顔で歩く',
    title: '「やり切った！」確信とチームの一体感',
    desc: '蓄積された活動ログは、自動で美しいSNS・日報画像に変換。毎晩チームのLINEグループで共有することで、陣営全体のモチベーションと結束力が爆発的に高まります。'
  }
];

export default function LandingPage() {
  const navigate = useNavigate();
  const [showFloatingCta, setShowFloatingCta] = useState(false);
  const [lineGuideModal, setLineGuideModal] = useState(false);
  const [storyPage, setStoryPage] = useState(0);
  const [flipping, setFlipping] = useState(null); // { from, to, dir: 'next' | 'prev' } | null
  const [flipActive, setFlipActive] = useState(false);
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
    <div className="page-container" style={{ userSelect: 'none', WebkitUserSelect: 'none', WebkitTouchCallout: 'none', paddingBottom: showFloatingCta ? '70px' : '0' }}>
      {/* ===== Header ===== */}
      <header className="glass-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.875rem 1.25rem' }}>
        <Link to="/" style={{ textDecoration: 'none', color: 'inherit', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1.25rem', fontWeight: 900 }} className="logo-text">
          <img src="/polistep_logo_new.jpg" alt="PoliStep Logo" style={{ width: '30px', height: '30px', borderRadius: '50%', boxShadow: '0 2px 6px rgba(0,0,0,0.1)' }} />
          PoliStep
        </Link>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <a href="/simulator" data-cta-location="header_simulator" className="desktop-only" style={{ padding: '0.5rem 0.75rem', fontSize: '0.85rem', fontWeight: 700, color: '#1D4ED8', textDecoration: 'none', whiteSpace: 'nowrap' }}>
            無料シミュレーター
          </a>
          <a href="/guides/" data-cta-location="header_guides" className="desktop-only" style={{ padding: '0.5rem 0.75rem', fontSize: '0.85rem', fontWeight: 700, color: '#334155', textDecoration: 'none', whiteSpace: 'nowrap' }}>
            実践ガイド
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
            <p className="hero-subtitle">
              終わりの見えないポスター貼りや地域へのご挨拶回り。<br/>
              タップ一つであなたの活動をマップとグラフに変換し、<br/>
              自身のモチベーション維持と、チームへの日報共有を圧倒的に簡単にします。
            </p>
            <div className="hero-cta-group">
              <Link to="/auth?mode=register" data-cta-location="home_hero_signup" className="btn-primary hero-btn-glow tap-scale">
                無料でアカウント作成 <ArrowRight size={18} />
              </Link>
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
                <iframe 
                  className="hero-iframe"
                  src="https://www.youtube.com/embed/1LqbyVq2ByY?autoplay=1&mute=1&rel=0&playsinline=1&cc_load_policy=3&iv_load_policy=3" 
                  title="PoliStep 紹介動画" 
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                  allowFullScreen
                ></iframe>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* ===== Photo Story (Page-Flip Story Book) ===== */}
      <section className="section" style={{ background: 'var(--bg-main)', padding: '6rem 1.5rem' }}>
        <div className="section-inner" style={{ textAlign: 'center', maxWidth: '800px', margin: '0 auto 3rem auto' }}>
          <div className="section-label" style={{ margin: '0 auto 1rem', background: '#DBEAFE', color: '#1D4ED8' }}>Story</div>
          <h2 className="section-title">政治活動の「見えない不安」を打ち破る</h2>
          <p className="section-desc" style={{ margin: '0 auto', fontSize: '1.05rem', color: '#475569' }}>
            果てしないドブ板活動。いつまでに、何をすべきか。<br className="desktop-only" />
            ページをめくるように、PoliStepがもたらす変化をご覧ください。
          </p>
        </div>

        <div className="storybook-container">
          {/* 上部ステップタブ */}
          <div className="storybook-tabs" role="tablist" aria-label="ストーリーステップ">
            {STORY_PAGES.map((p, idx) => (
              <button
                key={p.step}
                type="button"
                role="tab"
                aria-selected={storyPage === idx}
                onClick={() => changeStoryPage(idx)}
                className={`storybook-tab ${storyPage === idx ? 'active' : ''}`}
              >
                <span className="storybook-tab-num">0{idx + 1}</span>
                <span className="storybook-tab-label">{p.step.split(' · ')[1]}</span>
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

      {/* ===== 4つの特徴 (Bento Grid) ===== */}
      <section className="section" style={{ background: '#FFFFFF', padding: '6rem 2rem' }}>
        <div className="section-inner" style={{ textAlign: 'center', marginBottom: '4rem', maxWidth: '800px', margin: '0 auto 3.5rem auto' }}>
          <div className="section-label" style={{ margin: '0 auto 1rem' }}>Features</div>
          <h2 className="section-title">活動のすべてを、手のひらで最大化する</h2>
          <p className="section-desc" style={{ color: 'var(--text-muted)', fontSize: '1.05rem' }}>
            現場で歩くスタッフから、戦略を練る管理者まで。全員が迷わず動ける機能群を搭載。
          </p>
        </div>

        <div className="bento-grid">
          {/* Bento 1 (Span 8): 直感タップ記録 */}
          <div className="bento-card bento-span-8">
            <div className="bento-card-header">
              <div className="bento-pill-tag" style={{ background: '#EFF6FF', color: '#2563EB', border: '1px solid #BFDBFE' }}>
                直感的な現場操作
              </div>
              <h3 className="bento-card-title">片手で瞬時に記録。有権者の声も逃さない</h3>
              <p className="bento-card-desc">
                歩きながらでも迷わず操作。「留守」「対話」「ポスター」に加え、「街頭演説」「ビラ配り」もワンタップ。対話時にはメモや写真もその場で添付できます。
              </p>
            </div>
            <div className="bento-card-visual">
              <img src="/feature_map_blue.jpg" alt="PoliStepのマップ画面" loading="lazy" decoding="async" />
            </div>
          </div>

          {/* Bento 2 (Span 4): 目標逆算 */}
          <div className="bento-card bento-span-4">
            <div className="bento-card-header">
              <div className="bento-pill-tag" style={{ background: '#FFF7ED', color: '#EA580C', border: '1px solid #FED7AA' }}>
                逆算プランニング
              </div>
              <h3 className="bento-card-title">1日のノルマを自動逆算。迷いを確信に変える</h3>
              <p className="bento-card-desc">
                投票日と目標数を設定するだけで、「今日あと何件回るべきか」を自動算出。進捗バーで残りがひと目で分かり、陣営のモチベーションを常に最高潮に保ちます。
              </p>
              <div className="bento-feature-points">
                <div className="bento-point-item">
                  <CheckCircle2 size={14} color="#EA580C" style={{ flexShrink: 0 }} />
                  <span>決戦日までの残り日数を自動カウント</span>
                </div>
                <div className="bento-point-item">
                  <CheckCircle2 size={14} color="#EA580C" style={{ flexShrink: 0 }} />
                  <span>訪問・挨拶とビラ配布の個別進捗バー</span>
                </div>
                <div className="bento-point-item">
                  <CheckCircle2 size={14} color="#EA580C" style={{ flexShrink: 0 }} />
                  <span>チーム全体の達成率をリアルタイム合算</span>
                </div>
              </div>
            </div>
            <div className="bento-card-visual">
              <img src="/feature_dashboard_jp.jpg" alt="PoliStepのダッシュボード画面" loading="lazy" decoding="async" />
            </div>
          </div>

          {/* Bento 3 (Span 4): 日報画像自動生成 */}
          <div className="bento-card bento-span-4">
            <div className="bento-card-header">
              <div className="bento-pill-tag" style={{ background: '#FAF5FF', color: '#7C3AED', border: '1px solid #E9D5FF' }}>
                自動日報合成
              </div>
              <h3 className="bento-card-title">ワンタップでSNS・日報用画像を瞬時に生成</h3>
              <p className="bento-card-desc">
                歩行距離・ピン数・時間別実績を、洗練された縦型レポート画像に即座にレイアウト。活動後の報告業務がゼロになり、毎晩のLINE共有やX発信を加速させます。
              </p>
              <div className="bento-feature-points">
                <div className="bento-point-item">
                  <CheckCircle2 size={14} color="#7C3AED" style={{ flexShrink: 0 }} />
                  <span>日報作成にかかる事務作業をゼロに短縮</span>
                </div>
                <div className="bento-point-item">
                  <CheckCircle2 size={14} color="#7C3AED" style={{ flexShrink: 0 }} />
                  <span>LINEグループやX（旧Twitter）へ即共有</span>
                </div>
                <div className="bento-point-item">
                  <CheckCircle2 size={14} color="#7C3AED" style={{ flexShrink: 0 }} />
                  <span>支援者の熱量を高めるビジュアル活動報告</span>
                </div>
              </div>
            </div>
            <div className="bento-card-visual">
              <img src="/feature_sns_blue.jpg" alt="SNSシェアジェネレーター画面" loading="lazy" decoding="async" />
            </div>
          </div>

          {/* Bento 4 (Span 8): チームリアルタイム分担 */}
          <div className="bento-card bento-span-8">
            <div className="bento-card-header">
              <div className="bento-pill-tag" style={{ background: '#F0FDF4', color: '#16A34A', border: '1px solid #BBF7D0' }}>
                リアルタイム同期
              </div>
              <h3 className="bento-card-title">URLを渡すだけ。手分けして一気に地域を制覇</h3>
              <p className="bento-card-desc">
                スタッフはアカウント登録不要。共有URLを開くだけで同一マップ上で活動可能。誰がどこを回ったかが即座に反映され、重複訪問をゼロにします。
              </p>
            </div>
            <div className="bento-card-visual">
              <img src="/feature_team_blue.jpg" alt="リアルタイムな共有イメージ" loading="lazy" decoding="async" />
            </div>
          </div>
        </div>
      </section>

      {/* ===== Pricing Section (Stripe-Grade Clean Tier Card) ===== */}
      <section className="section" style={{ background: 'var(--bg-main)', textAlign: 'center', padding: '6rem 2rem' }}>
        <div className="section-inner" style={{ maxWidth: '800px', margin: '0 auto' }}>
          <div className="section-label" style={{ margin: '0 auto 1rem' }}>Pricing</div>
          <h2 className="section-title">2027年 統一地方選挙 応援プラン</h2>
          <p className="section-desc" style={{ color: 'var(--text-muted)' }}>
            地域のために立ち上がる挑戦者を応援するため、現在すべての機能を無料開放しています。
          </p>

          <div className="pricing-tier-card">
            <div className="pricing-badge-pill">
              <span>● 特別応援キャンペーン</span>
            </div>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', borderBottom: '1px solid var(--border-light)', paddingBottom: '1.5rem', marginBottom: '1.5rem' }}>
              <div>
                <h3 style={{ fontSize: '1.5rem', fontWeight: 900, color: 'var(--text-main)', margin: 0 }}>フルアクセスプラン</h3>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: 0 }}>通常 月額 980円 (税込)</p>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '3rem', fontWeight: 900, color: 'var(--text-main)', lineHeight: 1 }}>
                  ¥0
                  <span style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-light)', marginLeft: '0.25rem' }}>/ 月</span>
                </div>
              </div>
            </div>

            <div className="pricing-feature-list">
              <div className="pricing-feature-item">
                <CheckCircle2 size={18} color="#16A34A" /> マップGPS無制限ピン打ち（留守・対話・ポスター等）
              </div>
              <div className="pricing-feature-item">
                <CheckCircle2 size={18} color="#16A34A" /> 目標日からの自動逆算ノルマ算出ダッシュボード
              </div>
              <div className="pricing-feature-item">
                <CheckCircle2 size={18} color="#16A34A" /> ボランティアスタッフ無制限招待（登録不要URL共有）
              </div>
              <div className="pricing-feature-item">
                <CheckCircle2 size={18} color="#16A34A" /> 対話メモ・写真添付・タイムライン検索機能
              </div>
              <div className="pricing-feature-item">
                <CheckCircle2 size={18} color="#16A34A" /> チーム日報・SNS報告画像の自動合成機能
              </div>
            </div>

            <Link to="/auth?mode=register" className="btn-primary tap-scale" style={{ width: '100%', padding: '1rem', fontSize: '1.05rem', fontWeight: 800, justifyContent: 'center', borderRadius: 'var(--radius-md)' }}>
              今すぐ無料でアカウント作成 <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      {/* ===== PoliSide Ecosystem (姉妹サービス & 専門コンサル) ===== */}
      <section style={{ background: '#FFFFFF', padding: '6rem 2rem', borderTop: '1px solid var(--border-light)' }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '3.5rem' }}>
            <div className="section-label" style={{ margin: '0 auto 1rem' }}>Ecosystem</div>
            <h2 className="section-title">勝利を確実にする「PoliSide」連携</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '1.05rem' }}>
              アプリによる日々の活動可視化に加え、ポスター最適化やプロの戦略分析で強力にバックアップします。
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '2rem' }}>
            {/* PoliDash */}
            <div style={{ background: 'var(--bg-main)', border: '1px solid var(--border-light)', borderRadius: 'var(--radius-xl)', padding: '2.5rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <div style={{ display: 'inline-block', background: '#DBEAFE', color: '#1D4ED8', padding: '0.25rem 0.75rem', borderRadius: '9999px', fontSize: '0.75rem', fontWeight: 800, marginBottom: '1rem' }}>
                  SISTER APP
                </div>
                <h3 style={{ fontSize: '1.35rem', fontWeight: 900, color: 'var(--text-main)', marginBottom: '0.75rem' }}>
                  ポスター貼り最適化「PoliDash」
                </h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', lineHeight: 1.7, marginBottom: '2rem' }}>
                  公営掲示場へのポスター貼りを最速で完了。掲示場の自動マッピングと巡回ルート最適化により、掲示初日の混乱をゼロにします。
                </p>
              </div>
              <a href={buildPoliStepUtmUrl('https://polidash.jp/', 'home_ecosystem_polidash', 'homepage')} data-cta-location="home_ecosystem_polidash" target="_blank" rel="noopener noreferrer" className="btn-outline tap-scale" style={{ textAlign: 'center', textDecoration: 'none', fontWeight: 700, padding: '0.75rem' }}>
                PoliDash を詳しく見る →
              </a>
            </div>

            {/* PoliSide */}
            <div style={{ background: '#0F172A', color: 'white', borderRadius: 'var(--radius-xl)', padding: '2.5rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', boxShadow: 'var(--shadow-lg)' }}>
              <div>
                <div style={{ display: 'inline-block', background: 'rgba(56, 189, 248, 0.2)', color: '#38BDF8', border: '1px solid rgba(56, 189, 248, 0.3)', padding: '0.25rem 0.75rem', borderRadius: '9999px', fontSize: '0.75rem', fontWeight: 800, marginBottom: '1rem' }}>
                  PARTNER SUPPORT
                </div>
                <h3 style={{ fontSize: '1.35rem', fontWeight: 900, color: 'white', marginBottom: '0.75rem' }}>
                  伴走サポート＆HP構築「PoliSide」
                </h3>
                <p style={{ color: '#94A3B8', fontSize: '0.95rem', lineHeight: 1.7, marginBottom: '1.25rem' }}>
                  候補者ホームページ作成（初期5万円）から、月1回60分のオンライン個別相談・広報戦略や議会質問の壁打ち（月額5,000円）まで。立候補経験者があなたの隣で伴走します。
                </p>
                <div style={{ marginBottom: '1.5rem' }}>
                  <a href={buildPoliStepUtmUrl('https://poliside.net/insight/', 'home_ecosystem_insight', 'homepage')} data-cta-location="home_ecosystem_insight" target="_blank" rel="noopener noreferrer" style={{ color: '#38BDF8', fontSize: '0.85rem', fontWeight: 700, textDecoration: 'underline' }}>
                    📚 政治活動ノウハウ記事（公式メディア）を読む →
                  </a>
                </div>
              </div>
              <a href={buildPoliStepUtmUrl('https://poliside.net/', 'home_ecosystem_poliside', 'homepage')} data-cta-location="home_ecosystem_poliside" target="_blank" rel="noopener noreferrer" className="btn-primary tap-scale" style={{ textAlign: 'center', textDecoration: 'none', fontWeight: 700, padding: '0.75rem', background: '#2563EB' }}>
                PoliSide 公式サイトを見る →
              </a>
            </div>
          </div>

          {/* 無料ツール：地方選挙 活動ノルマ＆費用シミュレーター */}
          <div style={{ marginTop: '2.5rem', background: 'linear-gradient(135deg, #EFF6FF 0%, #F0F9FF 100%)', border: '1.5px solid #93C5FD', borderRadius: 'var(--radius-xl)', padding: '1.75rem 2rem', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '1.25rem' }}>
            <div style={{ flex: '1 1 320px' }}>
              <span style={{ display: 'inline-block', background: '#2563EB', color: '#FFFFFF', padding: '0.2rem 0.7rem', borderRadius: '9999px', fontSize: '0.72rem', fontWeight: 800, marginBottom: '0.5rem' }}>
                登録不要・10秒で無料試算
              </span>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 900, color: '#0F172A', margin: '0 0 0.4rem 0' }}>
                地方選挙 活動ノルマ＆費用・供託金シミュレーター
              </h3>
              <p style={{ fontSize: '0.88rem', color: '#475569', margin: 0, lineHeight: 1.6 }}>
                選挙規模と残日数を選ぶだけで「今日から1日何件動けば間に合うか」「供託金・自己資金の目安」「無料DXでの節約額」を即計算できます。
              </p>
            </div>
            <a href="/simulator" data-cta-location="home_simulator_banner" className="btn-primary tap-scale" style={{ padding: '0.85rem 1.5rem', fontSize: '0.92rem', borderRadius: '9999px', textDecoration: 'none', whiteSpace: 'nowrap', display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
              無料でシミュレーションする <ArrowRight size={16} />
            </a>
          </div>

          {/* PoliStep独自コンテンツ：政治活動DX実践ガイド */}
          <div style={{ marginTop: '2rem', background: '#FFFFFF', border: '1.5px solid #BFDBFE', borderRadius: 'var(--radius-xl)', padding: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1.25rem', paddingBottom: '1rem', borderBottom: '1px solid var(--border-light)' }}>
              <div>
                <span style={{ display: 'inline-block', background: '#DBEAFE', color: '#1D4ED8', padding: '0.2rem 0.65rem', borderRadius: '9999px', fontSize: '0.7rem', fontWeight: 800, marginBottom: '0.4rem' }}>
                  POLISTEP OFFICIAL GUIDES
                </span>
                <h3 style={{ fontSize: '1.2rem', fontWeight: 900, color: 'var(--text-main)', margin: 0 }}>
                  政治活動DX実践ガイド（PoliStep公式）
                </h3>
              </div>
              <a href="/guides/" data-cta-location="home_guides_all" style={{ color: '#2563EB', fontSize: '0.85rem', fontWeight: 800, textDecoration: 'none' }}>
                ガイド一覧を見る（全{polistepGuides.length}本） →
              </a>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '0.85rem' }}>
              {polistepGuides.slice(0, 9).map((guide) => (
                <a
                  key={guide.slug}
                  href={guide.url}
                  data-cta-location="home_guide_card"
                  style={{ display: 'block', background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '14px', padding: '1.1rem 1.25rem', textDecoration: 'none' }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem', fontSize: '0.75rem' }}>
                    <span style={{ background: '#DBEAFE', color: '#1D4ED8', fontWeight: 800, padding: '0.15rem 0.55rem', borderRadius: '6px' }}>
                      {guide.category}
                    </span>
                    <span style={{ color: '#64748B', fontWeight: 600 }}>約{guide.read_minutes}分</span>
                  </div>
                  <h4 style={{ fontSize: '0.95rem', fontWeight: 800, color: '#0F172A', margin: '0 0 0.35rem 0', lineHeight: 1.45 }}>
                    {guide.title}
                  </h4>
                  <p style={{ fontSize: '0.82rem', color: '#475569', margin: 0, lineHeight: 1.55 }}>
                    {guide.description}
                  </p>
                </a>
              ))}
            </div>
          </div>

          {/* 姉妹メディア連携：政治活動・選挙準備の最新ノウハウ記事 */}
          <div style={{ marginTop: '2rem', background: 'var(--bg-main)', border: '1px solid var(--border-light)', borderRadius: 'var(--radius-xl)', padding: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1.25rem', paddingBottom: '1rem', borderBottom: '1px solid var(--border-light)' }}>
              <div>
                <span style={{ display: 'inline-block', background: '#E2E8F0', color: '#334155', padding: '0.2rem 0.65rem', borderRadius: '9999px', fontSize: '0.7rem', fontWeight: 800, marginBottom: '0.4rem' }}>
                  DAILY KNOWLEDGE
                </span>
                <h3 style={{ fontSize: '1.2rem', fontWeight: 900, color: 'var(--text-main)', margin: 0 }}>
                  選挙準備・政治活動の総合ノウハウ（PoliSide新着）
                </h3>
              </div>
              <a href={buildPoliStepUtmUrl('https://poliside.net/insight/', 'home_ecosystem_feed_all', 'homepage')} data-cta-location="home_ecosystem_feed_all" target="_blank" rel="noopener noreferrer" style={{ color: '#2563EB', fontSize: '0.85rem', fontWeight: 800, textDecoration: 'none' }}>
                すべての記事を見る（PoliSide） ↗
              </a>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              {ecosystemArticles.slice(0, 3).map((article) => (
                <a
                  key={article.slug}
                  href={buildPoliStepUtmUrl(article.url, `home_feed_${article.slug}`, 'homepage')}
                  data-cta-location="home_ecosystem_article"
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ display: 'block', background: '#FFFFFF', border: '1px solid var(--border-light)', borderRadius: '14px', padding: '1.1rem 1.25rem', textDecoration: 'none', transition: 'transform 0.15s ease, box-shadow 0.15s ease' }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.4rem', fontSize: '0.75rem' }}>
                    <span style={{ background: '#EFF6FF', color: '#1D4ED8', fontWeight: 800, padding: '0.15rem 0.55rem', borderRadius: '6px' }}>
                      {article.category}
                    </span>
                    <time dateTime={article.published_at} style={{ color: '#64748B', fontWeight: 600 }}>
                      {article.date_jp}
                    </time>
                  </div>
                  <h4 style={{ fontSize: '0.98rem', fontWeight: 800, color: '#0F172A', margin: '0 0 0.35rem 0', lineHeight: 1.45 }}>
                    {article.title}
                  </h4>
                  <p style={{ fontSize: '0.85rem', color: '#475569', margin: 0, lineHeight: 1.6 }}>
                    {article.digest}
                  </p>
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ===== FAQ Section (SEO & AEO) ===== */}
      <section className="section" style={{ background: 'var(--bg-main)', padding: '5.5rem 2rem', borderTop: '1px solid var(--border-light)' }}>
        <div style={{ maxWidth: '860px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
            <div className="section-label" style={{ margin: '0 auto 1rem' }}>FAQ</div>
            <h2 className="section-title">よくあるご質問</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '1rem' }}>
              導入前によくいただくご質問をまとめました。
            </p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {[
              {
                q: 'ボランティアスタッフもアカウント登録やアプリのインストールが必要ですか？',
                a: 'いいえ、不要です。候補者や管理者が発行した専用マップURLをLINEやメールで共有するだけで、スタッフはブラウザから即座にマップを開いて活動記録を共有できます。'
              },
              {
                q: '利用料金は本当に無料ですか？',
                a: 'はい、2027年統一地方選挙応援キャンペーンとして、マップ共有・目標からの自動逆算・対話ログ管理・SNS日報画像生成などすべての基本機能を完全無料でご利用いただけます。'
              },
              {
                q: '紙の住宅地図やGoogleマイマップと何が違いますか？',
                a: 'PoliStepはリアルタイムでの重複訪問防止、留守・対話・ポスター許可のワンタップ記録、目標日からの1日あたりノルマ自動逆算、ワンタップでのSNS日報画像生成が一体化している点が特徴です。'
              },
              {
                q: 'スマートフォンからでも操作しやすいですか？',
                a: 'はい、歩きながら片手で操作できるようモバイルファーストで設計されています。GPS連動で現在地を中心に即座にピン留めでき、対話メモや写真もその場で記録できます。'
              }
            ].map((item, idx) => (
              <div key={idx} style={{ background: '#FFFFFF', border: '1px solid var(--border-light)', borderRadius: '16px', padding: '1.5rem 1.75rem', boxShadow: '0 2px 8px rgba(15, 23, 42, 0.03)' }}>
                <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: '#0F172A', margin: '0 0 0.65rem 0', display: 'flex', alignItems: 'flex-start', gap: '0.6rem', lineHeight: 1.5 }}>
                  <span style={{ color: '#2563EB', fontWeight: 900, flexShrink: 0 }}>Q.</span>
                  <span>{item.q}</span>
                </h3>
                <p style={{ fontSize: '0.94rem', color: '#475569', margin: 0, lineHeight: 1.7, paddingLeft: '1.65rem' }}>
                  {item.a}
                </p>
              </div>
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
              <img src="/polistep_logo_new.jpg" alt="Logo" style={{ width: '28px', height: '28px', borderRadius: '50%' }} />
              PoliStep
            </div>
            
            <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap', fontSize: '0.875rem' }}>
              <a href="/simulator" data-cta-location="footer_simulator" style={{ color: '#94A3B8', textDecoration: 'none' }}>活動ノルマ＆費用シミュレーター</a>
              <a href="/guides/" data-cta-location="footer_guides" style={{ color: '#94A3B8', textDecoration: 'none' }}>政治活動DX実践ガイド</a>
              <a href={buildPoliStepUtmUrl('https://poliside.net/', 'footer_poliside', 'footer')} data-cta-location="footer_poliside" target="_blank" rel="noopener noreferrer" style={{ color: '#94A3B8', textDecoration: 'none' }}>PoliSide（伴走支援・HP制作）</a>
              <a href={buildPoliStepUtmUrl('https://polidash.jp/', 'footer_polidash', 'footer')} data-cta-location="footer_polidash" target="_blank" rel="noopener noreferrer" style={{ color: '#94A3B8', textDecoration: 'none' }}>PoliDash（ポスター管理）</a>
              <a href={buildPoliStepUtmUrl('https://poliside.net/insight/', 'footer_insight', 'footer')} data-cta-location="footer_insight" target="_blank" rel="noopener noreferrer" style={{ color: '#94A3B8', textDecoration: 'none' }}>政治活動ノウハウ記事</a>
              <Link to="/terms" style={{ color: '#94A3B8', textDecoration: 'none' }}>利用規約</Link>
              <Link to="/privacy" style={{ color: '#94A3B8', textDecoration: 'none' }}>プライバシーポリシー</Link>
              <Link to="/legal" style={{ color: '#94A3B8', textDecoration: 'none' }}>特定商取引法に基づく表記</Link>
              <Link to="/auth" style={{ color: '#94A3B8', textDecoration: 'none' }}>ログイン / 新規登録</Link>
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
            <span style={{ fontSize: '0.75rem', color: '#1E3A8A', fontWeight: 800 }}>統一地方選 応援</span>
            <span style={{ fontSize: '0.9rem', color: '#EF4444', fontWeight: 900 }}>完全0円で全機能開放！</span>
          </div>
          <Link to="/auth?mode=register" data-cta-location="mobile_floating_signup" className="btn-primary tap-scale" style={{ padding: '0.6rem 1rem', fontSize: '0.9rem', borderRadius: '9999px', display: 'inline-flex', alignItems: 'center', gap: '0.25rem', boxShadow: '0 4px 12px rgba(37,99,235,0.3)', whiteSpace: 'nowrap' }}>
            無料で始める <ArrowRight size={16} />
          </Link>
        </div>
      )}

      {/* ===== LINE OA Guidance Modal (If opened without teamId) ===== */}
      {lineGuideModal && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 99999, background: 'rgba(15, 23, 42, 0.75)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
          <div style={{ background: '#ffffff', borderRadius: '24px', padding: '28px 24px', maxWidth: '380px', width: '100%', textAlign: 'center', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)', border: '1px solid rgba(226, 232, 240, 0.8)' }}>
            <div style={{ width: '56px', height: '56px', borderRadius: '50%', background: '#EFF6FF', color: '#2563EB', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px', boxShadow: '0 4px 12px rgba(37,99,235,0.15)' }}>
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
              style={{ width: '100%', padding: '14px', background: '#2563EB', color: '#ffffff', border: 'none', borderRadius: '9999px', fontWeight: 800, fontSize: '0.95rem', boxShadow: '0 4px 12px rgba(37,99,235,0.25)', cursor: 'pointer' }}
            >
              閉じる（トップページを見る）
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
