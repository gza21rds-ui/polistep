import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, ChevronDown, BarChart2, Share2, MapPin, Calculator, BookOpen, Users } from 'lucide-react';
import polistepGuides from '../data/polistepGuides.json';
import { buildPoliStepUtmUrl } from '../lib/analytics';
import { MapTapDemo, QuotaCalcDemo, SnsReportDemo, TeamSyncDemo } from './FeatureDemos';

export default function LandingPage() {
  const navigate = useNavigate();
  const [showFloatingCta, setShowFloatingCta] = useState(false);
  const [lineGuideModal, setLineGuideModal] = useState(false);
  const [playHeroVideo, setPlayHeroVideo] = useState(false);

  useEffect(() => {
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
      setShowFloatingCta(window.scrollY > 400);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [navigate]);

  return (
    <div className="page-container" style={{ userSelect: 'none', WebkitUserSelect: 'none', WebkitTouchCallout: 'none', paddingBottom: showFloatingCta ? '72px' : '0' }}>
      {/* ===== Header ===== */}
      <header className="glass-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem 1rem' }}>
        <Link to="/" style={{ textDecoration: 'none', color: 'inherit', display: 'flex', alignItems: 'center', gap: '0.45rem', fontSize: '1.15rem', fontWeight: 900 }} className="logo-text">
          <img src="/polistep_logo_new.jpg?v=4" alt="PoliStep Logo" style={{ width: '28px', height: '28px', borderRadius: '8px', boxShadow: '0 2px 6px rgba(0,0,0,0.1)' }} />
          PoliStep
        </Link>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          <a href="/simulator" data-cta-location="header_simulator" className="desktop-only header-sim-link tap-scale">
            <Calculator size={15} /> 無料シミュレーター
          </a>
          <a href="/guides/" data-cta-location="header_guides" className="desktop-only header-nav-link">
            ブログ
          </a>
          <Link to="/auth?mode=login" className="btn-outline tap-scale" style={{ padding: '0.42rem 0.72rem', fontSize: '0.8rem', borderRadius: '9999px', whiteSpace: 'nowrap' }}>
            ログイン
          </Link>
          <Link to="/auth?mode=register" data-cta-location="header_signup" className="btn-primary header-signup-btn tap-scale" style={{ padding: '0.46rem 0.88rem', fontSize: '0.8rem', borderRadius: '9999px', whiteSpace: 'nowrap' }}>
            無料で始める <ArrowRight size={13} className="desktop-only" />
          </Link>
        </div>
      </header>

      {/* ===== Hero（動くデフォルメスマホが主役の超シンプルファーストビュー） ===== */}
      <div className="hero-wrapper">
        <section className="hero-section hero-section-clean">
          <div className="hero-content">
            <div className="hero-badge-pill">
              <span className="badge-pulse-dot"></span>
              <span className="badge-text">2027 統一地方選 応援</span>
              <span className="badge-highlight">完全0円</span>
            </div>
            <h1 className="hero-title">
              孤独なドブ板は、<br/><span className="text-gradient-animated">可視化</span>で終わる。
            </h1>
            <p className="hero-subtitle hero-subtitle-tight">
              地図タップ3秒で記録。ペース管理もSNS日報も自動。
            </p>
            <div className="hero-cta-group">
              <Link to="/auth?mode=register" data-cta-location="home_hero_signup" className="btn-primary hero-btn-glow tap-scale">
                無料で始める <ArrowRight size={18} />
              </Link>
              <a href="/simulator" data-cta-location="home_hero_simulator" className="hero-sim-btn tap-scale">
                <Calculator size={17} /> 10秒で活動量＆費用を試算
              </a>
            </div>
          </div>

          <div className="hero-visual-container">
            <div className="ambient-glow"></div>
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
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = '/polistep_ogp_banner.jpg';
                      }}
                      alt="PoliStep 紹介動画サムネイル"
                      width="480"
                      height="360"
                      fetchPriority="high"
                      style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.92, display: 'block' }}
                    />
                    <span style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '8px', background: 'rgba(15,23,42,0.26)' }}>
                      <span style={{ width: '60px', height: '60px', borderRadius: '50%', background: 'rgba(2,132,199,0.95)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 24px rgba(2,132,199,0.45)', fontSize: '1.45rem', paddingLeft: '4px' }}>▶</span>
                      <span style={{ background: 'rgba(15,23,42,0.82)', color: '#fff', fontSize: '0.78rem', fontWeight: 800, padding: '4px 12px', borderRadius: '999px' }}>1分でわかる紹介動画を再生</span>
                    </span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* ===== 見てわかる 4つの機能（動くデフォルメ実画面ショーケース） ===== */}
      <section className="section lp-showcase-section">
        <div className="section-inner" style={{ textAlign: 'center', maxWidth: '720px', margin: '0 auto 2rem auto' }}>
          <div className="section-label" style={{ margin: '0 auto 0.6rem' }}>Features</div>
          <h2 className="section-title" style={{ marginBottom: 0 }}>動かしてわかる PoliStep</h2>
        </div>

        <div className="bento-grid lp-demo-grid">
          <div className="bento-card bento-span-6 lp-demo-card">
            <div className="lp-demo-card-head">
              <span className="bento-pill-tag" style={{ background: '#F0F9FF', color: '#0284C7', border: '1px solid #BAE6FD', marginBottom: 0 }}>
                01 活動マップ
              </span>
              <h3 className="lp-demo-card-title">地図タップで <span>3秒記録</span></h3>
            </div>
            <div className="bento-card-visual bento-demo-wrap">
              <MapTapDemo />
            </div>
          </div>

          <div className="bento-card bento-span-6 lp-demo-card">
            <div className="lp-demo-card-head">
              <span className="bento-pill-tag" style={{ background: '#FFF7ED', color: '#EA580C', border: '1px solid #FED7AA', marginBottom: 0 }}>
                02 ペース管理
              </span>
              <h3 className="lp-demo-card-title">1日の目安が <span>ひと目でわかる</span></h3>
            </div>
            <div className="bento-card-visual bento-demo-wrap">
              <QuotaCalcDemo />
            </div>
          </div>

          <div className="bento-card bento-span-6 lp-demo-card">
            <div className="lp-demo-card-head">
              <span className="bento-pill-tag" style={{ background: '#FAF5FF', color: '#7C3AED', border: '1px solid #E9D5FF', marginBottom: 0 }}>
                03 SNS日報
              </span>
              <h3 className="lp-demo-card-title">活動実績を <span>1タップ画像化</span></h3>
            </div>
            <div className="bento-card-visual bento-demo-wrap">
              <SnsReportDemo />
            </div>
          </div>

          <div className="bento-card bento-span-6 lp-demo-card">
            <div className="lp-demo-card-head">
              <span className="bento-pill-tag" style={{ background: '#F0FDF4', color: '#16A34A', border: '1px solid #BBF7D0', marginBottom: 0 }}>
                04 チーム共有
              </span>
              <h3 className="lp-demo-card-title">URLだけで <span>重複訪問ゼロ</span></h3>
            </div>
            <div className="bento-card-visual bento-demo-wrap">
              <TeamSyncDemo />
            </div>
          </div>
        </div>
      </section>

      {/* ===== 無料シミュレーター（スマホでも数字が一目で入るコンパクト版） ===== */}
      <section className="simulator-compact-section" aria-label="地方選挙 活動ノルマ＆費用シミュレーター">
        <div className="simulator-compact-card">
          <div className="simulator-compact-head">
            <span className="simulator-spotlight-badge" style={{ marginBottom: '0.6rem' }}>
              <Calculator size={14} /> 登録不要・10秒試算
            </span>
            <h2 className="simulator-compact-title">
              <span>「1日何件・いくら？」</span>を即計算
            </h2>
          </div>

          <a href="/simulator" data-cta-location="home_simulator_preview_card" className="simulator-compact-metrics">
            <div className="sim-compact-box accent">
              <span>1日目安</span>
              <strong>17件</strong>
            </div>
            <div className="sim-compact-box">
              <span>供託金</span>
              <strong>30万円</strong>
            </div>
            <div className="sim-compact-box saving">
              <span>DX節約</span>
              <strong>約30万円</strong>
            </div>
          </a>

          <a href="/simulator" data-cta-location="home_simulator_spotlight" className="simulator-spotlight-cta tap-scale" style={{ width: '100%', maxWidth: '380px' }}>
            無料でシミュレーションする <ArrowRight size={17} />
          </a>
        </div>
      </section>

      {/* ===== Pricing Section（超シンプル ¥0 カード） ===== */}
      <section className="section" style={{ background: 'var(--bg-main)', textAlign: 'center', padding: '3.5rem 1.25rem' }}>
        <div className="section-inner" style={{ maxWidth: '900px', margin: '0 auto' }}>
          <div className="section-label" style={{ margin: '0 auto 0.6rem' }}>Pricing</div>
          <h2 className="section-title" style={{ marginBottom: '1.5rem' }}>全機能、完全0円</h2>

          <div className="pricing-visual-card" style={{ marginTop: 0 }}>
            <div className="pricing-visual-media">
              <img src="/pricing_campaign_visual.jpg" alt="スマホで地域活動を可視化するイメージ" loading="lazy" decoding="async" />
              <div className="pricing-visual-overlay">
                <span className="pricing-visual-pill">● 2027 統一地方選 応援</span>
                <div className="pricing-visual-caption">クレカ不要・30秒で開始</div>
              </div>
            </div>

            <div className="pricing-visual-body">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', borderBottom: '1px solid var(--border-light)', paddingBottom: '1rem', marginBottom: '1rem', gap: '0.75rem' }}>
                <div>
                  <h3 style={{ fontSize: '1.15rem', fontWeight: 900, color: 'var(--text-main)', margin: '0 0 0.15rem 0' }}>フルアクセス</h3>
                  <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', margin: 0, textDecoration: 'line-through' }}>通常 月額 980円</p>
                </div>
                <div style={{ fontSize: '2.65rem', fontWeight: 900, color: '#0284C7', lineHeight: 1 }}>
                  ¥0<span style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-light)', marginLeft: '0.2rem' }}>/ 月</span>
                </div>
              </div>

              <div className="pricing-chip-grid">
                <div className="pricing-chip-item"><MapPin size={14} color="#0284C7" /> 地図ピン無制限</div>
                <div className="pricing-chip-item"><BarChart2 size={14} color="#EA580C" /> ペース自動算出</div>
                <div className="pricing-chip-item"><Users size={14} color="#16A34A" /> スタッフ登録不要</div>
                <div className="pricing-chip-item"><Share2 size={14} color="#7C3AED" /> 30秒SNS日報</div>
              </div>

              <Link to="/auth?mode=register" data-cta-location="home_pricing_signup" className="btn-primary tap-scale" style={{ width: '100%', padding: '0.9rem', fontSize: '0.96rem', fontWeight: 800, justifyContent: 'center', borderRadius: 'var(--radius-md)' }}>
                今すぐ無料で始める <ArrowRight size={17} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ===== Ecosystem（姉妹サービス・極短1行コピー） ===== */}
      <section style={{ background: '#FFFFFF', padding: '3.5rem 1.25rem', borderTop: '1px solid var(--border-light)' }}>
        <div style={{ maxWidth: '960px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '1.75rem' }}>
            <div className="section-label" style={{ margin: '0 auto 0.6rem' }}>Ecosystem</div>
            <h2 className="section-title" style={{ marginBottom: 0 }}>姉妹ツール・伴走支援</h2>
          </div>

          <div className="ecosystem-visual-grid">
            <div className="ecosystem-visual-card light">
              <div className="ecosystem-visual-thumb">
                <img src="/ecosystem_polidash.jpg" alt="PoliDash ポスター貼り最適化イメージ" loading="lazy" decoding="async" />
                <span className="ecosystem-thumb-badge light">完全0円 · ポスター管理</span>
              </div>
              <div className="ecosystem-visual-body">
                <h3>PoliDash</h3>
                <p>掲示板マッピング＆最短ルートで初日完了。</p>
                <a href={buildPoliStepUtmUrl('https://polidash.jp/', 'home_ecosystem_polidash', 'homepage')} data-cta-location="home_ecosystem_polidash" target="_blank" rel="noopener noreferrer" className="btn-outline tap-scale" style={{ textAlign: 'center', textDecoration: 'none', fontWeight: 800, padding: '0.68rem', fontSize: '0.88rem' }}>
                  PoliDash を見る →
                </a>
              </div>
            </div>

            <div className="ecosystem-visual-card dark">
              <div className="ecosystem-visual-thumb">
                <img src="/ecosystem_poliside.jpg" alt="PoliSide 伴走サポート＆HP構築イメージ" loading="lazy" decoding="async" />
                <span className="ecosystem-thumb-badge dark">先着10名 · 初期HP 0円モニター</span>
              </div>
              <div className="ecosystem-visual-body">
                <h3>PoliSide</h3>
                <p>候補者HP制作＆月1回の壁打ち伴走（月額5,000円〜※）。</p>
                <div style={{ fontSize: '0.68rem', color: '#64748B', marginBottom: '0.85rem' }}>※継続サポート＋ポスター印刷委託条件あり</div>
                <a href={buildPoliStepUtmUrl('https://poliside.net/', 'home_ecosystem_poliside', 'homepage')} data-cta-location="home_ecosystem_poliside" target="_blank" rel="noopener noreferrer" className="btn-primary tap-scale" style={{ textAlign: 'center', textDecoration: 'none', fontWeight: 800, padding: '0.68rem', fontSize: '0.88rem', background: '#0284C7' }}>
                  PoliSide を見る →
                </a>
              </div>
            </div>
          </div>

          <div className="blog-callout-bar" style={{ marginTop: '1.75rem', padding: '1rem 1.25rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flex: '1 1 220px' }}>
              <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: '#F0F9FF', color: '#0284C7', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <BookOpen size={18} />
              </div>
              <div style={{ fontSize: '0.9rem', fontWeight: 900, color: '#0F172A' }}>
                政治活動DXブログ（全{polistepGuides.length}記事）
              </div>
            </div>
            <a href="/guides/" data-cta-location="home_guides_all" className="btn-outline tap-scale" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', padding: '0.5rem 1rem', fontSize: '0.82rem', fontWeight: 800, color: '#0369A1', borderColor: '#BAE6FD', background: '#FFFFFF', whiteSpace: 'nowrap' }}>
              読む <ArrowRight size={14} />
            </a>
          </div>
        </div>
      </section>

      {/* ===== FAQ Section（コンパクト・アコーディオン） ===== */}
      <section className="section" style={{ background: 'var(--bg-main)', padding: '3rem 1.25rem', borderTop: '1px solid var(--border-light)' }}>
        <div style={{ maxWidth: '760px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
            <div className="section-label" style={{ margin: '0 auto 0.5rem' }}>FAQ</div>
            <h2 className="section-title" style={{ marginBottom: 0 }}>よくある質問</h2>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
            {[
              {
                q: 'スタッフも登録やアプリが必要？',
                a: '不要です。専用URLをLINE等で送るだけで、スマホブラウザからすぐ地図に参加できます。'
              },
              {
                q: '本当に完全無料ですか？',
                a: 'はい。2027年統一地方選挙応援キャンペーン中は、マップ共有・ペース管理・SNS日報まで全機能無料です。'
              },
              {
                q: '紙地図やGoogleマップとの違いは？',
                a: '重複訪問のリアルタイム防止、3秒ピン記録、残り日数からのペース算出、SNS日報生成が1つにまとまっています。'
              },
              {
                q: '歩きながら片手で使えますか？',
                a: 'はい。スマホ片手操作前提で設計されており、GPS連動で現在地から3秒で記録できます。'
              }
            ].map((item, idx) => (
              <details key={idx} className="faq-accordion">
                <summary className="faq-accordion-summary">
                  <span className="faq-accordion-q">
                    <span className="faq-q-mark">Q</span>
                    <span>{item.q}</span>
                  </span>
                  <ChevronDown size={17} className="faq-chevron" />
                </summary>
                <div className="faq-accordion-body">
                  {item.a}
                </div>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* ===== Footer ===== */}
      <footer className="footer-clean">
        <div className="footer-inner-clean">
          <div className="footer-disclaimer-box" style={{ fontSize: '0.76rem', padding: '1rem 1.15rem', marginBottom: '2rem' }}>
            <strong>【ご利用について】</strong>
            当サービスは平時の政治活動（地域対話・後援会活動等）の効率化ツールです。公職選挙法の選挙運動を直接目的とするものではありません。現在キャンペーン無料提供中（β版）のためデータ消失等の完全保証は致しかねます。
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1.25rem', borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1.15rem', fontWeight: 900, color: 'white' }}>
              <img src="/polistep_logo_new.jpg?v=4" alt="Logo" style={{ width: '26px', height: '26px', borderRadius: '7px' }} />
              PoliStep
            </div>

            <div style={{ display: 'flex', gap: '1.15rem', flexWrap: 'wrap', fontSize: '0.82rem' }}>
              <a href="/simulator" data-cta-location="footer_simulator" style={{ color: '#94A3B8', textDecoration: 'none' }}>無料シミュレーター</a>
              <a href="/guides/" data-cta-location="footer_guides" style={{ color: '#94A3B8', textDecoration: 'none' }}>DXブログ</a>
              <a href={buildPoliStepUtmUrl('https://poliside.net/', 'footer_poliside', 'footer')} data-cta-location="footer_poliside" target="_blank" rel="noopener noreferrer" style={{ color: '#94A3B8', textDecoration: 'none' }}>PoliSide</a>
              <a href={buildPoliStepUtmUrl('https://polidash.jp/', 'footer_polidash', 'footer')} data-cta-location="footer_polidash" target="_blank" rel="noopener noreferrer" style={{ color: '#94A3B8', textDecoration: 'none' }}>PoliDash</a>
              <Link to="/terms" style={{ color: '#94A3B8', textDecoration: 'none' }}>利用規約</Link>
              <Link to="/privacy" style={{ color: '#94A3B8', textDecoration: 'none' }}>プライバシーポリシー</Link>
              <Link to="/legal" style={{ color: '#94A3B8', textDecoration: 'none' }}>特商法表記</Link>
              <Link to="/auth" style={{ color: '#94A3B8', textDecoration: 'none' }}>ログイン</Link>
            </div>

            <div style={{ fontSize: '0.76rem', color: '#64748B' }}>
              &copy; {new Date().getFullYear()} PoliStep. All rights reserved.
            </div>
          </div>
        </div>
      </footer>

      {/* ===== Mobile Floating CTA Bar ===== */}
      {showFloatingCta && (
        <div className="mobile-floating-cta" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem', padding: '0.65rem 1rem' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.05rem', whiteSpace: 'nowrap' }}>
            <span style={{ fontSize: '0.7rem', color: '#0C4A6E', fontWeight: 800 }}>統一地方選 応援</span>
            <span style={{ fontSize: '0.88rem', color: '#EA580C', fontWeight: 900 }}>全機能 0円で開放中</span>
          </div>
          <Link to="/auth?mode=register" data-cta-location="mobile_floating_signup" className="btn-primary mobile-float-btn tap-scale">
            無料で始める <ArrowRight size={15} />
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
            <h3 style={{ fontSize: '1.2rem', fontWeight: 900, color: '#0F172A', marginBottom: '8px' }}>
              チーム専用URLが必要です
            </h3>
            <p style={{ fontSize: '0.88rem', color: '#64748B', lineHeight: 1.6, marginBottom: '22px', textAlign: 'left', background: '#F8FAFC', padding: '12px 14px', borderRadius: '12px', border: '1px solid #E2E8F0' }}>
              管理者から共有された<strong>「マップ専用URL」</strong>を一度タップしてください。次回からは自動的に陣営マップが開きます。
            </p>
            <button
              onClick={() => setLineGuideModal(false)}
              className="tap-scale"
              style={{ width: '100%', padding: '13px', background: '#0284C7', color: '#ffffff', border: 'none', borderRadius: '9999px', fontWeight: 800, fontSize: '0.92rem', boxShadow: '0 4px 12px rgba(14,165,233,0.25)', cursor: 'pointer' }}
            >
              閉じる
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
