import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export default function Legal() {
  const navigate = useNavigate();

  return (
    <div className="page-container" style={{ background: 'var(--bg-main)', minHeight: '100vh', padding: '2rem 1rem' }}>
      <div style={{ maxWidth: '840px', margin: '0 auto', width: '100%' }}>
        <button 
          onClick={() => navigate(-1)} 
          className="btn-outline" 
          style={{ marginBottom: '1.5rem', display: 'inline-flex', alignItems: 'center', gap: '0.5rem', borderRadius: '9999px', padding: '0.5rem 1.25rem', fontSize: '0.9rem', color: '#1E293B', background: 'white' }}
        >
          <ArrowLeft size={16} /> 戻る
        </button>

        <div style={{ background: 'white', padding: '3rem 2.5rem', borderRadius: '24px', boxShadow: '0 10px 30px -5px rgba(0,0,0,0.05)', border: '1px solid #E2E8F0', lineHeight: 1.8, color: '#334155' }}>
          <h1 style={{ fontSize: '2rem', fontWeight: 900, color: '#0F172A', borderBottom: '2px solid #E2E8F0', paddingBottom: '1rem', marginBottom: '2rem', letterSpacing: '-0.5px' }}>
            特定商取引法に基づく表記
          </h1>

          <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '1rem' }}>
            <tbody>
              <tr>
                <th style={{ width: '32%', padding: '1.25rem 1rem', borderBottom: '1px solid #E2E8F0', backgroundColor: '#F8FAFC', textAlign: 'left', fontWeight: 'bold', color: '#1E293B', borderRadius: '8px 0 0 0' }}>販売事業者</th>
                <td style={{ padding: '1.25rem 1rem', borderBottom: '1px solid #E2E8F0' }}>高野洋介（屋号：PoliStep運営事務局）</td>
              </tr>
              <tr>
                <th style={{ padding: '1.25rem 1rem', borderBottom: '1px solid #E2E8F0', backgroundColor: '#F8FAFC', textAlign: 'left', fontWeight: 'bold', color: '#1E293B' }}>運営責任者</th>
                <td style={{ padding: '1.25rem 1rem', borderBottom: '1px solid #E2E8F0' }}>高野洋介</td>
              </tr>
              <tr>
                <th style={{ padding: '1.25rem 1rem', borderBottom: '1px solid #E2E8F0', backgroundColor: '#F8FAFC', textAlign: 'left', fontWeight: 'bold', color: '#1E293B' }}>所在地</th>
                <td style={{ padding: '1.25rem 1rem', borderBottom: '1px solid #E2E8F0' }}>個人事業主のため省略しております。ご請求いただきましたら、遅滞なく開示いたします。</td>
              </tr>
              <tr>
                <th style={{ padding: '1.25rem 1rem', borderBottom: '1px solid #E2E8F0', backgroundColor: '#F8FAFC', textAlign: 'left', fontWeight: 'bold', color: '#1E293B' }}>電話番号</th>
                <td style={{ padding: '1.25rem 1rem', borderBottom: '1px solid #E2E8F0' }}>個人事業主のため省略しております。ご請求いただきましたら、遅滞なく開示いたします。</td>
              </tr>
              <tr>
                <th style={{ padding: '1.25rem 1rem', borderBottom: '1px solid #E2E8F0', backgroundColor: '#F8FAFC', textAlign: 'left', fontWeight: 'bold', color: '#1E293B' }}>お問い合わせ窓口</th>
                <td style={{ padding: '1.25rem 1rem', borderBottom: '1px solid #E2E8F0' }}>
                  Eメール：poliside.info@gmail.com<br />
                  <span style={{ fontSize: '0.85rem', color: '#64748B' }}>（※原則メールにてお問い合わせください。）</span>
                </td>
              </tr>
              <tr>
                <th style={{ padding: '1.25rem 1rem', borderBottom: '1px solid #E2E8F0', backgroundColor: '#F8FAFC', textAlign: 'left', fontWeight: 'bold', color: '#1E293B' }}>販売価格</th>
                <td style={{ padding: '1.25rem 1rem', borderBottom: '1px solid #E2E8F0' }}>
                  各サービスの購入ページにて表示する価格<br />
                  ・<strong>PoliStart</strong>：完全無料（0円・試算は登録不要、保存は無料登録）<br />
                  ・<strong>PoliStep</strong>：完全無料（0円）<br />
                  ・<strong>PoliReport</strong>：フリープラン 0円 ／ スタンダードプラン 通常 月額980円（税込）<span style={{ color: '#109B6B', fontWeight: 700 }}> ※初回3ヶ月無料キャンペーン実施中</span><br />
                  <strong style={{ color: '#EA580C' }}>※「PoliSide（月額5,500円税込・税抜5,000円）」をご契約の方は、PoliDash 1選挙パスおよびPoliReportスタンダードプランの有料機能を追加料金なしでご利用いただけます。</strong>
                </td>
              </tr>
              <tr>
                <th style={{ padding: '1.25rem 1rem', borderBottom: '1px solid #E2E8F0', backgroundColor: '#F8FAFC', textAlign: 'left', fontWeight: 'bold', color: '#1E293B' }}>商品代金以外の必要料金</th>
                <td style={{ padding: '1.25rem 1rem', borderBottom: '1px solid #E2E8F0' }}>
                  銀行振込手数料（振込でお支払いの場合）、およびインターネット接続料金その他の電気通信回線の通信に関する費用はお客様にてご負担ください。
                </td>
              </tr>
              <tr>
                <th style={{ padding: '1.25rem 1rem', borderBottom: '1px solid #E2E8F0', backgroundColor: '#F8FAFC', textAlign: 'left', fontWeight: 'bold', color: '#1E293B' }}>支払方法</th>
                <td style={{ padding: '1.25rem 1rem', borderBottom: '1px solid #E2E8F0' }}>
                  クレジットカード決済（Stripe）または銀行振込<br />
                  <span style={{ fontSize: '0.85rem', color: '#64748B' }}>（※現在キャンペーン期間中はお支払いは発生しません。お手続き・振込先口座情報はキャンペーン終了後・有料プラン移行時にメール等にてご案内いたします。）</span>
                </td>
              </tr>
              <tr>
                <th style={{ padding: '1.25rem 1rem', borderBottom: '1px solid #E2E8F0', backgroundColor: '#F8FAFC', textAlign: 'left', fontWeight: 'bold', color: '#1E293B' }}>支払時期</th>
                <td style={{ padding: '1.25rem 1rem', borderBottom: '1px solid #E2E8F0' }}>
                  ・<strong>PoliReportスタンダードプラン（Stripe）</strong>：利用開始時にクレジットカード登録が必要（初回90日間0円、4ヶ月目となる91日目から毎月同日に自動決済）。無料期間内にアプリ内「契約管理・解約」から解約した場合、料金は一切発生しません。<br />
                  <span style={{ fontSize: '0.85rem', color: '#64748B' }}>（※フリープランはカード登録不要・0円で利用可能。銀行振込でのお支払いはご案内する期日までにお支払いいただきます。）</span>
                </td>
              </tr>
              <tr>
                <th style={{ padding: '1.25rem 1rem', borderBottom: '1px solid #E2E8F0', backgroundColor: '#F8FAFC', textAlign: 'left', fontWeight: 'bold', color: '#1E293B' }}>サービスの提供時期</th>
                <td style={{ padding: '1.25rem 1rem', borderBottom: '1px solid #E2E8F0' }}>アカウント登録手続き完了後、直ちにご利用いただけます（有料プラン移行時はご入金確認後に反映）。</td>
              </tr>
              <tr>
                <th style={{ padding: '1.25rem 1rem', borderBottom: '1px solid #E2E8F0', backgroundColor: '#F8FAFC', textAlign: 'left', fontWeight: 'bold', color: '#1E293B', borderRadius: '0 0 0 8px' }}>返品・キャンセルについて</th>
                <td style={{ padding: '1.25rem 1rem', borderBottom: '1px solid #E2E8F0' }}>
                  提供するサービスの性質上、購入後のキャンセルや返金はお受けできません。<br />
                  退会（解約）を希望される場合は、所定の手続きによりいつでも退会可能です。解約手続きが完了した月の末日をもってサービスの提供を終了します。
                </td>
              </tr>
            </tbody>
          </table>
          
          <div style={{ marginTop: '3rem', paddingTop: '1rem', borderTop: '1px solid #E2E8F0', fontSize: '0.9rem', color: '#64748B' }}>
            <p>改定日：2026年12月28日（制定日：2026年8月23日）</p>
            <p>PoliStep運営事務局</p>
          </div>
        </div>
      </div>
    </div>
  );
}
