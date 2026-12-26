import React from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  Lock,
  Users,
  Download,
  Scale,
  ChevronDown,
  Mail,
  FileText,
} from 'lucide-react';
import SeoPageLayout from './common/SeoPageLayout';

const SAFETY_PILLARS = [
  {
    num: '01',
    icon: ShieldCheck,
    color: '#0284C7',
    bg: '#F0F9FF',
    title: '陣営ごとのデータ完全分離',
    desc: 'データベース側で Row Level Security（RLS）とチーム専用識別ヘッダー（x-team-id）を強制し、他陣営の活動記録やメモが混ざる・閲覧されることを構造的に防いでいます。',
  },
  {
    num: '02',
    icon: Users,
    color: '#EA580C',
    bg: '#FFF7ED',
    title: 'スタッフには「活動マップ」だけ共有',
    desc: 'ボランティアへ共有する専用URLは地図への記録画面に限定。目標設定・管理画面・アカウント情報は共有されず、ピンの削除権限も候補者（オーナー）本人に限定されています。',
  },
  {
    num: '03',
    icon: Lock,
    color: '#4F46E5',
    bg: '#EEF2FF',
    title: '全通信の暗号化と国内リージョン基盤',
    desc: 'すべての通信は SSL/TLS で暗号化されています。データベース基盤には Supabase（東京リージョン）、フロントエンド配信には Cloudflare を採用しています。',
  },
  {
    num: '04',
    icon: Download,
    color: '#059669',
    bg: '#ECFDF5',
    title: 'いつでもCSV出力・削除リクエスト対応',
    desc: '蓄積した対話メモや活動ログはいつでもCSVで手元に書き出せます。アカウントの退会やデータ削除をご希望の場合は、運営窓口までご連絡いただければ速やかに対応します。',
  },
  {
    num: '05',
    icon: Scale,
    color: '#0F172A',
    bg: '#F1F5F9',
    title: '公職選挙法への配慮',
    desc: 'PoliStep は平時の政治活動（地域対話・駅頭・後援会活動等）の効率化ツールとして設計されています。選挙運動期間中の運用や個別ルールの最終確認は、必ず所管の選挙管理委員会にご確認ください。',
  },
];

export default function SecurityPage() {
  return (
    <SeoPageLayout activePath="/security">
      <section className="seo-hero">
        <div className="seo-container">
          <span className="pd-eyebrow sky">SECURITY &amp; COMPLIANCE</span>
          <h1 className="seo-h1">
            陣営の大切な活動記録を守る、
            <br className="desktop-only" />
            <span className="text-gradient-animated">5つの安全設計</span>。
          </h1>
          <p className="seo-lead">
            「支援者とのメモが外に漏れないか」「ボランティアに管理画面まで見えてしまわないか」。政治活動の現場でいちばん気になる不安に対して、PoliStep の仕組みを分かりやすく公開しています。
          </p>
        </div>
      </section>

      <section className="pd-section pd-bg-warm">
        <div className="seo-container">
          <div className="pd-section-head">
            <span className="pd-eyebrow orange">SAFE BY DESIGN</span>
            <h2>安心して使うための取り組み</h2>
          </div>

          <div className="seo-security-grid">
            {SAFETY_PILLARS.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.num} className="seo-security-card">
                  <div className="seo-security-top">
                    <span className="seo-security-icon" style={{ background: item.bg, color: item.color }}>
                      <Icon size={20} />
                    </span>
                    <span className="seo-security-num">SAFE {item.num}</span>
                  </div>
                  <h3>{item.title}</h3>
                  <p>{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="pd-section pd-bg-white">
        <div className="seo-container-narrow">
          <div className="pd-section-head">
            <span className="pd-eyebrow sky">FAQ</span>
            <h2>セキュリティ・運用に関するよくある質問</h2>
          </div>

          <div className="seo-faq-stack">
            {[
              {
                q: '他の候補者や別の陣営に、うちの地図やメモが見られることはありますか？',
                a: 'ありません。データベースのアクセス制御（RLS）により、ご自身の認証アカウントまたは専用URLのチーム識別子に一致するデータのみ取得できる設計です。',
              },
              {
                q: 'ボランティアスタッフが誤ってピンを消してしまう心配はありますか？',
                a: 'ありません。データベース側でピンの削除権限を候補者（オーナー）アカウント本人のみに制限しているため、共有URLから誤操作で全件消える心配はありません。',
              },
              {
                q: '活動メモに個人情報を大量に入れても大丈夫ですか？',
                a: '現在は無料提供中のβ版サービスのため、クレジットカード情報やマイナンバー等の機微な情報、不要な個人情報の保存はお控えください。連絡先台帳の管理には用途に応じた専用運用を推奨しています。',
              },
              {
                q: '共有URLを知られた人がいたらどうすればよいですか？',
                a: '運用上の懸念がある場合は運営窓口（poliside.info@gmail.com）へご連絡ください。状況確認のうえ個別にご案内いたします。',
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

          <div className="seo-contact-box">
            <div className="seo-contact-main">
              <Mail size={18} color="#0284C7" />
              <div>
                <strong>お問い合わせ・データ削除のご相談</strong>
                <span>PoliStep運営事務局：poliside.info@gmail.com</span>
              </div>
            </div>
            <div className="seo-contact-links">
              <Link to="/privacy" className="btn-outline tap-scale">
                <FileText size={14} /> プライバシーポリシー
              </Link>
              <Link to="/legal" className="btn-outline tap-scale">
                <FileText size={14} /> 特商法表記
              </Link>
            </div>
          </div>
        </div>
      </section>
    </SeoPageLayout>
  );
}
