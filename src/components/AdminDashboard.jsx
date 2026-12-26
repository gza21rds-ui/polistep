import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Share2, Map, Activity, Target, LogOut, Copy, Check, Search, HelpCircle, Download,
  Users, FileText, Mail, Pin, CheckCircle2, Megaphone, UserCheck, Calendar, Flame, ShieldCheck, Rocket, ArrowRight
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import SnsShareGenerator from './SnsShareGenerator';
import DashboardMapPreview from './DashboardMapPreview';
import DashboardTour from './DashboardTour';
import CircularProgress from './CircularProgress';
import SuiteAppBar from './common/SuiteAppBar';
import useNoIndex from '../hooks/useNoIndex';
import { fetchUserStartData } from '../lib/startStorage';
import {
  START_TASKS,
  computeTaskDueDate,
  formatFuzzyScheduleLabel,
  formatShortJapaneseDate,
  getElectionType,
} from '../data/startMasterData';

export default function AdminDashboard() {
  useNoIndex();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [pins, setPins] = useState([]);
  const [stats, setStats] = useState({ absent: 0, flyer: 0, talked: 0, poster: 0, speech: 0, station_flyer: 0, flyerCount: 0, poster_ok: 0, tsujidachi: 0 });
  const [statsToday, setStatsToday] = useState({ absent: 0, flyer: 0, talked: 0, poster: 0, speech: 0, station_flyer: 0, flyerCount: 0, poster_ok: 0, tsujidachi: 0 });
  const [copied, setCopied] = useState(false);
  const [snsModalVisible, setSnsModalVisible] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [tourRun, setTourRun] = useState(false);
  const [selectedImageForModal, setSelectedImageForModal] = useState(null);
  const [isOwner, setIsOwner] = useState(false);
  const [startSummary, setStartSummary] = useState(null);

  const fetchAndAggregatePins = async (teamId) => {
    const { data: pinsData } = await supabase.from('pins').select('*').eq('team_id', teamId);
    if (!pinsData) return;

    setPins(pinsData);
    const newStats = { absent: 0, flyer: 0, talked: 0, poster: 0, speech: 0, station_flyer: 0, flyerCount: 0, poster_ok: 0, tsujidachi: 0 };
    const newStatsToday = { absent: 0, flyer: 0, talked: 0, poster: 0, speech: 0, station_flyer: 0, flyerCount: 0, poster_ok: 0, tsujidachi: 0 };

    const toJstDateStr = (dateInput) => {
      const d = new Date(dateInput);
      const jst = new Date(d.getTime() + 9 * 60 * 60 * 1000);
      return jst.toISOString().split('T')[0];
    };
    const todayStr = toJstDateStr(new Date());

    pinsData.forEach(pin => {
      const isToday = pin.created_at && toJstDateStr(pin.created_at) === todayStr;

      if (pin.type === 'apartment') {
        let aptTalked = 0;
        let aptAbsent = 0;
        if (pin.memo && pin.memo.startsWith('{')) {
          try {
            const obj = JSON.parse(pin.memo);
            aptTalked = Number(obj.talkedCount) || 0;
            aptAbsent = Number(obj.absentCount) || 0;
          } catch(e) {}
        }
        newStats.talked += aptTalked;
        newStats.absent += aptAbsent;
        if (isToday) {
          newStatsToday.talked += aptTalked;
          newStatsToday.absent += aptAbsent;
        }
        return;
      }

      if (newStats[pin.type] !== undefined) newStats[pin.type]++;
      if (pin.type === 'station_flyer') {
        newStats.flyerCount += (pin.action_count || 1);
      }

      if (isToday) {
        if (newStatsToday[pin.type] !== undefined) newStatsToday[pin.type]++;
        if (pin.type === 'station_flyer') {
          newStatsToday.flyerCount += (pin.action_count || 1);
        }
      }
    });
    setStats(newStats);
    setStatsToday(newStatsToday);
  };

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) {
        navigate('/auth');
        return;
      }
      
      supabase.from('users').select('*').eq('id', session.user.id).single()
        .then(({ data, error }) => {
          if (error || data.role !== 'admin') {
            navigate('/auth');
            return;
          }
          setUser(data);
          
          // 初回ログイン時のみチュートリアル自動実行（一度起動したら即フラグ保存）
          const tourKey = `polistep_tour_seen_${data.id}`;
          const tourSeen = localStorage.getItem(tourKey) || localStorage.getItem('polistep_dashboard_tour_seen');
          if (!tourSeen) {
            localStorage.setItem(tourKey, 'true');
            localStorage.setItem('polistep_dashboard_tour_seen', 'true');
            setTimeout(() => setTourRun(true), 800);
          }
          
          fetchAndAggregatePins(data.team_id);
          supabase.rpc('owner_is_me').then(({ data: ownerOk }) => {
            if (ownerOk === true) setIsOwner(true);
          });
          fetchUserStartData(data.id)
            .then(({ profile: sp, taskStates: st }) => {
              const activeTasks = START_TASKS.filter((t) => st[t.key]?.status !== 'not_applicable');
              const doneCount = activeTasks.filter((t) => st[t.key]?.status === 'done').length;
              const noticeDate = sp?.notice_date || data.election_date || '';
              const votingDate = sp?.voting_date || '';
              const electionType = sp?.election_type || 'city_assembly';
              const nextTask = activeTasks.find((t) => st[t.key]?.status !== 'done') || null;
              const nextDueLabel = nextTask
                ? st[nextTask.key]?.custom_due_date
                  ? `確定 ${formatShortJapaneseDate(st[nextTask.key].custom_due_date)}`
                  : formatFuzzyScheduleLabel(nextTask, noticeDate, votingDate, electionType)
                : '';
              setStartSummary({
                hasProfile: Boolean(sp),
                electionLabel: getElectionType(electionType).shortLabel,
                doneCount,
                totalCount: activeTasks.length,
                nextTaskTitle: nextTask?.title || '',
                nextDueLabel,
              });
            })
            .catch(() => {});
        });
    });
  }, [navigate]);

  useEffect(() => {
    if (!user?.team_id) return;
    const channel = supabase.channel(`admin-pins-${user.team_id}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'pins', filter: `team_id=eq.${user.team_id}` }, () => {
        fetchAndAggregatePins(user.team_id);
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user?.team_id]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/auth');
  };

  const getShareUrl = () => {
    const base = window.location.origin;
    return `${base}/m/${user.team_id}`;
  };

  const getShareMessage = () => {
    const url = getShareUrl();
    return `【PoliStep 陣営共有マップのご案内】
以下のURLをタップして、活動マップを開いてください！

面倒なアプリのインストールやアカウント登録は一切不要です。
URLを開くだけで、すぐにチームと同じマップを共有して活動できます。

👇 マップを開く
${url}`;
  };

  const handleCopyLink = async () => {
    const text = getShareMessage();
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      const textArea = document.createElement('textarea');
      textArea.value = text;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (!user) return <div style={{ padding: '2rem', textAlign: 'center' }}>読み込み中...</div>;

  // 目標計算（flyerCountは枚数なのでアクション回数合算から除外）
  const totalActions = stats.absent + stats.flyer + stats.talked + stats.poster + stats.poster_ok + stats.speech + stats.station_flyer + stats.tsujidachi;
  const targetActions = user.target_actions || 1000;
  
  let daysLeft = 30; // default
  let dailyTarget;
  if (user.election_date) {
    const diffTime = new Date(user.election_date) - new Date();
    daysLeft = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    if (daysLeft < 1) daysLeft = 1;
  }
  dailyTarget = Math.ceil((targetActions - totalActions) / daysLeft);
  if (dailyTarget < 0) dailyTarget = 0;

  const talkedLogs = pins
    .flatMap(pin => {
      if (pin.type === 'talked' && pin.memo) {
        let name = '';
        let content = pin.memo;
        let imageUrl = null;
        if (pin.memo.startsWith('{')) {
          try {
            const obj = JSON.parse(pin.memo);
            if (obj.name !== undefined) name = obj.name;
            if (obj.content !== undefined) content = obj.content;
            if (obj.imageUrl !== undefined) imageUrl = obj.imageUrl;
          } catch(e) {}
        }
        return [{ ...pin, parsedName: name, parsedContent: content, parsedImageUrl: imageUrl }];
      }

      if (pin.type === 'apartment' && pin.memo && pin.memo.startsWith('{')) {
        try {
          const obj = JSON.parse(pin.memo);
          const buildingName = obj.buildingName || '';
          const rooms = Array.isArray(obj.rooms) ? obj.rooms : [];
          return rooms.map((r, idx) => {
            const prefix = buildingName
              ? `【${buildingName}${r.room ? ` ${r.room}号室` : ''}】`
              : (r.room ? `【${r.room}号室】` : '');
            return {
              ...pin,
              id: `${pin.id}_${r.id || idx}`,
              created_at: r.createdAt || pin.created_at,
              parsedName: `${prefix}${r.name || (prefix ? '' : 'お名前なし')}`,
              parsedContent: r.content || '',
              parsedImageUrl: null,
            };
          });
        } catch(e) {
          return [];
        }
      }

      return [];
    })
    .filter(pin => {
      if (!searchText.trim()) return true;
      const q = searchText.toLowerCase();
      return (pin.parsedName && pin.parsedName.toLowerCase().includes(q)) || 
             (pin.parsedContent && pin.parsedContent.toLowerCase().includes(q));
    })
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

  return (
    <div className="page-container" style={{ padding: 0 }}>
      {/* スイート共通アプリ切替バー */}
      <SuiteAppBar activeApp="polistep" user={user} />

      {/* チュートリアルツアー */}
      <DashboardTour run={tourRun} onFinish={() => setTourRun(false)} />

      <header className="glass-header admin-glass-header" style={{ position: 'relative', top: 'auto', zIndex: 90 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <Link to="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }} title="トップ画面へ戻る">
            <img src="/polistep_logo_new.jpg?v=4" alt="PoliStep Logo" style={{ width: '28px', height: '28px', borderRadius: '8px', boxShadow: '0 2px 6px rgba(0,0,0,0.1)' }} />
            <h2 className="logo-text" style={{ fontSize: '1.25rem', letterSpacing: '-0.5px', margin: 0 }}>PoliStep</h2>
          </Link>
          <button
            onClick={() => setTourRun(true)}
            className="btn-header-outline"
            style={{ fontSize: '0.8rem', padding: '0.35rem 0.65rem', display: 'flex', alignItems: 'center', gap: '0.25rem', color: '#0284C7', borderColor: '#BAE6FD', background: '#F0F9FF' }}
            title="使い方チュートリアルを開始"
          >
            <HelpCircle size={14} /> <span className="guide-text">使い方ガイド</span>
          </button>
        </div>
        <div className="admin-header-controls">
          {isOwner && (
            <Link
              to="/owner"
              className="btn-header-outline"
              style={{
                color: '#0F172A',
                borderColor: '#CBD5E1',
                background: '#F8FAFC',
                textDecoration: 'none',
                fontWeight: 800,
              }}
              title="運営者専用ユーザー管理画面"
            >
              <ShieldCheck size={15} color="#0284C7" /> <span>オーナー管理</span>
            </Link>
          )}
          <Link to={`/m/${user.team_id}`} className="btn-fire btn-header-action" style={{ color: 'white', textDecoration: 'none' }}>
            <Map size={16} /> <span>マップ</span>
          </Link>
          <button onClick={handleLogout} className="btn-header-outline">
            <LogOut size={16} /> <span>ログアウト</span>
          </button>
        </div>
      </header>

      <main className="admin-main-content" style={{ maxWidth: '1100px', margin: '0 auto', width: '100%', display: 'flex', flexDirection: 'column', gap: '2.25rem' }}>
        
        {/* 陣営名ヘッダー ＆ カウントダウンバッジ */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', borderBottom: '1px solid var(--border-light)', paddingBottom: '1.25rem', animation: 'fadeInUp 0.6s ease-out' }}>
          <div>
            <h1 className="candidate-name" style={{ fontSize: '1.85rem', fontWeight: 900, letterSpacing: '-0.5px', color: 'var(--text-main)' }}>{user.display_name} 陣営</h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', fontWeight: 600 }}>管理者ダッシュボード</p>
          </div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', background: '#F0F9FF', border: '1px solid #BAE6FD', padding: '0.5rem 1rem', borderRadius: '9999px', boxShadow: 'var(--shadow-sm)' }}>
            <Calendar size={16} color="#0284C7" />
            <span style={{ fontSize: '0.875rem', fontWeight: 700, color: '#1E40AF' }}>
              目標日まで あと <strong style={{ fontSize: '1.15rem', color: '#0369A1' }}>{daysLeft}</strong> 日
            </span>
          </div>
        </div>

        {/* 1. 必勝プログレスバー群（最上部に配置して今日の目標達成率を即座に把握） */}
        <div id="tour-progress-bar" className="progress-cards-grid">
          {/* 個別訪問（対話）進捗 */}
          <section className="progress-card">
            <div className="progress-card-header">
              <h3 style={{ fontSize: '1.05rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#0C4A6E', margin: 0 }}>
                <Users size={18} color="#EA580C" /> 訪問・対話の進捗
              </h3>
              <Link to="/onboarding" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.2rem', fontSize: '0.75rem', color: '#0284C7', textDecoration: 'none', background: '#F0F9FF', padding: '0.35rem 0.65rem', borderRadius: '6px', fontWeight: 700 }}>
                再設定
              </Link>
            </div>
            
            <div className="progress-card-content">
              {/* ドーナツチャート */}
              <div className="progress-chart-desktop">
                <CircularProgress 
                  percentage={Math.min(100, (stats.talked / (user.target_visits || 1)) * 100)} 
                  color="#EA580C" 
                  valueText={stats.talked.toString()} 
                  size={110}
                  strokeWidth={11}
                />
              </div>
              <div className="progress-chart-mobile">
                <CircularProgress 
                  percentage={Math.min(100, (stats.talked / (user.target_visits || 1)) * 100)} 
                  color="#EA580C" 
                  valueText={stats.talked.toString()} 
                  size={76}
                  strokeWidth={8}
                />
              </div>
              
              {/* 数値詳細とバー */}
              <div className="progress-card-detail" style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.75rem', width: '100%' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                  <span style={{ color: '#64748B', fontSize: '0.85rem', fontWeight: 700 }}>目標</span>
                  <span style={{ fontSize: '1.2rem', fontWeight: 900, color: '#1E293B' }}>{user.target_visits?.toLocaleString() || '---'} <span style={{ fontSize: '0.8rem', color: '#64748B' }}>件</span></span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', borderBottom: '1px dashed #E2E8F0', paddingBottom: '0.35rem' }}>
                  <span style={{ color: '#64748B', fontSize: '0.85rem', fontWeight: 700 }}>実績</span>
                  <div style={{ textAlign: 'right' }}>
                    <span style={{ fontSize: '1.25rem', fontWeight: 900, color: '#EA580C' }}>{stats.talked.toLocaleString()}</span>
                    <span style={{ color: '#64748B', fontSize: '0.85rem', fontWeight: 700 }}> / {user.target_visits?.toLocaleString() || '---'} 件</span>
                  </div>
                </div>
                
                <div style={{ background: '#FFF7ED', padding: '0.5rem 0.75rem', borderRadius: 'var(--radius-md)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', border: '1px solid #FFEDD5' }}>
                  <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#9A3412', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                    <Flame size={14} color="#EA580C" /> 1日ノルマ
                  </span>
                  <span style={{ fontSize: '0.95rem', fontWeight: 900, color: '#EA580C' }}>
                    {Math.max(0, Math.ceil(((user.target_visits || 0) - stats.talked) / daysLeft)).toLocaleString()} <span style={{ fontSize: '0.7rem', color: '#9A3412' }}>件/日</span>
                  </span>
                </div>

                <div>
                  <div className="progress-container" style={{ height: '0.65rem', background: '#E2E8F0', borderRadius: '9999px', overflow: 'hidden' }}>
                    <div className="progress-fill" style={{ '--target-width': `${Math.min(100, (stats.talked / (user.target_visits || 1)) * 100)}%`, fontSize: '0.65rem', background: '#EA580C', display: 'flex', alignItems: 'center', padding: ((stats.talked / (user.target_visits || 1)) * 100) > 12 ? '0 0.4rem' : '0', fontWeight: 'bold', color: 'white' }}>
                      {((stats.talked / (user.target_visits || 1)) * 100) > 12 ? `${((stats.talked / (user.target_visits || 1)) * 100).toFixed(0)}%` : ''}
                    </div>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '0.25rem' }}>
                    <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#64748B' }}>
                      残 {(user.target_visits || 0) > stats.talked ? ((user.target_visits || 0) - stats.talked).toLocaleString() : 0} 件
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* ビラ・チラシ配布の進捗 */}
          <section className="progress-card">
            <div className="progress-card-header">
              <h3 style={{ fontSize: '1.05rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#0C4A6E', margin: 0 }}>
                <FileText size={18} color="#0284C7" /> ビラ配布の進捗
              </h3>
            </div>
            
            <div className="progress-card-content">
              {/* ドーナツチャート */}
              <div className="progress-chart-desktop">
                <CircularProgress 
                  percentage={Math.min(100, ((stats.absent + stats.flyer + (stats.flyerCount || 0)) / (user.target_flyers || 1)) * 100)} 
                  color="#0284C7" 
                  valueText={(stats.absent + stats.flyer + (stats.flyerCount || 0)).toString()} 
                  size={110}
                  strokeWidth={11}
                />
              </div>
              <div className="progress-chart-mobile">
                <CircularProgress 
                  percentage={Math.min(100, ((stats.absent + stats.flyer + (stats.flyerCount || 0)) / (user.target_flyers || 1)) * 100)} 
                  color="#0284C7" 
                  valueText={(stats.absent + stats.flyer + (stats.flyerCount || 0)).toString()} 
                  size={76}
                  strokeWidth={8}
                />
              </div>
              
              {/* 数値詳細とバー */}
              <div className="progress-card-detail" style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.75rem', width: '100%' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                  <span style={{ color: '#64748B', fontSize: '0.85rem', fontWeight: 700 }}>目標</span>
                  <span style={{ fontSize: '1.2rem', fontWeight: 900, color: '#1E293B' }}>{user.target_flyers?.toLocaleString() || '---'} <span style={{ fontSize: '0.8rem', color: '#64748B' }}>枚</span></span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', borderBottom: '1px dashed #E2E8F0', paddingBottom: '0.35rem' }}>
                  <span style={{ color: '#64748B', fontSize: '0.85rem', fontWeight: 700 }}>実績</span>
                  <div style={{ textAlign: 'right' }}>
                    <span style={{ fontSize: '1.25rem', fontWeight: 900, color: '#0284C7' }}>{(stats.absent + stats.flyer + (stats.flyerCount || 0)).toLocaleString()}</span>
                    <span style={{ color: '#64748B', fontSize: '0.85rem', fontWeight: 700 }}> / {user.target_flyers?.toLocaleString() || '---'} 枚</span>
                  </div>
                </div>
                
                <div style={{ background: '#F0F9FF', padding: '0.5rem 0.75rem', borderRadius: 'var(--radius-md)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', border: '1px solid #E0F2FE' }}>
                  <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#1E40AF', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                    <Flame size={14} color="#0284C7" /> 1日ノルマ
                  </span>
                  <span style={{ fontSize: '0.95rem', fontWeight: 900, color: '#0369A1' }}>
                    {Math.max(0, Math.ceil(((user.target_flyers || 0) - (stats.absent + stats.flyer + (stats.flyerCount || 0))) / daysLeft)).toLocaleString()} <span style={{ fontSize: '0.7rem', color: '#1E40AF' }}>枚/日</span>
                  </span>
                </div>

                <div>
                  <div className="progress-container" style={{ height: '0.65rem', background: '#E2E8F0', borderRadius: '9999px', overflow: 'hidden' }}>
                    <div className="progress-fill" style={{ '--target-width': `${Math.min(100, ((stats.absent + stats.flyer + (stats.flyerCount || 0)) / (user.target_flyers || 1)) * 100)}%`, fontSize: '0.65rem', background: '#0284C7', display: 'flex', alignItems: 'center', padding: (((stats.absent + stats.flyer + (stats.flyerCount || 0)) / (user.target_flyers || 1)) * 100) > 12 ? '0 0.4rem' : '0', fontWeight: 'bold', color: 'white' }}>
                      {(((stats.absent + stats.flyer + (stats.flyerCount || 0)) / (user.target_flyers || 1)) * 100) > 12 ? `${(((stats.absent + stats.flyer + (stats.flyerCount || 0)) / (user.target_flyers || 1)) * 100).toFixed(0)}%` : ''}
                    </div>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '0.25rem' }}>
                    <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#64748B' }}>
                      残 {(user.target_flyers || 0) > (stats.absent + stats.flyer + (stats.flyerCount || 0)) ? ((user.target_flyers || 0) - (stats.absent + stats.flyer + (stats.flyerCount || 0))).toLocaleString() : 0} 枚
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* 1.5 PoliStart（出馬手続き・締切ナビ）連携カード */}
        <section
          style={{
            background: 'linear-gradient(135deg, #F0F9FF 0%, #FFFFFF 55%, #FFF7ED 100%)',
            border: '1.5px solid #BAE6FD',
            borderRadius: 'var(--radius-lg)',
            padding: '1.1rem 1.35rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '1rem',
            boxShadow: 'var(--shadow-sm)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', flex: '1 1 300px' }}>
            <div
              style={{
                width: '42px',
                height: '42px',
                borderRadius: '12px',
                background: '#0284C7',
                color: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <Rocket size={20} />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                <strong style={{ fontSize: '0.98rem', color: '#0F172A' }}>
                  PoliStart（出馬手続き・締切ナビ）
                </strong>
                {startSummary && (
                  <span
                    style={{
                      fontSize: '0.72rem',
                      fontWeight: 800,
                      padding: '0.15rem 0.55rem',
                      borderRadius: '9999px',
                      background: '#E0F2FE',
                      color: '#0369A1',
                    }}
                  >
                    {startSummary.doneCount} / {startSummary.totalCount} 完了
                  </span>
                )}
              </div>
              <div style={{ fontSize: '0.82rem', color: '#475569', marginTop: '0.2rem', fontWeight: 600 }}>
                {startSummary?.nextTaskTitle ? (
                  <>
                    次の手続き：{startSummary.nextTaskTitle}
                    {startSummary.nextDueLabel ? `（${startSummary.nextDueLabel}）` : ''}
                  </>
                ) : (
                  '供託金・公費負担上限・必要書類＆告示日からの逆算スケジュールを同じアカウントで管理できます。'
                )}
              </div>
            </div>
          </div>

          <Link
            to="/start"
            className="btn-primary tap-scale"
            style={{
              padding: '0.6rem 1.15rem',
              fontSize: '0.84rem',
              borderRadius: '9999px',
              whiteSpace: 'nowrap',
            }}
          >
            PoliStart を開く <ArrowRight size={15} />
          </Link>
        </section>

        {/* 2. マッププレビュー ＆ スタッフ共有ハブ（第2階層） */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '1.75rem', alignItems: 'stretch' }}>
          {/* マッププレビュー */}
          <section style={{ height: '100%', minHeight: '340px' }}>
            <DashboardMapPreview pins={pins} teamId={user.team_id} />
          </section>

          {/* スタッフ共有リンク */}
          <section id="tour-share-link" className="glass-card dashboard-card-clean" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', background: '#FFFFFF', border: '1px solid var(--border-light)', borderRadius: 'var(--radius-lg)' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
                <div style={{ width: '40px', height: '40px', borderRadius: 'var(--radius-md)', background: '#F0F9FF', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Share2 size={20} color="#0284C7" />
                </div>
                <div>
                  <h3 className="heading-responsive-tight" style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--text-main)' }}>スタッフ共有リンク</h3>
                  <span style={{ fontSize: '0.75rem', color: '#16A34A', fontWeight: 700 }}>● アカウント登録不要で即日利用可能</span>
                </div>
              </div>
              <p style={{ color: 'var(--text-muted)', marginBottom: '1rem', fontSize: '0.9rem', lineHeight: 1.7 }}>
                以下のURLをスタッフや支援者にLINE・メールで共有するだけで、同じマップを共有して手分け作業を行えます。
              </p>
            </div>
            
            <div style={{ display: 'flex', gap: '0.75rem', flexDirection: 'column' }}>
              <div style={{ width: '100%', padding: '0.75rem 1rem', background: '#F8FAFC', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-light)', fontSize: '0.825rem', color: '#334155', wordBreak: 'break-all', fontFamily: 'monospace' }}>
                {getShareUrl()}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <button 
                  className="btn-premium tap-scale" 
                  style={{ borderRadius: 'var(--radius-md)', gap: '0.5rem', padding: '0.75rem 1rem', fontSize: '0.9rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                  onClick={handleCopyLink}
                >
                  {copied ? <><Check size={16} /> コピー済</> : <><Copy size={16} /> URLコピー</>}
                </button>
                <a
                  href={`https://line.me/R/msg/text/?${encodeURIComponent(`【PoliStep】本日の活動マップURLです。タップして記録を開始してください！\n${getShareUrl()}`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-line tap-scale"
                  style={{ padding: '0.75rem 1rem', fontSize: '0.9rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem', borderRadius: 'var(--radius-md)' }}
                >
                  LINEで送る
                </a>
              </div>
            </div>
          </section>
        </div>

        {/* 3. 全体の活動サマリー（脱・多色病: 洗練されたクリーンなメトリクスカード） */}
        <section id="tour-summary-cards" className="glass-card dashboard-card-clean" style={{ background: '#FFFFFF', border: '1px solid var(--border-light)', borderRadius: 'var(--radius-lg)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.75rem', flexWrap: 'wrap', gap: '0.75rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div style={{ width: '40px', height: '40px', borderRadius: 'var(--radius-md)', background: '#F1F5F9', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Activity size={20} color="#0F172A" />
              </div>
              <div>
                <h3 className="heading-responsive-tight" style={{ fontSize: 'clamp(1.05rem, 3.5vw, 1.25rem)', fontWeight: 800, color: 'var(--text-main)' }}>活動種別ごとの実績サマリー</h3>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>全メンバーによる活動実績のリアルタイム合計</p>
              </div>
            </div>
            <button onClick={() => setSnsModalVisible(true)} className="btn-outline tap-scale" style={{ borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.65rem 1.25rem', fontSize: '0.875rem', fontWeight: 700 }}>
              <Share2 size={16} /> SNS用日報画像を出力
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
            {[
              { key: 'absent', label: '留守（投函）', unit: '件', bg: '#EFF6FF', color: '#2563EB', Icon: Mail },
              { key: 'talked', label: 'ご挨拶・対話', unit: '件', bg: '#FFF7ED', color: '#EA580C', Icon: Users },
              { key: 'station_flyer', label: '駅頭ビラ', unit: '回', bg: '#F0F9FF', color: '#0284C7', Icon: FileText },
              { key: 'poster', label: 'ポスター貼付', unit: '箇所', bg: '#FEF2F2', color: '#DC2626', Icon: Pin },
              { key: 'poster_ok', label: 'ポスター許可', unit: '件', bg: '#F0FDF4', color: '#16A34A', Icon: CheckCircle2 },
              { key: 'speech', label: '街頭演説', unit: '回', bg: '#FAF5FF', color: '#7C3AED', Icon: Megaphone },
              { key: 'tsujidachi', label: '辻立ち（交差点等）', unit: '時間', bg: '#F0FDFA', color: '#0D9488', Icon: UserCheck },
            ].map(({ key, label, unit, bg, color, Icon }) => {
              const todayCount = statsToday[key] || 0;
              return (
                <div key={key} className="metric-card-clean">
                  <div className="metric-icon-bubble" style={{ background: bg, color }}>
                    <Icon size={22} />
                  </div>
                  <div className="metric-content-box">
                    <div className="metric-label-clean" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.4rem', flexWrap: 'wrap' }}>
                      <span>{label}</span>
                      {todayCount > 0 && (
                        <span style={{ fontSize: '0.7rem', fontWeight: 800, color: '#047857', background: '#D1FAE5', padding: '0.1rem 0.45rem', borderRadius: '9999px' }}>
                          本日 +{todayCount}
                        </span>
                      )}
                    </div>
                    <div className="metric-value-clean">{(stats[key] || 0).toLocaleString()} <span className="metric-unit-clean">{unit}</span></div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* 4. ご挨拶・対話ログ検索（タイムライン） */}
        <section id="tour-timeline" className="glass-card dashboard-card-clean" style={{ width: '100%' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '0.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <Search size={24} color="var(--primary)" />
                <h3 className="heading-responsive-tight" style={{ fontSize: 'clamp(1.1rem, 3.5vw, 1.35rem)', fontWeight: 800, color: 'var(--text-main)' }}>ご挨拶・対話ログ検索</h3>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '0.85rem', color: '#64748B', background: '#F1F5F9', padding: '0.35rem 0.75rem', borderRadius: '9999px', fontWeight: 600 }}>
                  {talkedLogs.length} 件の対話メモ
                </span>
                {talkedLogs.length > 0 && (
                  <button
                    onClick={() => {
                      const escapeCsv = (val) => {
                        const s = String(val ?? '').replace(/"/g, '""');
                        return `"${s}"`;
                      };
                      const header = ['日時', 'ステータス', 'お名前', '対話メモ', '緯度', '経度'];
                      const rows = talkedLogs.map((l) => [
                        new Date(l.created_at).toLocaleString('ja-JP'),
                        l.type,
                        l.parsedName || '',
                        l.parsedContent || '',
                        l.lat,
                        l.lng,
                      ]);
                      const csvContent = '\uFEFF' + [header, ...rows].map(r => r.map(escapeCsv).join(',')).join('\r\n');
                      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement('a');
                      a.href = url;
                      a.download = `polistep_talk_logs_${new Date().toISOString().split('T')[0]}.csv`;
                      a.click();
                      URL.revokeObjectURL(url);
                    }}
                    className="btn-outline tap-scale"
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', padding: '0.35rem 0.75rem', fontSize: '0.8rem', fontWeight: 700, borderRadius: '9999px' }}
                  >
                    <Download size={14} /> CSV出力
                  </button>
                )}
              </div>
            </div>
            
            <div style={{ marginBottom: '1.5rem', position: 'relative' }}>
              <input 
                type="text" 
                placeholder="お名前や会話内容で検索..." 
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                style={{ width: '100%', padding: '0.875rem 1rem', paddingRight: searchText ? '2.5rem' : '1rem', borderRadius: '12px', border: '1.5px solid #E2E8F0', fontSize: '1rem', outline: 'none', transition: 'border-color 0.2s' }}
              />
              {searchText && (
                <button
                  onClick={() => setSearchText('')}
                  style={{ position: 'absolute', right: '0.75rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: '#94A3B8', fontSize: '1.2rem', cursor: 'pointer', padding: '0.25rem' }}
                >
                  &times;
                </button>
              )}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxHeight: '500px', overflowY: 'auto', paddingRight: '0.5rem' }}>
              {talkedLogs.length === 0 ? (
                <p style={{ color: '#64748B', textAlign: 'center', padding: '2rem 0' }}>該当する記録がありません。</p>
              ) : (
                talkedLogs.map(log => (
                  <div key={log.id} style={{ background: '#F8FAFC', padding: '1.25rem', borderRadius: '12px', border: '1px solid #E2E8F0', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontWeight: 'bold', color: '#1E293B', fontSize: '1.15rem' }}>
                        {log.parsedName ? log.parsedName : 'お名前なし'}
                      </span>
                      <span style={{ fontSize: '0.85rem', color: '#64748B' }}>
                        {new Date(log.created_at).toLocaleString('ja-JP')}
                      </span>
                    </div>

                    {log.parsedContent && (
                      <p style={{ margin: 0, color: '#334155', lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>
                        {log.parsedContent}
                      </p>
                    )}

                    {/* 添付写真の表示 */}
                    {log.parsedImageUrl && (
                      <div style={{ marginTop: '0.25rem' }}>
                        <img
                          src={log.parsedImageUrl}
                          alt="対話メモ写真"
                          onClick={() => setSelectedImageForModal(log.parsedImageUrl)}
                          style={{
                            maxWidth: '180px',
                            maxHeight: '130px',
                            borderRadius: '8px',
                            objectFit: 'cover',
                            cursor: 'pointer',
                            border: '1px solid #CBD5E1',
                            boxShadow: '0 2px 6px rgba(0,0,0,0.06)',
                            transition: 'transform 0.2s'
                          }}
                          title="クリックして拡大"
                        />
                      </div>
                    )}

                    <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '0.25rem' }}>
                      <Link to={`/m/${user.team_id}?lat=${log.lat}&lng=${log.lng}`} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.9rem', color: '#0284C7', textDecoration: 'none', background: '#F0F9FF', padding: '0.4rem 0.8rem', borderRadius: '8px', fontWeight: 600 }}>
                        <Map size={16} /> マップで見る
                      </Link>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>

        {/* 5. 出撃ボタン */}
        <div id="tour-action-button" style={{ marginTop: '1rem', display: 'flex', justifyContent: 'center', animation: 'fadeInUp 0.8s 0.2s forwards' }}>
          <Link to={`/m/${user.team_id}`} className="btn-fire btn-huge-action" style={{ color: 'white', textDecoration: 'none' }}>
            <Map size={20} /> マップを開いて自ら活動する
          </Link>
        </div>
      </main>

      {/* 写真拡大プレビューモーダル */}
      {selectedImageForModal && (
        <div 
          onClick={() => setSelectedImageForModal(null)} 
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100vw',
            height: '100vh',
            background: 'rgba(15, 23, 42, 0.85)',
            backdropFilter: 'blur(6px)',
            zIndex: 10000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1.5rem',
            cursor: 'zoom-out'
          }}
        >
          <div style={{ position: 'relative', maxWidth: '90vw', maxHeight: '90vh' }}>
            <img 
              src={selectedImageForModal} 
              alt="写真拡大表示" 
              style={{ maxWidth: '100%', maxHeight: '90vh', borderRadius: '12px', boxShadow: '0 20px 50px rgba(0,0,0,0.5)', objectFit: 'contain' }} 
            />
            <button
              onClick={() => setSelectedImageForModal(null)}
              style={{
                position: 'absolute',
                top: '-12px',
                right: '-12px',
                background: 'white',
                border: 'none',
                borderRadius: '50%',
                width: '36px',
                height: '36px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.25rem',
                cursor: 'pointer',
                fontWeight: 'bold',
                boxShadow: '0 4px 12px rgba(0,0,0,0.3)'
              }}
            >
              &times;
            </button>
          </div>
        </div>
      )}

      {/* SNS共有モーダル */}
      <SnsErrorBoundary>
        <SnsShareGenerator visible={snsModalVisible} onClose={() => setSnsModalVisible(false)} stats={stats} statsToday={statsToday} user={user} />
      </SnsErrorBoundary>
    </div>
  );
}

class SnsErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="overlay">
          <div className="modal-content" style={{ padding: '2rem', background: '#FEE2E2', color: '#991B1B', borderRadius: '12px' }}>
            <h3>エラーが発生しました</h3>
            <p>{this.state.error && this.state.error.toString()}</p>
            <button onClick={() => this.setState({ hasError: false })} className="btn-outline">閉じる</button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
