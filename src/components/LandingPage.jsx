import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  ChevronDown,
  BarChart2,
  Share2,
  MapPin,
  Calculator,
  BookOpen,
  Users,
  Play,
  Volume2,
  Sparkles,
  Rocket,
  ReceiptText,
  ShieldCheck,
  X,
} from 'lucide-react';
import polistepGuides from '../data/polistepGuides.json';
import { buildPoliStepUtmUrl, trackEvent } from '../lib/analytics';
import { GoalReverseCalcShowcase, DailyActivityPhoneShowcase } from './FeatureDemos';
import { SeoFooter } from './common/SeoPageLayout';

const YOUTUBE_VIDEO_ID = '1LqbyVq2ByY';

export default function LandingPage() {
  const navigate = useNavigate();
  const [showFloatingCta, setShowFloatingCta] = useState(false);
  const [lineGuideModal, setLineGuideModal] = useState(false);
  const [showVideoModal, setShowVideoModal] = useState(false);
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(min-width: 768px)').matches : true
  );

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)');
    const onChange = (e) => setIsDesktop(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (!showVideoModal) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setShowVideoModal(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showVideoModal]);

  const openVideoModal = (location) => {
    trackEvent('video_modal_open', {
      event_category: 'Engagement',
      cta_location: location,
      page_path: window.location.pathname,
    });
    setShowVideoModal(true);
  };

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
      setShowFloatingCta(window.scrollY > 420);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [navigate]);

  return (
    <div
      className="page-container"
      style={{
        paddingBottom: showFloatingCta && !isDesktop ? '72px' : '0',
      }}
    >
      {/* ===== Header ===== */}
      <header
        className="glass-header"
        style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem 1rem' }}
      >
        <Link
          to="/"
          style={{
            textDecoration: 'none',
            color: 'inherit',
            display: 'flex',
            alignItems: 'center',
            gap: '0.45rem',
            fontSize: '1.15rem',
            fontWeight: 900,
          }}
          className="logo-text"
        >
          <img
            src="/brand/polistep-mark.svg?v=20261226"
            alt="PoliStep"
            style={{ width: '30px', height: '30px', display: 'block' }}
          />
          <span>Poli<span style={{ color: '#2563EB' }}>Step</span></span>
        </Link>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          <Link to="/start" data-cta-location="header_polistart" className="desktop-only header-sim-link tap-scale">
            <Rocket size={15} /> 出馬手続きナビ
          </Link>
          <Link to="/report" data-cta-location="header_polireport" className="desktop-only header-nav-link">
            収支管理
          </Link>
          <a href="/simulator" data-cta-location="header_simulator" className="desktop-only header-nav-link">
            試算ツール
          </a>
          <Link to="/compare" data-cta-location="header_compare" className="desktop-only header-nav-link">
            比較
          </Link>
          <a href="/guides/" data-cta-location="header_guides" className="desktop-only header-nav-link">
            ブログ
          </a>
          <Link
            to="/auth?mode=login"
            className="btn-outline tap-scale"
            style={{ padding: '0.42rem 0.72rem', fontSize: '0.8rem', borderRadius: '9999px', whiteSpace: 'nowrap' }}
          >
            ログイン
          </Link>
          <Link
            to="/auth?mode=register"
            data-cta-location="header_signup"
            className="btn-primary header-signup-btn tap-scale"
            style={{ padding: '0.46rem 0.88rem', fontSize: '0.8rem', borderRadius: '9999px', whiteSpace: 'nowrap' }}
          >
            無料で始める <ArrowRight size={13} className="desktop-only" />
          </Link>
        </div>
      </header>

      {/* ============================================
          1. 白ベース・シネマティック動画 Hero（PoliDash スタイル完全統一）
          - PC：背景に大きく動画が流れ、明るい白グラデーション境界に Top メッセージ
          - スマホ：16:9 見切れなし表示 ＋ 上下白フェードで明るくシームレスに融合
         ============================================ */}
      <section className="pd-video-hero">
        {/* 【PC専用】背景全面 YouTube 動画 ＋ 白フェード（PC幅のみDOMマウントで二重ロード防止） */}
        {isDesktop && (
          <div className="pd-hero-bg-desktop" aria-hidden="true">
            <iframe
              className="pd-hero-iframe-desktop"
              tabIndex={-1}
              src={`https://www.youtube-nocookie.com/embed/${YOUTUBE_VIDEO_ID}?autoplay=1&mute=1&loop=1&playlist=${YOUTUBE_VIDEO_ID}&controls=0&rel=0&playsinline=1&modestbranding=1&iv_load_policy=3&cc_load_policy=3&disablekb=1`}
              title="PoliStep 背景紹介動画（PC）"
              allow="autoplay; encrypted-media; picture-in-picture"
              referrerPolicy="strict-origin-when-cross-origin"
            />
            <div className="pd-hero-fade-top" />
            <div className="pd-hero-fade-bottom" />
          </div>
        )}

        {/* 【PC専用】右上：音声ありボタン */}
        <div className="pd-hero-sound-desktop">
          <button
            type="button"
            onClick={() => openVideoModal('hero_desktop_sound')}
            className="pd-sound-pill tap-scale"
          >
            <Volume2 size={14} color="#0284C7" />
            <span>音声ありで見る</span>
          </button>
        </div>

        {/* 【スマホ専用】ドアップにならない 16:9 全体表示 ＋ 上下白フェード（モバイル幅のみDOMマウント） */}
        {!isDesktop && (
          <div className="pd-hero-video-mobile">
            <div className="pd-hero-mobile-aspect">
              <iframe
                className="pd-hero-iframe-mobile"
                tabIndex={-1}
                aria-hidden="true"
                src={`https://www.youtube-nocookie.com/embed/${YOUTUBE_VIDEO_ID}?autoplay=1&mute=1&loop=1&playlist=${YOUTUBE_VIDEO_ID}&controls=0&rel=0&playsinline=1&modestbranding=1&iv_load_policy=3&cc_load_policy=3&disablekb=1`}
                title="PoliStep 背景紹介動画（モバイル）"
                allow="autoplay; encrypted-media; picture-in-picture"
                referrerPolicy="strict-origin-when-cross-origin"
              />
              <div className="pd-hero-mobile-fade-top" />
              <div className="pd-hero-mobile-fade-bottom" />
              <button
                type="button"
                onClick={() => openVideoModal('hero_mobile_sound')}
                className="pd-sound-pill mobile tap-scale"
              >
                <Volume2 size={13} color="#0284C7" />
                <span>音声ありで見る</span>
              </button>
            </div>
          </div>
        )}

        {/* 下部：動画の下端にわずかに重なる白ベースの Top メッセージ＆CTA */}
        <div className="pd-hero-content">
          <div className="pd-hero-content-inner">
            <h1 className="pd-hero-h1">
              地域活動の記録と計画を、
              <br />
              <span className="text-gradient-animated">スマホひとつで</span>。
            </h1>

            <div className="pd-hero-cta-row">
              <Link
                to="/auth?mode=register"
                data-cta-location="home_hero_signup"
                className="pd-cta-primary tap-scale"
              >
                <span>無料で使ってみる</span>
                <ArrowRight size={19} />
              </Link>
              <a
                href="/simulator"
                data-cta-location="home_hero_simulator"
                className="pd-cta-secondary tap-scale"
              >
                <Calculator size={16} color="#0284C7" />
                <span>10秒で活動量＆費用を試算</span>
              </a>
              <button
                type="button"
                onClick={() => openVideoModal('hero_cta_video')}
                className="pd-cta-video-btn tap-scale"
              >
                <Play size={14} fill="#0284C7" color="#0284C7" />
                <span>1分動画を音声ありで見る</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 音声あり YouTube 再生モーダル */}
      {showVideoModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="PoliStep 1分紹介動画"
          onClick={() => setShowVideoModal(false)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 99999,
            background: 'rgba(2, 6, 23, 0.85)',
            backdropFilter: 'blur(8px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px',
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              position: 'relative',
              width: '100%',
              maxWidth: '880px',
              background: '#000',
              borderRadius: '18px',
              overflow: 'hidden',
              boxShadow: '0 25px 60px rgba(0,0,0,0.55)',
              border: '1px solid rgba(255,255,255,0.16)',
            }}
          >
            <button
              type="button"
              onClick={() => setShowVideoModal(false)}
              aria-label="動画を閉じる"
              style={{
                position: 'absolute',
                top: '12px',
                right: '12px',
                zIndex: 10,
                width: '36px',
                height: '36px',
                borderRadius: '50%',
                background: 'rgba(0,0,0,0.72)',
                color: '#fff',
                border: '1px solid rgba(255,255,255,0.22)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
            >
              <X size={18} />
            </button>
            <div style={{ position: 'relative', width: '100%', aspectRatio: '16 / 9' }}>
              <iframe
                style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 'none' }}
                src={`https://www.youtube-nocookie.com/embed/${YOUTUBE_VIDEO_ID}?autoplay=1&rel=0&playsinline=1&cc_load_policy=3&iv_load_policy=3`}
                title="PoliStep 1分紹介動画"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          </div>
        </div>
      )}

      {/* ============================================
          2. 統一タブ切替①：目標からの逆算 3ステップ（PC左デモ右説明 / スマホ1画面収容）
         ============================================ */}
      <section id="how-to-use" className="pd-section pd-bg-warm">
        <div className="pd-section-inner">
          <div className="pd-section-head">
            <span className="pd-eyebrow sky">STEP BY STEP · GOAL PLANNING</span>
            <h2>目標から逆算。今日やるべき行動がわかる。</h2>
          </div>
          <GoalReverseCalcShowcase />
        </div>
      </section>

      {/* ============================================
          3. 統一タブ切替②：日々の活動登録・共有・発信（iPhone Pro ライブデモ）
         ============================================ */}
      <section id="features" className="pd-section pd-bg-white">
        <div className="pd-section-inner">
          <div className="pd-section-head">
            <span className="pd-eyebrow orange">DAILY ACTIVITY LOG</span>
            <h2>駅頭も、地域回りも。日々の活動を地図とメモに。</h2>
          </div>
          <DailyActivityPhoneShowcase />
        </div>
      </section>

      {/* ============================================
          4. 無料シミュレーター（スマホでも数字が一目で入るコンパクト版）
         ============================================ */}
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

          <a
            href="/simulator"
            data-cta-location="home_simulator_spotlight"
            className="simulator-spotlight-cta tap-scale"
            style={{ width: '100%', maxWidth: '380px' }}
          >
            無料でシミュレーションする <ArrowRight size={17} />
          </a>
        </div>
      </section>

      {/* ============================================
          5. 料金プラン（超シンプル ¥0 カード）
         ============================================ */}
      <section id="pricing" className="pd-section pd-bg-warm" style={{ textAlign: 'center' }}>
        <div style={{ maxWidth: '900px', margin: '0 auto' }}>
          <div className="pd-section-head" style={{ marginBottom: '1.5rem' }}>
            <span className="pd-eyebrow sky">PRICING</span>
            <h2>今なら全機能、完全0円。</h2>
          </div>

          <div className="pricing-visual-card" style={{ marginTop: 0 }}>
            <div className="pricing-visual-media">
              <img src="/pricing_campaign_visual.jpg" alt="スマホで地域活動を可視化するイメージ" loading="lazy" decoding="async" />
              <div className="pricing-visual-overlay">
                <span className="pricing-visual-pill">● 2027 統一地方選 応援</span>
                <div className="pricing-visual-caption">クレカ不要・30秒で開始</div>
              </div>
            </div>

            <div className="pricing-visual-body">
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'baseline',
                  borderBottom: '1px solid var(--border-light)',
                  paddingBottom: '1rem',
                  marginBottom: '1rem',
                  gap: '0.75rem',
                }}
              >
                <div>
                  <h3 style={{ fontSize: '1.15rem', fontWeight: 900, color: 'var(--text-main)', margin: '0 0 0.15rem 0' }}>
                    フルアクセス
                  </h3>
                  <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', margin: 0, textDecoration: 'line-through' }}>
                    通常 月額 980円
                  </p>
                </div>
                <div style={{ fontSize: '2.65rem', fontWeight: 900, color: '#0284C7', lineHeight: 1 }}>
                  ¥0
                  <span style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-light)', marginLeft: '0.2rem' }}>
                    / 月
                  </span>
                </div>
              </div>

              <div className="pricing-chip-grid">
                <div className="pricing-chip-item"><MapPin size={14} color="#0284C7" /> 地図ピン無制限</div>
                <div className="pricing-chip-item"><BarChart2 size={14} color="#EA580C" /> ペース自動算出</div>
                <div className="pricing-chip-item"><Users size={14} color="#16A34A" /> スタッフ登録不要</div>
                <div className="pricing-chip-item"><Share2 size={14} color="#7C3AED" /> 30秒SNS日報</div>
              </div>

              <Link
                to="/auth?mode=register"
                data-cta-location="home_pricing_signup"
                className="btn-primary tap-scale"
                style={{
                  width: '100%',
                  padding: '0.9rem',
                  fontSize: '0.96rem',
                  fontWeight: 800,
                  justifyContent: 'center',
                  borderRadius: 'var(--radius-md)',
                }}
              >
                今すぐ無料で始める <ArrowRight size={17} />
              </Link>
              <a
                href={buildPoliStepUtmUrl('https://poliside.net/#pricing', 'home_pricing_poliside_bundle', 'homepage')}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '0.6rem',
                  marginTop: '0.85rem',
                  padding: '0.7rem 0.9rem',
                  borderRadius: '12px',
                  background: '#FFF7ED',
                  border: '1px solid #FDBA74',
                  color: '#9A3412',
                  textDecoration: 'none',
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  textAlign: 'left',
                  lineHeight: 1.5,
                }}
              >
                <span>
                  <strong style={{ color: '#C2410C' }}>PoliSide（月額5,000円・税別）ご契約者特典：</strong>
                  候補者HP保守＋月1回相談に加え、PoliStart・PoliStep・PoliDash・PoliReportの全有料機能が追加料金なしで使えます。
                </span>
                <span style={{ whiteSpace: 'nowrap', fontWeight: 800, color: '#EA580C' }}>詳細 →</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================
          6. 姉妹サービス（PoliDash / PoliSide）＋ スリムDXブログ導線
         ============================================ */}
      <section className="pd-section pd-bg-white">
        <div style={{ maxWidth: '960px', margin: '0 auto' }}>
          <div className="pd-section-head">
            <span className="pd-eyebrow sky">ECOSYSTEM</span>
            <h2>姉妹ツール・伴走支援</h2>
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
                <a
                  href={buildPoliStepUtmUrl('https://polidash.jp/', 'home_ecosystem_polidash', 'homepage')}
                  data-cta-location="home_ecosystem_polidash"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-outline tap-scale"
                  style={{ textAlign: 'center', textDecoration: 'none', fontWeight: 800, padding: '0.68rem', fontSize: '0.88rem' }}
                >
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
                <div style={{ fontSize: '0.68rem', color: '#64748B', marginBottom: '0.85rem' }}>
                  ※継続サポート＋ポスター印刷委託条件あり
                </div>
                <a
                  href={buildPoliStepUtmUrl('https://poliside.net/', 'home_ecosystem_poliside', 'homepage')}
                  data-cta-location="home_ecosystem_poliside"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary tap-scale"
                  style={{
                    textAlign: 'center',
                    textDecoration: 'none',
                    fontWeight: 800,
                    padding: '0.68rem',
                    fontSize: '0.88rem',
                    background: '#0284C7',
                  }}
                >
                  PoliSide を見る →
                </a>
              </div>
            </div>
          </div>

          <div className="blog-callout-bar" style={{ marginTop: '1.25rem', padding: '1rem 1.25rem', background: 'linear-gradient(135deg, #F0F9FF 0%, #FFF7ED 100%)', borderColor: '#7DD3FC' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flex: '1 1 260px' }}>
              <div
                style={{
                  width: '38px',
                  height: '38px',
                  borderRadius: '10px',
                  background: '#0284C7',
                  color: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <Rocket size={19} />
              </div>
              <div>
                <div style={{ fontSize: '0.92rem', fontWeight: 900, color: '#0F172A' }}>
                  【NEW】PoliStart｜出馬手続き・供託金・公費負担＆締切ナビ
                </div>
                <div style={{ fontSize: '0.76rem', color: '#475569', fontWeight: 600 }}>
                  登録不要で供託金・公費負担上限・必要書類＆逆算スケジュールを一括確認
                </div>
              </div>
            </div>
            <Link
              to="/start"
              data-cta-location="home_ecosystem_polistart"
              className="btn-primary tap-scale"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.35rem',
                padding: '0.55rem 1.05rem',
                fontSize: '0.82rem',
                fontWeight: 800,
                whiteSpace: 'nowrap',
              }}
            >
              無料で開く <ArrowRight size={14} />
            </Link>
          </div>

          <div className="blog-callout-bar" style={{ marginTop: '0.85rem', padding: '1rem 1.25rem', background: 'linear-gradient(135deg, #ECFDF5 0%, #F0F9FF 100%)', borderColor: '#6EE7B7' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flex: '1 1 260px' }}>
              <div
                style={{
                  width: '38px',
                  height: '38px',
                  borderRadius: '10px',
                  background: '#059669',
                  color: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <ReceiptText size={19} />
              </div>
              <div>
                <div style={{ fontSize: '0.92rem', fontWeight: 900, color: '#0F172A' }}>
                  【NEW】PoliReport｜政治資金収支報告書サポート・領収書AI自動仕分け
                </div>
                <div style={{ fontSize: '0.76rem', color: '#475569', fontWeight: 600 }}>
                  レシート撮影で法定13費目へ自動仕分け（月10枚無料）・CSV＆A4領収書台紙出力
                </div>
              </div>
            </div>
            <Link
              to="/report"
              data-cta-location="home_ecosystem_polireport"
              className="btn-primary tap-scale"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.35rem',
                padding: '0.55rem 1.05rem',
                fontSize: '0.82rem',
                fontWeight: 800,
                whiteSpace: 'nowrap',
                background: '#059669',
              }}
            >
              無料で開く <ArrowRight size={14} />
            </Link>
          </div>

          <div className="blog-callout-bar" style={{ marginTop: '0.85rem', padding: '1rem 1.25rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flex: '1 1 220px' }}>
              <div
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '10px',
                  background: '#F0F9FF',
                  color: '#0284C7',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <BookOpen size={18} />
              </div>
              <div style={{ fontSize: '0.9rem', fontWeight: 900, color: '#0F172A' }}>
                政治活動DXブログ（全{polistepGuides.length}記事）
              </div>
            </div>
            <a
              href="/guides/"
              data-cta-location="home_guides_all"
              className="btn-outline tap-scale"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.35rem',
                padding: '0.5rem 1rem',
                fontSize: '0.82rem',
                fontWeight: 800,
                color: '#0369A1',
                borderColor: '#BAE6FD',
                background: '#FFFFFF',
                whiteSpace: 'nowrap',
              }}
            >
              読む <ArrowRight size={14} />
            </a>
          </div>
        </div>
      </section>

      {/* ============================================
          6.5 現場の声・選ばれる理由（コンパクト3カード）
         ============================================ */}
      <section className="pd-section pd-bg-white" style={{ paddingTop: '3.25rem', paddingBottom: '3.25rem' }}>
        <div className="pd-section-inner">
          <div className="pd-section-head" style={{ marginBottom: '1.75rem' }}>
            <span className="pd-eyebrow orange">VOICES &amp; REASONS</span>
            <h2>現場の悩みは、こう変わります。</h2>
          </div>

          <div className="pd-voices-grid">
            <div className="pd-voice-card">
              <span className="pd-voice-tag sky">市議選準備中 · 会社員両立</span>
              <p className="pd-voice-quote">
                「今日あと何件動くべきか」を数字で逆算できるので、<strong>平日朝の駅頭と土日の地域回りで迷わなくなりました</strong>。
              </p>
            </div>
            <div className="pd-voice-card">
              <span className="pd-voice-tag orange">無所属新人 · 少人数陣営</span>
              <p className="pd-voice-quote">
                紙の住宅地図だと集計が追いつかなかったのが、<strong>LINEでURLを配るだけで同じ家への重複訪問がゼロ</strong>に。
              </p>
            </div>
            <div className="pd-voice-card">
              <span className="pd-voice-tag indigo">現職 · 地域活動継続</span>
              <p className="pd-voice-quote">
                その日のビラ枚数と対話メモからそのまま日報画像が作れるので、<strong>毎晩のSNS発信が30秒で終わる</strong>ようになりました。
              </p>
            </div>
          </div>

          <div className="pd-voices-links">
            <p className="pd-voices-note">※ 実際の現場課題・利用シーンをもとに整理した導入イメージです。</p>
            <div className="pd-voices-cta-links">
              <Link to="/compare" data-cta-location="home_voices_compare" className="pd-text-link">
                紙地図・Googleマイマップ・有料ソフトと比較する <ArrowRight size={14} />
              </Link>
              <Link to="/security" data-cta-location="home_voices_security" className="pd-text-link">
                <ShieldCheck size={14} /> セキュリティ・安全設計を見る
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================
          7. コンパクト FAQ（アコーディオン）
         ============================================ */}
      <section className="pd-section pd-bg-warm" style={{ paddingTop: '3rem', paddingBottom: '3rem' }}>
        <div style={{ maxWidth: '760px', margin: '0 auto' }}>
          <div className="pd-section-head" style={{ marginBottom: '1.5rem' }}>
            <span className="pd-eyebrow sky">FAQ</span>
            <h2>よくある質問</h2>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
            {[
              {
                q: 'スタッフも登録やアプリが必要？',
                a: '不要です。専用URLをLINE等で送るだけで、スマホブラウザからすぐ地図に参加できます。',
              },
              {
                q: '本当に完全無料ですか？',
                a: 'はい。2027年統一地方選挙応援キャンペーン中は、マップ共有・ペース管理・SNS日報まで全機能無料です。',
              },
              {
                q: '紙地図やGoogleマップとの違いは？',
                a: '重複訪問のリアルタイム防止、3秒ピン記録、マンション一括管理、ペース算出、SNS日報生成が1つにまとまっています。',
              },
              {
                q: '歩きながら片手で使えますか？',
                a: 'はい。スマホ片手操作前提で設計されており、GPS連動で現在地から3秒で記録できます。',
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

      {/* ============================================
          8. クロージング CTA（PoliDash 統一フィナーレ）
         ============================================ */}
      <section className="pd-closing-cta">
        <div className="pd-closing-inner">
          <span className="pd-closing-pill">
            <Sparkles size={13} color="#F97316" />
            <span>30秒で登録完了・クレジットカード不要</span>
          </span>
          <h2>今日の歩みから、可視化しよう。</h2>
          <p>日々の活動記録とペース管理は PoliStep におまかせください。</p>
          <Link
            to="/auth?mode=register"
            data-cta-location="home_bottom_signup"
            className="pd-cta-primary tap-scale"
          >
            <span>無料でアカウント作成</span>
            <ArrowRight size={19} />
          </Link>
        </div>
      </section>

      {/* ===== Footer（SEO強化 4カラム構造） ===== */}
      <SeoFooter />

      {/* ===== Mobile Floating CTA Bar ===== */}
      {showFloatingCta && (
        <div className="mobile-floating-cta pd-mobile-float-bar">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.05rem', whiteSpace: 'nowrap' }}>
            <span style={{ fontSize: '0.7rem', color: '#0C4A6E', fontWeight: 800 }}>統一地方選 応援</span>
            <span style={{ fontSize: '0.88rem', color: '#EA580C', fontWeight: 900 }}>全機能 0円で開放中</span>
          </div>
          <Link to="/auth?mode=register" data-cta-location="mobile_floating_signup" className="btn-primary mobile-float-btn tap-scale">
            無料で始める <ArrowRight size={15} />
          </Link>
        </div>
      )}

      {/* ===== LINE OA Guidance Modal ===== */}
      {lineGuideModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 99999,
            background: 'rgba(15, 23, 42, 0.75)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '24px',
          }}
        >
          <div
            style={{
              background: '#ffffff',
              borderRadius: '24px',
              padding: '28px 24px',
              maxWidth: '380px',
              width: '100%',
              textAlign: 'center',
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
              border: '1px solid rgba(226, 232, 240, 0.8)',
            }}
          >
            <div
              style={{
                width: '56px',
                height: '56px',
                borderRadius: '50%',
                background: '#F0F9FF',
                color: '#0284C7',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 16px',
                boxShadow: '0 4px 12px rgba(14,165,233,0.15)',
              }}
            >
              <MapPin size={28} />
            </div>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 900, color: '#0F172A', marginBottom: '8px' }}>
              チーム専用URLが必要です
            </h3>
            <p
              style={{
                fontSize: '0.88rem',
                color: '#64748B',
                lineHeight: 1.6,
                marginBottom: '22px',
                textAlign: 'left',
                background: '#F8FAFC',
                padding: '12px 14px',
                borderRadius: '12px',
                border: '1px solid #E2E8F0',
              }}
            >
              管理者から共有された<strong>「マップ専用URL」</strong>を一度タップしてください。次回からは自動的に陣営マップが開きます。
            </p>
            <button
              onClick={() => setLineGuideModal(false)}
              className="tap-scale"
              style={{
                width: '100%',
                padding: '13px',
                background: '#0284C7',
                color: '#ffffff',
                border: 'none',
                borderRadius: '9999px',
                fontWeight: 800,
                fontSize: '0.92rem',
                boxShadow: '0 4px 12px rgba(14,165,233,0.25)',
                cursor: 'pointer',
              }}
            >
              閉じる
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
