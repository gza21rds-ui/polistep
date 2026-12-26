#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
PoliStep Static Pre-rendered SEO/AEO Guide Generator
Generates crawlable static HTML pages under public/guides/ (copied verbatim by Vite into dist/guides/),
exports src/data/polistepGuides.json for the React LP showcase,
and syncs public/sitemap.xml & public/llms.txt.
"""

import html as html_lib
import json
import os
import re

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
GUIDES_DIR = os.path.join(BASE_DIR, "public", "guides")
GUIDES_JSON_PATH = os.path.join(BASE_DIR, "src", "data", "polistepGuides.json")
GENERATED_GUIDES_PATH = os.path.join(BASE_DIR, "src", "data", "generated_guides.json")
ECOSYSTEM_ARTICLES_PATH = os.path.join(BASE_DIR, "src", "data", "ecosystemArticles.json")
INDEX_HTML_PATH = os.path.join(BASE_DIR, "index.html")
SITEMAP_PATH = os.path.join(BASE_DIR, "public", "sitemap.xml")
LLMS_PATH = os.path.join(BASE_DIR, "public", "llms.txt")
GA_ID = "G-6WMVBF786R"

GUIDES = [
    {
        "slug": "door-to-door-activity-map-dx",
        "category": "地域活動マッピング",
        "title": "紙の住宅地図は卒業！スマホ地図で重複訪問ゼロを実現する地域活動マッピング実践ガイド",
        "description": "政治活動の地域回り・ポスティング・2連ポスター交渉で紙の住宅地図を使う非効率を解消。スマホ地図アプリ「PoliStep」で留守・対話・ポスター許可をリアルタイム管理する実践手順を解説します。",
        "tldr": "紙の住宅地図と蛍光ペンでの記録は「スタッフ間の重複訪問」「対話メモの紛失」「雨天・夜間の記入ストレス」の原因になります。スマホ地図上で現在地からワンタップ記録できるPoliStepへ切り替えることで、誰がどこを回ったかがチーム全員に即時同期され、同じ労力で活動密度を1.5〜2倍へ高められます。",
        "published_at": "2026-11-28",
        "read_minutes": 5,
        "keywords": ["政治活動 地図 アプリ", "地域回り 記録 DX", "住宅地図 代替 アプリ", "重複訪問 防止", "PoliStep"],
        "sections": [
            {
                "heading": "1. 紙の住宅地図・Googleマイマップ運用が限界を迎える3つの瞬間",
                "paragraphs": [
                    "新人候補者や地方議員が日々の政治活動（地域でのご挨拶回り・討議資料のポスティング・2連ポスター掲示のお願い等）を始めると、多くの方が最初は紙の住宅地図やGoogleマイマップで記録をつけようとします。",
                    "しかし活動開始から2〜3週間で、必ず次の3つの壁にぶつかります。"
                ],
                "bullets": [
                    "複数人で動くと「昨日別のスタッフが回った家」へ重複訪問してしまう",
                    "「不在だった家」と「対話して地域課題を聴いた家」の区別が紙面でぐちゃぐちゃになる",
                    "帰ってからエクセルやノートに転記する作業が負担になり、記録自体が3日で止まる"
                ]
            },
            {
                "heading": "2. スマホ地図ワンタップ記録の標準運用ルール",
                "paragraphs": [
                    "継続の秘訣は「現場で3秒以内に記録が終わること」です。PoliStepでは歩きながら片手で操作できるよう、現在地GPSに連動して活動種別（対話・留守・ポスター・街頭・ビラ配り等）をワンタップでピン留めできます。"
                ],
                "table": {
                    "headers": ["記録ステータス", "現場での入力タイミング", "次のアクションへの活かし方"],
                    "rows": [
                        ["対話（メモ・写真）", "住民の方と会話した直後にキーワードを1行入力", "市民相談のフォローや議会質問・政策の一次情報に活用"],
                        ["留守（不在）", "応答がなかった瞬間にワンタップ", "曜日や時間帯（平日夜・土日昼）を変えて再訪エリアを可視化"],
                        ["ポスター許可・貼付", "2連ポスター等の掲示許可をもらったその場で記録", "劣化・剥がれチェックや任期後の撤去漏れを完全防止"]
                    ]
                }
            },
            {
                "heading": "3. マンション・集合住宅や雨天時の記録テクニック",
                "paragraphs": [
                    "都市部の地方選挙では、一軒家だけでなくマンション・アパート単位での記録管理が欠かせません。PoliStepの集合住宅メモ機能を使えば、建物ごとに「対話数・留守数・部屋別の対話メモ」を1ピンに集約でき、地図がピンだらけで見にくくなる問題も防げます。"
                ]
            }
        ],
        "faqs": [
            {
                "q": "政治活動での地域訪問と、公職選挙法で禁止される「戸別訪問」の違いは何ですか？",
                "a": "公職選挙法で禁止されているのは選挙運動期間中および告示前の「投票依頼を目的とした戸別訪問」です。平時の政治活動として地域課題のヒアリングや後援会活動・討議資料配布等を行う際も、事前運動とみなされないよう言動や配布物のルールを必ず事前に管轄の選挙管理委員会へご確認ください。"
            },
            {
                "q": "高齢のボランティアスタッフでもスマホで記録できますか？",
                "a": "はい。アプリインストールや会員登録は不要で、LINEで届いたURLを開くだけで大きなボタンからワンタップ記録できます。"
            }
        ]
    },
    {
        "slug": "daily-activity-goal-reverse-calculation",
        "category": "目標逆算・モチベーション管理",
        "title": "選挙日から逆算する1日の訪問・駅頭ノルマ設計法｜モチベーションが続く数値可視化のコツ",
        "description": "「今のペースで本当に間に合うのか？」という政治活動特有の不安を解消。目標日から1日あたりの必要活動件数を自動逆算し、進捗グラフで継続力を高める実践メソッドを解説します。",
        "tldr": "無所属新人が政治活動で心が折れる最大の原因は「あとどれだけやればいいか見えないこと」です。目標日と目標活動総数（例：挨拶・配布・駅頭回数）を先に決め、残日数から「今日のノルマ」へ自動分解することで、毎日の達成感が積み上がり、迷わず行動量を維持できます。",
        "published_at": "2026-11-28",
        "read_minutes": 5,
        "keywords": ["地方選挙 目標 逆算", "政治活動 ノルマ 計算", "選挙 活動量 可視化", "モチベーション 維持 選挙", "PoliStep"],
        "sections": [
            {
                "heading": "1. 「頑張っているつもり」が当落ラインに届かない理由",
                "paragraphs": [
                    "会社員や子育てと両立しながら選挙準備を進める若手候補者にとって、時間は最大の制約条件です。「できるときに駅に立つ」「週末に気分でチラシを配る」という感覚頼みの活動では、告示直前になって初めて圧倒的な行動量不足に気づくケースが後を絶ちません。",
                    "最初にやるべきは、感情ではなく数字で「残り何日で、あと何件動けばよいか」を可視化することです。"
                ],
                "table": {
                    "headers": ["準備期間", "目標アクション例（対話・配布・駅頭等）", "1日あたりの換算目安", "PoliStepでの管理ポイント"],
                    "rows": [
                        ["6ヶ月前（180日）", "地域対話・配布ポイント 3,600件", "1日 20件（週末集中なら平日10・土日45）", "達成率バーで週単位の遅れを即検知"],
                        ["3ヶ月前（90日）", "地域対話・配布ポイント 2,700件", "1日 30件＋駅頭週4回", "未到達エリアをマップ上で色分け確認"],
                        ["1ヶ月前（30日）", "重点エリア再訪・最終確認 1,200件", "1日 40件＋スタッフ同時稼働", "チーム合算の達成スピードを毎日共有"]
                    ]
                }
            },
            {
                "heading": "2. 孤独なドブ板を「ゲーム化」する3つの設計ルール",
                "paragraphs": [
                    "行動科学の観点でも、大きなゴールより「今日クリアできる小さな数字」が見える方が継続率は劇的に高まります。"
                ],
                "bullets": [
                    "「当選する」ではなく「今日あと15ピン打つ」に目標を分解する",
                    "地図が自分の活動ピンで埋まっていく「陣取り感」を毎日見返す",
                    "活動できなかった日があっても翌日の必要件数を自動再計算させ、罪悪感を引きずらない"
                ]
            },
            {
                "heading": "3. 数値が溜まったら「戦略の壁打ち」へつなげる",
                "paragraphs": [
                    "PoliStepで活動実績とエリア別の反応が蓄積されてくると、「どの地域で子育て政策の反応が良いか」「どの時間帯が対話率が高いか」が見えてきます。数字をもとに広報戦略や公式HP（PoliSide）の打ち出しを微調整することで、1時間あたりの成果がさらに伸びていきます。"
                ]
            }
        ],
        "faqs": [
            {
                "q": "途中で目標件数や目標日を変更しても大丈夫ですか？",
                "a": "はい。PoliStepの管理画面からいつでも目標日・目標件数を変更でき、残日数に応じた1日あたりの推奨ノルマが即座に再計算されます。"
            },
            {
                "q": "スタッフと合算した目標進捗も見られますか？",
                "a": "はい。候補者本人とボランティアスタッフ全員の活動ピンが1つのダッシュボードにリアルタイム集計されるため、チーム全体の達成率を一目で把握できます。"
            }
        ]
    },
    {
        "slug": "sns-daily-report-activity-workflow",
        "category": "SNS発信・日報自動化",
        "title": "毎日の駅頭・地域回りを30秒でSNS日報画像にする発信ルーティン｜発信ネタ切れをゼロにする仕組み",
        "description": "「政治活動は毎日しているのにSNS更新が続かない」悩みを解決。PoliStepの活動ログからワンタップで縦型日報画像を生成し、X・Instagram・公式LINEへ即発信する時短ルーティンを紹介します。",
        "tldr": "SNS発信が続かない最大の原因は「活動後にゼロから文章と画像を作る負担」です。日々の駅頭・地域回りをPoliStepに記録しておけば、活動終了時にワンタップで実績サマリー付きの日報画像が完成します。あとは現場で聞いた住民の声を3行添えるだけで、毎日30秒で信頼感のある発信が継続できます。",
        "published_at": "2026-11-28",
        "read_minutes": 4,
        "keywords": ["政治家 SNS 日報", "選挙 活動報告 画像 作成", "駅頭 SNS 投稿 ネタ", "地方議員 インスタ 継続", "PoliStep"],
        "sections": [
            {
                "heading": "1. 「自撮り＋おはようございます」だけの投稿から脱却する",
                "paragraphs": [
                    "SNSで多くの候補者が陥るのが、毎回同じ駅前の自撮り写真に「今朝も〇〇駅で挨拶しました！」と書くだけの単調な投稿です。有権者や支援者が本当に知りたいのは「どれだけ地道に動き、地域でどんな声を聞いたか」という具体性です。",
                    "活動の件数・累計グラフ・エリアの積み上げを視覚化した日報画像を添えるだけで、「この人は本当に毎日地域を歩いている」という圧倒的な信頼感が生まれます。"
                ]
            },
            {
                "heading": "2. 活動終了から30秒で完結するSNS日報ルーティン",
                "paragraphs": [
                    "帰宅後や寝る前にSNSを書こうとすると100%後回しになります。駅頭や地域回りが終わった直後の30秒で以下を回すのが鉄則です。"
                ],
                "bullets": [
                    "Step 1：PoliStepで「SNSシェア画像生成」を開き、本日の活動実績入りレポート画像を保存",
                    "Step 2：現場で記録した対話メモから「今日印象に残った地域の声」を1つピックアップ",
                    "Step 3：X・Instagramストーリーズ・ボランティアLINEグループへ同時投稿（所要時間30秒）"
                ]
            },
            {
                "heading": "3. ボランティアLINEグループへの共有が「次の応援」を生む",
                "paragraphs": [
                    "日報画像は有権者向けのSNSだけでなく、支援者・ボランティアのLINEグループへ共有することで絶大な効果を発揮します。「今日チームで合計42件回れました！」と可視化された成果が届くことで、参加できなかったメンバーの士気も高まり、週末の参加率が上がります。"
                ]
            }
        ],
        "faqs": [
            {
                "q": "日報画像に個人宅の正確な住所や個人情報が出たりしませんか？",
                "a": "いいえ。SNS日報画像には活動件数や種別サマリー等の統計情報のみが出力され、個別の対話メモや詳細な位置情報が公開されることはありません。"
            },
            {
                "q": "背景写真を自分の駅頭写真などに変えることはできますか？",
                "a": "はい。PoliStepのSNSシェア画像生成機能では、撮影した現場写真を背景にアップロードして実績オーバーレイを重ねることができます。"
            }
        ]
    },
    {
        "slug": "volunteer-team-activity-log-sharing",
        "category": "チーム共有・対話ログ管理",
        "title": "アプリ登録不要でボランティアと活動マップをリアルタイム共有する方法｜少人数陣営の対話ログ管理",
        "description": "3〜5人の少人数陣営やスポット参加のボランティアと、会員登録・アプリインストール不要で活動マップと対話ログを安全に共有する運用手順を解説します。",
        "tldr": "ボランティアに「アプリを入れてアカウントを作って」と頼むと半数が離脱します。PoliStepなら管理者が発行する専用URLをLINEで送るだけで、スタッフはスマホブラウザから即座にマップ参加可能。活動種別ごとの進捗も検索可能な対話ログも一元管理できます。",
        "published_at": "2026-11-28",
        "read_minutes": 5,
        "keywords": ["選挙 ボランティア 地図 共有", "少人数 陣営 ツール", "政治活動 対話ログ 管理", "アプリ不要 共有マップ", "PoliStep"],
        "sections": [
            {
                "heading": "1. ボランティア導入で絶対にやってはいけないNG行動",
                "paragraphs": [
                    "せっかく手伝ってくれる友人・知人ボランティアに対して、初回から「専用アプリをダウンロードして、メールアドレスで登録して、マニュアルを読んで」とハードルを上げると、現場での入力は絶対に定着しません。",
                    "必要なのは「LINEのリンクをタップしたら3秒で地図が開き、押すボタンが直感的に分かる」設計です。"
                ]
            },
            {
                "heading": "2. 管理者とスタッフの役割分担テンプレート",
                "paragraphs": [
                    "少人数陣営で最も効率よく回るPoliStepの役割分担は以下の通りです。"
                ],
                "table": {
                    "headers": ["役割", "使う画面", "主な担当タスク"],
                    "rows": [
                        ["候補者・陣営責任者", "管理者ダッシュボード (/admin)", "目標日・目標件数の設定、専用共有URLの発行、対話ログ検索とフォロー対応"],
                        ["ボランティアスタッフ", "専用共有マップ (/m/チームID)", "ログイン不要で現在地ピン留め（留守・対話・配布・ポスター）、簡易メモ記録"],
                        ["告示日ポスター貼付担当", "姉妹アプリ PoliDash", "公営ポスター掲示板の住所一括登録・AIルート最適化・当日の貼付完了同期"]
                    ]
                }
            },
            {
                "heading": "3. 対話ログを「政策・議会質問」と「選挙後の信頼」へ変える",
                "paragraphs": [
                    "現場で入力された「通学路のカーブミラーが壊れている」「保育園の延長保育が足りない」といった対話ログは、管理者画面からキーワード検索でいつでも振り返れます。日々の活動記録がそのまま地域のデータベースになり、政策立案や当選後の議会質問の強力な武器になります。"
                ]
            }
        ],
        "faqs": [
            {
                "q": "ボランティアは何人まで無料でマップ共有できますか？",
                "a": "人数制限はありません。2027年統一地方選挙応援キャンペーン中は、何人のスタッフと共有しても完全無料でご利用いただけます。"
            },
            {
                "q": "共有URLを誤って外部に送ってしまった場合、セキュリティは大丈夫ですか？",
                "a": "専用URLは知っている人がアクセスできる仕組みのため、信頼できる陣営スタッフのみへ共有してください。個人情報（氏名・電話番号等）をメモ欄に書く際は運用ルールを定めて管理することをおすすめします。"
            }
        ]
    },
    {
        "slug": "pre-election-activity-legal-checklist",
        "category": "公職選挙法・実務チェック",
        "title": "政治活動の事前運動違反ライン完全チェックリスト｜戸別訪問・名刺・ビラ配りでOK/NGな境界線",
        "description": "告示日前の政治活動で公職選挙法の「事前運動」や「戸別訪問違反」とみなされないためのOK/NGチェックリスト。地域対話・討議資料配布・名刺渡し・2連ポスターで気をつけるべき実務境界線を整理します。",
        "tldr": "平時の「政治活動」は原則自由ですが、告示日前に特定の選挙での投票を依頼する行為（事前運動）や投票依頼目的の戸別訪問は公職選挙法違反となります。本ガイドのOK/NGチェックリストを陣営スタッフ全員で事前共有し、日々の適法な地域対話や配布実績をPoliStepで透明に記録しておくことで、安心して活動を継続できます。",
        "published_at": "2026-11-28",
        "read_minutes": 6,
        "keywords": ["政治活動 事前運動 境界線", "戸別訪問 違反 どこまでOK", "公職選挙法 チェックリスト", "討議資料 チラシ 違法ライン", "PoliStep"],
        "sections": [
            {
                "heading": "1. 政治活動と選挙運動（事前運動）を分ける3つの判断軸",
                "paragraphs": [
                    "新人候補者やボランティアスタッフが最も不安に感じるのが「この行動は公職選挙法違反にならないか？」という点です。公職選挙法では、告示日の立候補届出前に行う選挙運動を「事前運動」として禁止しています。",
                    "実務上、事前運動とみなされるか否かは「時期」「対象者」「表現内容（投票依頼の有無）」の3軸で総合判断されます。"
                ],
                "table": {
                    "headers": ["活動シーン", "平時の政治活動として一般的な例（OK目安）", "事前運動・違反リスクが高い例（NG目安）"],
                    "rows": [
                        ["地域回り・ご挨拶", "地域課題のヒアリング、後援会入会案内、政治団体としての活動報告", "「今度の市議選で私に投票してください」と個別に投票依頼する（戸別訪問違反）"],
                        ["配布チラシ（討議資料）", "政治団体の政策・活動報告、氏名・連絡先の適切な記載", "「立候補予定」「投票をお願いします」「〇〇選挙」などの文言を明記する"],
                        ["駅頭・街頭活動", "政治団体ののぼり・たすき（氏名単独のたすきは不可の場合あり）を用いた政策演説", "告示前に候補者名入りの選挙用たすきを着用し、投票を呼びかける"],
                        ["SNS・公式HP", "日々の政治活動報告、政策解説、後援会・公式LINEの案内", "告示前にSNS広告や投稿で直接的な投票依頼・選挙運動を行う"]
                    ]
                }
            },
            {
                "heading": "2. 陣営スタッフ全員で共有すべき「出発前5項目チェックリスト」",
                "paragraphs": [
                    "候補者本人がルールを理解していても、善意の友人ボランティアがうっかり「今度の選挙よろしくお願いします！」と言ってしまうケースが現場では最も危険です。活動開始前に毎回この5項目を読み合わせる習慣をつけましょう。"
                ],
                "bullets": [
                    "選管への「政治団体設立届」が受理されているか確認した",
                    "配布する討議資料・名刺に「投票依頼」「立候補」の表現が入っていないか確認した",
                    "ポスティングや地域対話の際、「投票のお願い」ではなく「地域課題のお伺い・政策報告」であることをスタッフ全員に徹底した",
                    "2連ポスターは弁士2名の比率・サイズ・掲示許可・有効期限（任期満了半年前規制など）を選管に確認した",
                    "判断に迷う表現や配布物は、印刷前に必ず管轄の選挙管理委員会へ事前相談した"
                ]
            },
            {
                "heading": "3. 適法な活動記録を残すことが「陣営の信頼」と「政策の質」を守る",
                "paragraphs": [
                    "ルールを守った上で日々の地域対話・駅頭・ポスティングを継続する際、PoliStepの地図ログを活用しておけば「いつ・どの地域で・どのような政治活動を行ったか」をチーム内で正確に把握できます。同じお宅への重複訪問によるクレームも防げるため、結果的に有権者からの信頼獲得に直結します。"
                ]
            }
        ],
        "faqs": [
            {
                "q": "政治団体を設立せずに一人でチラシ配りや駅立ちをしても大丈夫ですか？",
                "a": "個人での政治活動にも一定の枠はありますが、討議資料の配布や2連ポスター掲示、政治資金の適切な処理を行う上では、代表者と会計責任者の最小2名体制で管轄の選挙管理委員会へ「政治団体設立届」を提出しておくのが実務上の基本です。"
            },
            {
                "q": "PoliStepの「対話」記録は戸別訪問を推奨するものですか？",
                "a": "いいえ。PoliStepは平時の適法な政治活動（地域課題のヒアリング、討議資料配布、2連ポスター交渉、街頭活動等）の業務効率化ツールです。公職選挙法の解釈は自治体選管ごとに細部が異なる場合があるため、具体的な活動内容は必ず事前に管轄の選管へご確認ください。"
            }
        ]
    },
    {
        "slug": "station-speech-log-and-effect-tracking",
        "category": "駅頭・辻立ちデータ化",
        "title": "朝の駅立ち（辻立ち）の活動記録と効果測定ガイド｜場所別・時間帯別の反応をデータ化する方法",
        "description": "「毎日駅に立っているのに手応えが分からない」を解消。駅・出口・時間帯ごとのチラシ受取数や対話件数を記録し、反応の良いスポットへ活動時間を集中させるデータ活用メソッドを解説します。",
        "tldr": "朝の駅立ち（辻立ち）は「気合で立ち続ける」だけでは成果が頭打ちになります。駅・改札出口・時間帯・天候ごとにチラシ受取数と声掛け反応をPoliStepで記録し、2週間ごとに振り返ることで、同じ1時間でも有権者との接点効率を2倍以上に引き上げられます。",
        "published_at": "2026-11-28",
        "read_minutes": 5,
        "keywords": ["駅立ち 記録 方法", "辻立ち 効果 測定", "朝立ち 政治活動 コツ", "駅頭 ビラ配り 反応率", "PoliStep"],
        "sections": [
            {
                "heading": "1. 同じ駅前でも「立ち位置が10メートル違うだけ」で受取率は3倍変わる",
                "paragraphs": [
                    "初めて駅頭（朝立ち）に取り組む若手候補者の多くが、同じ駅の同じ場所に漫然と立ち続けてしまいます。しかし実際には、改札の北口と南口、7:00台と8:00台、雨の日と晴れの日では、通勤客の歩くスピードもチラシの受取率も劇的に異なります。",
                    "「なんとなく今日は少なかった」という感覚ではなく、1回ごとに簡単な数字とメモを残すだけで、最も効果の高いゴールデンタイムと立ち位置が明確になります。"
                ],
                "table": {
                    "headers": ["記録すべき項目", "PoliStepでの残し方（所要10秒）", "データから分かる改善アクション"],
                    "rows": [
                        ["駅名・出口・立ち位置", "駅頭ピンをGPSで打って出口名をメモ", "北口・南口・バスロータリー別の受取効率を比較"],
                        ["時間帯（開始〜終了）", "タイムスタンプ＋「7:00-8:30」メモ", "最も受け取りが多い30分帯を特定して集中投下"],
                        ["配布枚数・声掛け数", "終了後に「配布38枚／対話3件」と入力", "キャッチコピーやチラシ表紙変更後の反応差を検証"],
                        ["住民からの質問・反応", "「駐輪場不足の声を聴いた」など1行メモ", "翌日の演説トークやSNS日報の一次ネタに即転用"]
                    ]
                }
            },
            {
                "heading": "2. 駅立ちの事前準備と場所取りマナーの基本",
                "paragraphs": [
                    "駅頭活動は継続が命です。他陣営や駅利用者とのトラブルを避け、気持ちよく続けるための基本ルールを押さえておきましょう。"
                ],
                "bullets": [
                    "駅敷地内（改札付近・コンコース等）は駅管理者の許可が必要なため、公道側の通行を妨げない位置を選ぶ",
                    "道路使用許可の要否は所轄警察署の判断基準が異なるため、のぼり旗・マイク使用前に事前確認する",
                    "先着している他陣営がいる場合は挨拶を交わし、別の出口へ回るか終了時間を聞いて譲り合う",
                    "終了後は周囲に落ちているゴミやチラシがないか必ず確認して撤収する"
                ]
            },
            {
                "heading": "3. 「駅立ちログ → SNS日報」の連続ルーティンで認知を2倍に広げる",
                "paragraphs": [
                    "駅頭は現場を通りかかった数百人にしか届きませんが、終了直後にPoliStepから活動実績入りのSNS日報画像を出力し、その朝に聞いた地域の声を3行添えてX・Instagramへ投稿すれば、駅を使わない数千人の住民にも「毎日活動している候補者」として認知が広がります。"
                ]
            }
        ],
        "faqs": [
            {
                "q": "朝の駅立ちは何時から何時まで行うのが一般的ですか？",
                "a": "多くの自治体では通勤・通学客が集中する朝6:30〜8:30（または7:00〜8:30）が中心です。マイクを使用する場合は近隣住民への配慮から原則8:00以降にするなど、地域の慣習と騒音配慮を徹底してください。"
            },
            {
                "q": "チラシが全く受け取ってもらえないときはどう改善すればいいですか？",
                "a": "まずは「立ち位置（改札に向かう側ではなく信号待ちや動線が緩む場所）」「表紙の文字サイズ（3秒で読める大きな見出し）」「渡すときのひと言（おはようございます＋地域名）」の3点を変え、配布枚数の推移をPoliStepで比較検証するのが効果的です。"
            }
        ]
    },
    {
        "slug": "supporter-contact-history-excel-migration",
        "category": "支援者管理・セキュリティ",
        "title": "後援会・支援者との接点管理をExcelから脱却する方法｜個人情報保護と活動履歴の安全な一元化",
        "description": "Excelや紙ノートでの支援者・地域対話管理に潜む情報漏えいリスクと更新停止を解決。個人情報の厳格管理と、現場のフィールド活動ログを安全に切り分けて運用する実践ルールを解説します。",
        "tldr": "後援会名簿と日々の地域対話メモを1つのExcelファイルに混ぜて運用すると、「USB紛失・誤送信の漏えいリスク」「外出先から更新できず放置」という2大事故が起きます。氏名・連絡先などの機微な個人情報は代表者限定の安全な管理台帳へ分離し、日々のエリア活動・対話ログはPoliStepでスマホ一元化するのが最も安全で続く運用設計です。",
        "published_at": "2026-11-28",
        "read_minutes": 5,
        "keywords": ["後援会 名簿 管理 アプリ 無料", "政治活動 支援者 記録 Excel", "個人情報保護 選挙 名簿", "支援者 接点管理 DX", "PoliStep"],
        "sections": [
            {
                "heading": "1. Excel・紙名簿での支援者管理で必ず起きる3つの事故",
                "paragraphs": [
                    "選挙準備を始めたばかりの陣営の9割が、最初はExcelや紙のノートに支援者情報と活動記録を書き溜めます。しかし支援者が50名、100名と増えた段階で、必ず次の問題が表面化します。"
                ],
                "bullets": [
                    "LINEグループにExcelファイルをそのまま共有してしまい、誰のスマホに名簿が残っているか把握不能になる",
                    "「最新_修正版2.xlsx」のようにファイルが分裂し、住所変更や転居・お断りの反映が漏れる",
                    "現場で聞いた地域の困りごとがメモ帳に埋もれ、2ヶ月後の議会質問や再訪時に引き出せない"
                ]
            },
            {
                "heading": "2. 個人情報を守りながらスピードを上げる「2層分離モデル」",
                "paragraphs": [
                    "無所属新人や少人数陣営におすすめなのが、管理対象を「個人情報（名簿・公式LINE）」と「フィールド活動ログ（地図・対話内容）」の2層に明確に分ける設計です。"
                ],
                "table": {
                    "headers": ["管理レイヤー", "扱う情報", "アクセス権限", "推奨ツール"],
                    "rows": [
                        ["第1層：支援者コンタクト", "氏名・連絡先・紹介者・配信希望", "候補者・会計責任者など最小人数のみ", "公式LINE＋暗号化/2段階認証付きクラウド台帳"],
                        ["第2層：フィールド活動ログ", "訪問エリア・留守/対話ステータス・地域課題メモ（個人名なし）", "候補者＋信頼できる現場スタッフ（専用URL）", "PoliStep（スマホ地図・キーワード検索対応）"]
                    ]
                }
            },
            {
                "heading": "3. 現場の対話ログに「個人情報を書かない」運用ルール",
                "paragraphs": [
                    "PoliStepのメモ欄には「〇〇町3丁目の交差点、夕方の見通しが悪くカーブミラー要望」「子育て世代、保育園の延長時間を希望」のように地域課題と属性だけを記録するルールにすれば、万が一の画面の覗き見リスクを最小限に抑えながら、ボランティア全員と地域の温度感をリアルタイム共有できます。"
                ]
            }
        ],
        "faqs": [
            {
                "q": "政治活動や後援会名簿も個人情報保護法の対象になりますか？",
                "a": "はい。政治団体であっても、名簿を体系的に整理して取り扱う場合は個人情報保護法上の適切な安全管理措置（利用目的の明示、漏えい防止、第三者提供の制限等）が求められます。不要な拡散を避け、アクセス権限を絞って運用することが信頼の前提です。"
            },
            {
                "q": "後から「〇〇地域の要望」だけを振り返ることはできますか？",
                "a": "はい。PoliStepの管理者ダッシュボードでは、地図上のエリア確認に加えて対話メモのキーワード検索ができるため、地区ごとの要望整理や政策ブラッシュアップにそのまま活用できます。"
            }
        ]
    },
    {
        "slug": "independent-newcomer-6month-activity-budget",
        "category": "準備スケジュール・予算",
        "title": "地盤なしの無所属新人が半年間でやるべき日々の政治活動スケジュールと最低限の費用配分",
        "description": "地盤・看板・カバンなしの完全無所属新人が、告示6ヶ月前から当選ラインへ届くための月別アクション計画と、無料DXツールを活用して自己資金を抑える現実的な予算配分を解説します。",
        "tldr": "地盤のない無所属新人が勝機を掴む鍵は「固定費（高額な事務所・外注費）を徹底的に抑え、半年間の日々の行動量（駅頭・地域対話・発信）に全リソースを集中すること」です。月別のマイルストーンと無料ツール（PoliStep・PoliDash）を組み合わせれば、最小限の自己資金でも組織候補に負けない活動密度を実現できます。",
        "published_at": "2026-11-28",
        "read_minutes": 6,
        "keywords": ["無所属 新人 選挙 準備 スケジュール", "政治活動 日常 費用", "地盤なし 市議選 準備 6ヶ月", "地方選挙 自己資金 抑える", "PoliStep"],
        "sections": [
            {
                "heading": "1. 告示6ヶ月前〜当日までの月別アクションロードマップ",
                "paragraphs": [
                    "無所属新人が陥りがちな失敗は、最初の2ヶ月を「ロゴ作成・名刺デザイン・政策の細かい推敲」だけで使い切ってしまい、有権者の前に立つ時間が圧倒的に足りなくなることです。最小構成の準備ができたら、すぐに現場へ出ることが最優先です。"
                ],
                "table": {
                    "headers": ["時期", "最優先タスク", "PoliStep・姉妹ツールの活用ポイント"],
                    "rows": [
                        ["6〜5ヶ月前", "政治団体設立届の提出、政策3本柱の言語化、公式HP・公式LINE公開", "PoliSideで伴走相談・HP構築。PoliStepで目標日と総活動目標を設定"],
                        ["4〜3ヶ月前", "朝の駅立ち（週3〜5回）と地域回り・討議資料配布の習慣化", "PoliStepで毎日ピン記録＋30秒SNS日報を継続し、初期ファンを獲得"],
                        ["2ヶ月前", "立候補予定者説明会への参加、事前審査書類・公費負担手続きの準備", "反応の良かった重点エリアをPoliStepの地図から抽出し再訪計画を策定"],
                        ["1ヶ月前〜告示", "事前審査完了、公営ポスター掲示板の住所登録・ボランティア割り振り", "PoliDashへ掲示板リストを一括登録し、当日の最短ルートを確定"]
                    ]
                }
            },
            {
                "heading": "2. 自己資金を守るための「お金をかける項目・かけない項目」",
                "paragraphs": [
                    "地方選挙では供託金（市議選30万円等）に加え、ポスター印刷・選挙カー・ビラなどは得票数が供託金没収ラインを超えれば公費負担（税金補助）が適用されます。一方、告示前の政治活動費は全額自己負担となるため、メリハリが極めて重要です。"
                ],
                "bullets": [
                    "【削るべきコスト】告示数ヶ月前からの高額な選挙事務所家賃、紙の住宅地図の大量購入、高額な運用代行",
                    "【無料DXで代替】地域活動マップ管理（PoliStep：0円）、告示日ポスター貼付管理（PoliDash：0円）、SNS日報作成",
                    "【投資すべきコスト】有権者の手に渡る討議資料（チラシ）印刷費、清潔感のあるプロフィール写真、公式HP・LINE導線"
                ]
            },
            {
                "heading": "3. 「毎日の積み上げ」が最大の選挙資金代わりになる",
                "paragraphs": [
                    "資金力や組織票で勝てない無所属新人にとって、最大の武器は「地域を自分の足で歩き切った実績」です。PoliStepで残日数から逆算された1日あたりのノルマを淡々とクリアし続けることで、6ヶ月後には他陣営が真似できない圧倒的な地域接点と応援団が積み上がっています。"
                ]
            }
        ],
        "faqs": [
            {
                "q": "会社員として働きながら6ヶ月前から準備して間に合いますか？",
                "a": "はい、平日朝（出勤前の駅立ち）と土日祝（地域回り・対話・SNS発信）を組み合わせれば十分に戦えます。時間が限られる現役世代こそ、移動や記録のムダを削るPoliStepの目標逆算管理が効果を発揮します。"
            },
            {
                "q": "地方選挙の供託金や公費負担の詳しい相場はどこで確認できますか？",
                "a": "PoliSideの解説記事「地方選挙の費用相場と自己負担はいくら？」で市議・市長選別の内訳を詳しくまとめています。また公費負担の上限単価は自治体ごとに条例で定められているため、必ず立候補予定自治体の選挙管理委員会へご確認ください。"
            }
        ]
    },
    {
        "slug": "activity-report-data-visualization-guide",
        "category": "議会報告・実績可視化",
        "title": "政治活動レポート・議会報告チラシに使える活動実績のまとめ方｜数字と地図で有権者の信頼を得るコツ",
        "description": "「何をやっているか分からない政治家」から脱却。日々の駅頭回数・地域訪問件数・市民相談の実績を数字とグラフで分かりやすく議会報告チラシやSNSへ落とし込む構成テンプレートを解説します。",
        "tldr": "有権者が政治家に対して最も不信感を持つのは「選挙のときだけ現れて、普段何をしているか見えないこと」です。日々の活動記録をPoliStepに蓄積しておけば、定例会ごとの議会報告チラシや政治活動レポートに「駅頭〇回・対話〇件・寄せられた主な地域の声3選」と具体的な数字を載せられ、圧倒的な説得力と信頼を生み出せます。",
        "published_at": "2026-11-28",
        "read_minutes": 5,
        "keywords": ["議会報告 チラシ 書き方", "政治活動 実績 アピール 方法", "市政レポート 構成 テンプレート", "活動報告 数字 可視化", "PoliStep"],
        "sections": [
            {
                "heading": "1. 読まれない議会報告と「保存される活動レポート」の決定的な違い",
                "paragraphs": [
                    "ポストに届く議会報告チラシの多くは、細かい文字で議会答弁の要約がびっしり書かれており、ほとんどの有権者は3秒で捨ててしまいます。読まれるレポートに共通しているのは「数字による活動の可視化」と「自分の生活に関係する1テーマへの絞り込み」です。"
                ],
                "table": {
                    "headers": ["レポートの構成ブロック", "載せるべき具体要素", "PoliStepデータからの引用元"],
                    "rows": [
                        ["① 活動サマリー（数字）", "今期の駅頭回数・地域対話件数・配布実績を大きな数字で3つ表示", "PoliStep管理画面の期間別・種別ごとの活動集計数"],
                        ["② 地域で聴いた声 TOP3", "現場で実際にもらった具体的な困りごと（匿名・エリア名のみ）", "PoliStepの対話メモ検索から頻出キーワードを抽出"],
                        ["③ 行動・政策への反映", "聴いた声をもとに市へ要望したこと・議会で質問した結果", "対話メモと公式HP・議会質問アーカイブを紐付け"],
                        ["④ 次の参加導線（QR）", "公式LINEでの市民相談受付・次回おしゃべり会案内", "公式HP（PoliSide）や公式LINEのQRコードを大きく配置"]
                    ]
                }
            },
            {
                "heading": "2. 新人候補者でも「数字のある実績」は1ヶ月目から作れる",
                "paragraphs": [
                    "「まだ現職議員ではないので議会実績が書けない」と悩む新人候補者も、日々のフィールド活動データがあれば立派な実績レポートが作れます。"
                ],
                "bullets": [
                    "「〇月〜〇月で市内〇〇エリアを歩き、〇〇名の方と地域課題について対話しました」と一次行動量を示す",
                    "「対話で最も多かった声は『通学路の安全』でした」と住民の代弁者としての姿勢を伝える",
                    "PoliStepのSNS日報画像をそのままチラシの片隅やSNSハイライトに掲載し、継続性を視覚的に証明する"
                ]
            },
            {
                "heading": "3. 4年間途切れず続けるための「毎回の記録＝原稿作成」化",
                "paragraphs": [
                    "3ヶ月ごとにゼロからレポート原稿を書こうとすると必ず挫折します。日々の活動終わりにPoliStepへ1行ずつ対話ログを貯めておけば、3ヶ月後に検索画面を開くだけで「レポートの8割の素材」がすでに完成している状態を作れます。"
                ]
            }
        ],
        "faqs": [
            {
                "q": "議会報告チラシや政治活動レポートはどのくらいの頻度で発行すべきですか？",
                "a": "現職議員であれば年4回の定例会ごと（3ヶ月に1回）、新人候補者であれば2〜3ヶ月に1回の紙レポート発行＋毎日のSNS日報発信を組み合わせるのが、負担を抑えつつ認知を定着させる王道ペースです。"
            },
            {
                "q": "レポートに活動の地図画像をそのまま載せても大丈夫ですか？",
                "a": "個別の住宅が特定できる拡大マップは個人情報・プライバシー配慮の観点から避け、町丁目レベルの広域エリア表記や「種別ごとの活動件数・達成グラフ」といった統計データ（PoliStepのSNS日報画像等）を掲載するのが安全です。"
            }
        ]
    }
]


def build_utm(url, slug, content):
    sep = "&" if "?" in url else "?"
    return f"{url}{sep}utm_source=polistep&utm_medium=guide&utm_campaign={slug}&utm_content={content}"


def render_guide_html(guide, all_guides):
    slug = guide["slug"]
    title = guide["title"]
    desc = guide["description"]
    cat = guide["category"]
    tldr = guide["tldr"]
    pub = guide["published_at"]
    mins = guide["read_minutes"]
    keywords = ", ".join(guide["keywords"])
    page_url = f"https://polistep.jp/guides/{slug}"
    signup_mid = f"/auth?mode=register&utm_source=polistep&utm_medium=guide&utm_campaign={slug}&utm_content=guide_mid_signup"
    signup_bottom = f"/auth?mode=register&utm_source=polistep&utm_medium=guide&utm_campaign={slug}&utm_content=guide_bottom_signup"
    polidash_url = build_utm("https://polidash.jp/", slug, "guide_bottom_polidash")
    poliside_url = build_utm("https://poliside.net/", slug, "guide_bottom_poliside")

    sections_html = []
    for idx, sec in enumerate(guide["sections"]):
        p_html = "".join(f"<p>{html_lib.escape(p)}</p>" for p in sec["paragraphs"])
        b_html = ""
        if sec.get("bullets"):
            items = "".join(f"<li>{html_lib.escape(b)}</li>" for b in sec["bullets"])
            b_html = f'<ul class="guide-list">{items}</ul>'
        t_html = ""
        if sec.get("table"):
            ths = "".join(f"<th>{html_lib.escape(h)}</th>" for h in sec["table"]["headers"])
            trs = "".join(
                "<tr>" + "".join(f"<td>{html_lib.escape(c)}</td>" for c in row) + "</tr>"
                for row in sec["table"]["rows"]
            )
            t_html = f'<div class="table-wrap"><table><thead><tr>{ths}</tr></thead><tbody>{trs}</tbody></table></div>'

        mid_cta = ""
        if idx == 0:
            mid_cta = f"""
            <aside class="mid-cta">
              <div>
                <div class="mid-cta__badge">2027年統一地方選挙応援キャンペーン：完全0円</div>
                <div class="mid-cta__title">スマホ地図で地域活動・目標逆算・SNS日報を一元化「PoliStep」</div>
                <p class="mid-cta__desc">スタッフは登録不要。LINEで専用URLを送るだけでチーム全員の活動がリアルタイムに可視化されます。</p>
              </div>
              <a href="{signup_mid}" data-cta-location="guide_mid_signup" class="btn-primary">無料でアカウント作成 →</a>
            </aside>"""

        sections_html.append(f"""
        <section class="guide-section">
          <h2>{html_lib.escape(sec['heading'])}</h2>
          {p_html}
          {b_html}
          {t_html}
          {mid_cta}
        </section>""")

    faq_items_html = []
    faq_json_items = []
    for f in guide["faqs"]:
        faq_items_html.append(f"""
        <div class="faq-card">
          <h3><span class="faq-q">Q</span><span>{html_lib.escape(f['q'])}</span></h3>
          <p>{html_lib.escape(f['a'])}</p>
        </div>""")
        faq_json_items.append({
            "@type": "Question",
            "name": f["q"],
            "acceptedAnswer": {"@type": "Answer", "text": f["a"]}
        })

    related_cards = []
    other_guides = [r for r in all_guides if r["slug"] != slug]
    for r in other_guides[:4]:
        related_cards.append(f"""
        <a href="/guides/{r['slug']}" class="related-card" data-cta-location="guide_related_card">
          <span class="badge">{html_lib.escape(r['category'])}</span>
          <div class="related-card__title">{html_lib.escape(r['title'])}</div>
          <span class="related-card__more">ガイドを読む →</span>
        </a>""")

    article_ld = {
        "@context": "https://schema.org",
        "@type": "Article",
        "headline": title,
        "description": desc,
        "datePublished": f"{pub}T09:00:00+09:00",
        "dateModified": f"{pub}T09:00:00+09:00",
        "author": {"@type": "Organization", "name": "PoliStep運営事務局", "url": "https://polistep.jp/"},
        "publisher": {
            "@type": "Organization",
            "name": "PoliStep",
            "url": "https://polistep.jp/",
            "logo": {"@type": "ImageObject", "url": "https://polistep.jp/ogp.png?v=20261226"}
        },
        "mainEntityOfPage": {"@type": "WebPage", "@id": page_url}
    }
    faq_ld = {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": faq_json_items}
    bc_ld = {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "TOP", "item": "https://polistep.jp/"},
            {"@type": "ListItem", "position": 2, "name": "政治活動DX実践ガイド", "item": "https://polistep.jp/guides/"},
            {"@type": "ListItem", "position": 3, "name": title, "item": page_url}
        ]
    }

    return f"""<!DOCTYPE html>
<html lang="ja">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <link rel="icon" type="image/svg+xml" href="/favicon.svg?v=20261226" />
  <link rel="icon" type="image/x-icon" href="/favicon.ico?v=20261226" />
  <link rel="apple-touch-icon" href="/apple-touch-icon.png?v=20261226" />
  <meta name="theme-color" content="#2563EB" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Fredoka:wght@600;700&family=M+PLUS+Rounded+1c:wght@500;700;800&display=swap" rel="stylesheet" />
  <title>{html_lib.escape(title)} | PoliStep</title>
  <meta name="description" content="{html_lib.escape(desc)}" />
  <meta name="keywords" content="{html_lib.escape(keywords)}" />
  <link rel="canonical" href="{page_url}" />

  <!-- Google tag (gtag.js) -->
  <script async src="https://www.googletagmanager.com/gtag/js?id={GA_ID}"></script>
  <script>
    window.dataLayer = window.dataLayer || [];
    function gtag(){{dataLayer.push(arguments);}}
    gtag('js', new Date());
    gtag('config', '{GA_ID}');
  </script>

  <meta property="og:title" content="{html_lib.escape(title)} | PoliStep" />
  <meta property="og:description" content="{html_lib.escape(desc)}" />
  <meta property="og:type" content="article" />
  <meta property="og:url" content="{page_url}" />
  <meta property="og:image" content="https://polistep.jp/ogp.png?v=20261226" />
  <meta property="og:site_name" content="PoliStep" />
  <meta property="og:locale" content="ja_JP" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="{html_lib.escape(title)}" />
  <meta name="twitter:description" content="{html_lib.escape(desc)}" />
  <meta name="twitter:image" content="https://polistep.jp/ogp.png?v=20261226" />

  <style>
    :root {{ --primary: #0284C7; --primary-dark: #0369A1; --bg: #F8FAFC; --text: #0F172A; --muted: #475569; --border: #E2E8F0; }}
    * {{ box-sizing: border-box; }}
    body {{ margin: 0; font-family: -apple-system, BlinkMacSystemFont, "Hiragino Sans", "Noto Sans JP", sans-serif; background: #fff; color: var(--text); line-height: 1.8; }}
    a {{ color: var(--primary); }}
    .header {{ position: sticky; top: 0; z-index: 50; background: rgba(255,255,255,0.92); backdrop-filter: blur(10px); border-bottom: 1px solid var(--border); }}
    .header__inner {{ max-width: 960px; margin: 0 auto; padding: 14px 20px; display: flex; align-items: center; justify-content: space-between; gap: 12px; }}
    .logo {{ display: inline-flex; align-items: center; gap: 8px; text-decoration: none; color: #161E2E; font-family: 'Fredoka', 'M PLUS Rounded 1c', 'Hiragino Maru Gothic ProN', ui-rounded, sans-serif; font-weight: 700; font-size: 1.24rem; }}
    .logo img {{ width: 28px; height: 28px; border-radius: 7px; box-shadow: 0 2px 6px rgba(14,165,233,0.18); }}
    .nav {{ display: flex; align-items: center; gap: 14px; font-size: 0.9rem; font-weight: 700; }}
    .nav a {{ text-decoration: none; color: var(--muted); }}
    .btn-primary {{ display: inline-flex; align-items: center; justify-content: center; gap: 6px; background: var(--primary); color: #fff !important; text-decoration: none; font-weight: 800; padding: 10px 20px; border-radius: 999px; font-size: 0.9rem; white-space: nowrap; transition: background 0.15s; }}
    .btn-primary:hover {{ background: var(--primary-dark); }}
    .main {{ max-width: 780px; margin: 0 auto; padding: 36px 20px 80px; }}
    .breadcrumb {{ font-size: 0.8rem; color: var(--muted); margin-bottom: 20px; display: flex; flex-wrap: wrap; gap: 8px; }}
    .breadcrumb a {{ text-decoration: none; color: var(--muted); }}
    .badge {{ display: inline-block; background: #E0F2FE; color: #0369A1; font-size: 0.75rem; font-weight: 800; padding: 3px 10px; border-radius: 999px; }}
    .meta {{ display: flex; flex-wrap: wrap; align-items: center; gap: 12px; margin-bottom: 14px; font-size: 0.85rem; color: var(--muted); }}
    h1 {{ font-size: clamp(1.5rem, 3.5vw, 2.05rem); line-height: 1.4; margin: 0 0 24px; font-weight: 900; }}
    .tldr {{ background: #F0F9FF; border-left: 4px solid var(--primary); border-radius: 0 14px 14px 0; padding: 20px 24px; margin-bottom: 18px; }}
    .tldr__label {{ font-size: 0.78rem; font-weight: 900; color: var(--primary-dark); margin-bottom: 6px; letter-spacing: 0.04em; }}
    .tldr p {{ margin: 0; font-size: 0.96rem; font-weight: 600; color: var(--text); }}
    .top-quick-cta {{ display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; background: #FFF7ED; border: 1.5px solid #FDBA74; border-radius: 14px; padding: 14px 18px; margin-bottom: 32px; }}
    .top-quick-cta__text {{ font-size: 0.88rem; font-weight: 800; color: #9A3412; line-height: 1.5; }}
    .top-quick-cta__text span {{ display: block; font-size: 0.76rem; font-weight: 700; color: #C2410C; }}
    .top-quick-cta__actions {{ display: flex; flex-wrap: wrap; gap: 8px; }}
    .btn-sim-sm {{ display: inline-flex; align-items: center; gap: 6px; background: #EA580C; color: #fff !important; text-decoration: none; font-weight: 800; font-size: 0.84rem; padding: 9px 16px; border-radius: 999px; white-space: nowrap; }}
    .btn-sim-sm:hover {{ background: #C2410C; }}
    .btn-free-sm {{ display: inline-flex; align-items: center; gap: 6px; background: #fff; color: var(--primary-dark) !important; border: 1.5px solid #7DD3FC; text-decoration: none; font-weight: 800; font-size: 0.84rem; padding: 8px 14px; border-radius: 999px; white-space: nowrap; }}
    .guide-section {{ margin-bottom: 42px; }}
    .guide-section h2 {{ font-size: 1.38rem; font-weight: 900; margin: 0 0 16px; padding-bottom: 8px; border-bottom: 2px solid var(--primary); }}
    .guide-section p {{ margin: 0 0 18px; color: #334155; }}
    .guide-list {{ background: var(--bg); border: 1px solid var(--border); border-radius: 14px; padding: 18px 22px 18px 36px; margin: 16px 0 20px; }}
    .guide-list li {{ margin-bottom: 8px; color: #1E293B; font-weight: 600; }}
    .table-wrap {{ overflow-x: auto; border: 1px solid var(--border); border-radius: 14px; margin: 20px 0; }}
    table {{ width: 100%; border-collapse: collapse; font-size: 0.9rem; }}
    th, td {{ padding: 12px 14px; border-bottom: 1px solid var(--border); text-align: left; vertical-align: top; }}
    th {{ background: #F1F5F9; font-weight: 800; color: var(--text); }}
    tr:last-child td {{ border-bottom: none; }}
    .mid-cta {{ margin: 32px 0; padding: 22px 24px; border-radius: 18px; background: linear-gradient(135deg, #F0F9FF, #F0F9FF); border: 1.5px solid #7DD3FC; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 16px; }}
    .mid-cta__badge {{ font-size: 0.75rem; font-weight: 800; color: var(--primary-dark); margin-bottom: 4px; }}
    .mid-cta__title {{ font-size: 1.05rem; font-weight: 900; color: var(--text); margin-bottom: 4px; }}
    .mid-cta__desc {{ margin: 0; font-size: 0.86rem; color: var(--muted); }}
    .faq-section {{ margin-top: 48px; padding-top: 32px; border-top: 1px solid var(--border); }}
    .faq-section h2 {{ font-size: 1.35rem; font-weight: 900; margin: 0 0 20px; }}
    .faq-card {{ background: var(--bg); border: 1px solid var(--border); border-radius: 14px; padding: 18px 20px; margin-bottom: 14px; }}
    .faq-card h3 {{ margin: 0 0 8px; font-size: 1rem; font-weight: 800; display: flex; gap: 10px; align-items: flex-start; }}
    .faq-q {{ background: var(--primary); color: #fff; font-size: 0.78rem; padding: 2px 8px; border-radius: 6px; flex-shrink: 0; }}
    .faq-card p {{ margin: 0; padding-left: 34px; font-size: 0.94rem; color: var(--muted); }}
    .legal-note {{ margin-top: 32px; padding: 16px 20px; background: var(--bg); border: 1px solid var(--border); border-radius: 12px; font-size: 0.82rem; color: var(--muted); }}
    .bottom-cta {{ margin-top: 44px; padding: 36px 24px; border-radius: 22px; background: #0F172A; color: #fff; text-align: center; }}
    .bottom-cta h2 {{ margin: 0 0 10px; font-size: 1.45rem; font-weight: 900; color: #fff; border: none; }}
    .bottom-cta p {{ margin: 0 0 22px; color: #CBD5E1; font-size: 0.94rem; }}
    .bottom-cta__actions {{ display: flex; flex-wrap: wrap; justify-content: center; gap: 12px; }}
    .btn-ghost {{ display: inline-flex; align-items: center; gap: 6px; background: rgba(255,255,255,0.1); color: #fff !important; text-decoration: none; font-weight: 700; padding: 10px 18px; border-radius: 999px; font-size: 0.88rem; }}
    .related {{ margin-top: 52px; }}
    .related h2 {{ font-size: 1.25rem; font-weight: 900; margin: 0 0 16px; }}
    .related-grid {{ display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 14px; }}
    .related-card {{ display: block; background: var(--bg); border: 1px solid var(--border); border-radius: 14px; padding: 16px; text-decoration: none; color: var(--text); transition: border-color 0.15s; }}
    .related-card:hover {{ border-color: var(--primary); }}
    .related-card__title {{ font-size: 0.94rem; font-weight: 800; line-height: 1.45; margin: 8px 0; }}
    .related-card__more {{ font-size: 0.8rem; font-weight: 800; color: var(--primary); }}
    .footer {{ background: #0F172A; color: #94A3B8; padding: 36px 20px; font-size: 0.85rem; }}
    .footer__inner {{ max-width: 960px; margin: 0 auto; display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 16px; }}
    .footer a {{ color: #CBD5E1; text-decoration: none; margin-right: 16px; }}
  </style>

  <script type="application/ld+json">{json.dumps(article_ld, ensure_ascii=False)}</script>
  <script type="application/ld+json">{json.dumps(faq_ld, ensure_ascii=False)}</script>
  <script type="application/ld+json">{json.dumps(bc_ld, ensure_ascii=False)}</script>
</head>
<body>
  <header class="header">
    <div class="header__inner">
      <a href="/" class="logo"><img src="/brand/polistep-mark.svg?v=20261226" alt="PoliStep" />Poli<span style="color:#2563EB;">Step</span></a>
      <nav class="nav">
        <a href="/simulator" data-cta-location="guide_header_simulator">無料シミュレーター</a>
        <a href="/guides/">ブログ一覧</a>
        <a href="{signup_mid}" data-cta-location="guide_header_signup" class="btn-primary">無料で始める</a>
      </nav>
    </div>
  </header>

  <main class="main">
    <nav class="breadcrumb" aria-label="パンくずリスト">
      <a href="/">TOP</a><span>/</span>
      <a href="/guides/">政治活動DXブログ</a><span>/</span>
      <span>{html_lib.escape(cat)}</span>
    </nav>

    <div class="meta">
      <span class="badge">{html_lib.escape(cat)}</span>
      <time datetime="{pub}">公開：{pub}</time>
      <span>読了目安：約{mins}分</span>
    </div>
    <h1>{html_lib.escape(title)}</h1>

    <div class="tldr">
      <div class="tldr__label">この記事の結論・要点（30秒要約）</div>
      <p>{html_lib.escape(tldr)}</p>
    </div>

    <div class="top-quick-cta" aria-label="無料ツールクイック導線">
      <div class="top-quick-cta__text">
        <span>登録不要・10秒で無料試算</span>
        あなたの選挙区の「1日ノルマ＆供託金・費用」を今すぐ計算
      </div>
      <div class="top-quick-cta__actions">
        <a href="/simulator?utm_source=polistep&utm_medium=guide&utm_campaign={slug}&utm_content=top_simulator" data-cta-location="guide_top_simulator" class="btn-sim-sm">10秒シミュレーターを試す →</a>
        <a href="{signup_mid}" data-cta-location="guide_top_signup" class="btn-free-sm">PoliStep無料登録</a>
      </div>
    </div>

    {''.join(sections_html)}

    <section class="faq-section">
      <h2>よくある質問（FAQ）</h2>
      {''.join(faq_items_html)}
    </section>

    <aside style="margin-top:28px;padding:18px 20px;background:#FFFFFF;border:1px solid #E2E8F0;border-radius:14px;display:flex;align-items:flex-start;gap:14px;">
      <div style="width:42px;height:42px;border-radius:10px;background:linear-gradient(135deg,#0284C7,#0369A1);color:#fff;display:flex;align-items:center;justify-content:center;font-weight:900;flex-shrink:0;">PS</div>
      <div>
        <div style="font-size:0.72rem;font-weight:800;color:#0284C7;margin-bottom:2px;">執筆・監修プロフィール</div>
        <div style="font-size:0.95rem;font-weight:800;color:#0F172A;margin-bottom:4px;">PoliStep / PoliSide 選挙DX編集部</div>
        <p style="margin:0;font-size:0.84rem;color:#475569;line-height:1.65;">地方選挙の立候補経験者と政治活動DXアプリ開発チームが、総務省・自治体選管の公開資料および現場実務に基づき執筆・更新しています。<a href="https://poliside.net/about" target="_blank" rel="noopener noreferrer" style="color:#0284C7;font-weight:700;margin-left:6px;">運営元情報 ↗</a></p>
      </div>
    </aside>

    <div class="legal-note">
      <strong>法令遵守に関するご注意：</strong>本ガイドは平時の政治活動（地域対話・後援会活動・情報発信）の業務効率化を目的とした解説です。告示前の事前運動や戸別訪問等の禁止事項については、必ず事前に管轄の選挙管理委員会へご確認ください。
    </div>

    <section class="bottom-cta">
      <h2>孤独なドブ板は、可視化で終わる。</h2>
      <p>2027年統一地方選挙応援キャンペーンにつき、マップ共有・目標逆算・SNS日報生成まで全機能を完全0円で開放中です。</p>
      <div class="bottom-cta__actions">
        <a href="{signup_bottom}" data-cta-location="guide_bottom_signup" class="btn-primary">PoliStepを無料で始める →</a>
        <a href="{polidash_url}" data-cta-location="guide_bottom_polidash" target="_blank" rel="noopener noreferrer" class="btn-ghost">選挙ポスター管理なら PoliDash ↗</a>
        <a href="{poliside_url}" data-cta-location="guide_bottom_poliside" target="_blank" rel="noopener noreferrer" class="btn-ghost">初期HP制作0円モニター＆伴走相談（PoliSide） ↗</a>
      </div>
    </section>

    <section class="related">
      <h2>あわせて読みたい PoliStep 実践ガイド</h2>
      <div class="related-grid">{''.join(related_cards)}</div>
    </section>
  </main>

  <footer class="footer">
    <div class="footer__inner">
      <div>
        <a href="/">PoliStep TOP</a>
        <a href="/simulator">無料シミュレーター</a>
        <a href="/guides/">ブログ一覧</a>
        <a href="{polidash_url}" target="_blank" rel="noopener noreferrer">PoliDash</a>
        <a href="{poliside_url}" target="_blank" rel="noopener noreferrer">PoliSide</a>
        <a href="/terms">利用規約</a>
        <a href="/privacy">プライバシーポリシー</a>
      </div>
      <div>&copy; 2026 PoliStep. All rights reserved.</div>
    </div>
  </footer>

  <script>
    document.addEventListener('click', function(e) {{
      var link = e.target.closest('a');
      if (!link || typeof gtag !== 'function') return;
      var href = link.getAttribute('href') || '';
      var loc = link.dataset.ctaLocation || 'guide_body';
      if (href.indexOf('/auth') !== -1) {{
        gtag('event', 'cta_signup_click', {{ event_category: 'CTA', cta_location: loc, page_path: location.pathname }});
      }} else if (href.indexOf('/simulator') !== -1) {{
        gtag('event', 'cta_simulator_click', {{ event_category: 'CTA', cta_location: loc, page_path: location.pathname }});
      }} else if (href.indexOf('poliside.net') !== -1 || href.indexOf('polidash.jp') !== -1) {{
        gtag('event', 'ecosystem_outbound_click', {{
          event_category: 'ecosystem',
          target_product: href.indexOf('polidash.jp') !== -1 ? 'polidash' : 'poliside',
          cta_location: loc,
          page_path: location.pathname,
          link_url: href
        }});
      }}
    }});
  </script>
</body>
</html>
"""


def get_category_style(category):
    c = category or ""
    if any(k in c for k in ("地図", "マッピング", "地域")):
        return {"emoji": "🗺️", "accent": "#0284C7", "bg": "linear-gradient(135deg, #F0F9FF 0%, #E0F2FE 100%)", "pill_bg": "#E0F2FE", "pill_color": "#0369A1"}
    if any(k in c for k in ("逆算", "目標", "予算", "スケジュール")):
        return {"emoji": "🎯", "accent": "#EA580C", "bg": "linear-gradient(135deg, #FFF7ED 0%, #FFEDD5 100%)", "pill_bg": "#FFEDD5", "pill_color": "#C2410C"}
    if any(k in c for k in ("SNS", "日報", "報告", "可視化")):
        return {"emoji": "📱", "accent": "#7C3AED", "bg": "linear-gradient(135deg, #FAF5FF 0%, #EDE9FE 100%)", "pill_bg": "#EDE9FE", "pill_color": "#6D28D9"}
    if any(k in c for k in ("チーム", "支援者", "セキュリティ", "共有")):
        return {"emoji": "🤝", "accent": "#059669", "bg": "linear-gradient(135deg, #ECFDF5 0%, #D1FAE5 100%)", "pill_bg": "#D1FAE5", "pill_color": "#047857"}
    if any(k in c for k in ("公職選挙法", "法令", "手続き", "チェック")):
        return {"emoji": "⚖️", "accent": "#4338CA", "bg": "linear-gradient(135deg, #EEF2FF 0%, #E0E7FF 100%)", "pill_bg": "#E0E7FF", "pill_color": "#3730A3"}
    if any(k in c for k in ("駅頭", "辻立ち")):
        return {"emoji": "🎤", "accent": "#0284C7", "bg": "linear-gradient(135deg, #F0F9FF 0%, #E0F2FE 100%)", "pill_bg": "#E0F2FE", "pill_color": "#0369A1"}
    return {"emoji": "📝", "accent": "#0284C7", "bg": "linear-gradient(135deg, #F8FAFC 0%, #E2E8F0 100%)", "pill_bg": "#E0F2FE", "pill_color": "#0369A1"}


def load_ecosystem_articles():
    if not os.path.exists(ECOSYSTEM_ARTICLES_PATH):
        return []
    try:
        with open(ECOSYSTEM_ARTICLES_PATH, "r", encoding="utf-8") as f:
            data = json.load(f)
        return data if isinstance(data, list) else []
    except Exception as exc:
        print(f"[WARN] Failed reading ecosystemArticles.json: {exc}")
        return []


def render_index_html(all_guides, ecosystem_articles=None):
    ecosystem_articles = ecosystem_articles or []

    # Collect ordered unique categories with counts
    cat_counts = {}
    for g in all_guides:
        cat = g.get("category", "実践ガイド")
        cat_counts[cat] = cat_counts.get(cat, 0) + 1

    filter_pills = [
        f'<button type="button" class="cat-pill active" data-category="all">すべて <span>{len(all_guides)}</span></button>'
    ]
    for cat, cnt in cat_counts.items():
        esc_cat = html_lib.escape(cat)
        filter_pills.append(
            f'<button type="button" class="cat-pill" data-category="{esc_cat}">{esc_cat} <span>{cnt}</span></button>'
        )

    # Featured post (latest article)
    featured_html = ""
    if all_guides:
        fg = all_guides[0]
        fstyle = get_category_style(fg["category"])
        featured_html = f"""
        <a href="/guides/{fg['slug']}" class="featured-card" data-cta-location="guides_blog_featured" data-category="{html_lib.escape(fg['category'])}" data-search="{html_lib.escape((fg['title'] + ' ' + fg['description'] + ' ' + fg['category']).lower())}">
          <div class="featured-card__visual" style="background: {fstyle['bg']};">
            <span class="featured-tag">NEW · PICK UP</span>
            <div class="featured-emoji" aria-hidden="true">{fstyle['emoji']}</div>
            <span class="featured-cat-label" style="color: {fstyle['pill_color']};">{html_lib.escape(fg['category'])}</span>
          </div>
          <div class="featured-card__body">
            <div class="card__meta">
              <span class="badge" style="background: {fstyle['pill_bg']}; color: {fstyle['pill_color']};">{html_lib.escape(fg['category'])}</span>
              <span class="meta-info"><time datetime="{fg['published_at']}">{fg['published_at']}</time> · 約{fg['read_minutes']}分</span>
            </div>
            <h2>{html_lib.escape(fg['title'])}</h2>
            <p>{html_lib.escape(fg['description'])}</p>
            <span class="card__more">この記事を読む →</span>
          </div>
        </a>"""

    # Article grid cards (all articles included so filtering works seamlessly; index 0 hidden when unfiltered since it's in featured)
    cards = []
    for idx, g in enumerate(all_guides):
        style = get_category_style(g["category"])
        extra_cls = " is-featured-dup" if idx == 0 else ""
        cards.append(f"""
        <a href="/guides/{g['slug']}" class="card{extra_cls}" data-cta-location="guides_index_card" data-category="{html_lib.escape(g['category'])}" data-search="{html_lib.escape((g['title'] + ' ' + g['description'] + ' ' + g['category']).lower())}">
          <div class="card__cover" style="background: {style['bg']};">
            <span class="card__cover-emoji" aria-hidden="true">{style['emoji']}</span>
            <span class="badge" style="background: {style['pill_bg']}; color: {style['pill_color']};">{html_lib.escape(g['category'])}</span>
          </div>
          <div class="card__body">
            <div class="card__date">
              <time datetime="{g['published_at']}">{g['published_at']}</time>
              <span>約{g['read_minutes']}分で読了</span>
            </div>
            <h2>{html_lib.escape(g['title'])}</h2>
            <p>{html_lib.escape(g['description'])}</p>
            <span class="card__more">記事を読む →</span>
          </div>
        </a>""")

    # Sister media (PoliSide) articles block
    poliside_insight = build_utm("https://poliside.net/insight/", "guides_index", "guides_index_poliside")
    polidash_url = build_utm("https://polidash.jp/", "guides_index", "guides_index_polidash")
    ecosystem_section_html = ""
    if ecosystem_articles:
        eco_cards = []
        for art in ecosystem_articles[:6]:
            raw_url = art.get("url", "https://poliside.net/insight/")
            eco_cards.append(f"""
            <a href="{html_lib.escape(raw_url)}" target="_blank" rel="noopener noreferrer" class="eco-card" data-cta-location="guides_blog_poliside_article">
              <div class="eco-card__meta">
                <span class="eco-pill">{html_lib.escape(art.get('category', 'コラム'))}</span>
                <time datetime="{html_lib.escape(art.get('published_at', ''))}">{html_lib.escape(art.get('date_jp', art.get('published_at', '')))}</time>
              </div>
              <h3>{html_lib.escape(art.get('title', ''))}</h3>
              <p>{html_lib.escape(art.get('digest', ''))}</p>
              <span class="eco-card__more">PoliSideで読む ↗</span>
            </a>""")
        ecosystem_section_html = f"""
        <section class="eco-section" aria-label="姉妹メディアPoliSideの新着コラム">
          <div class="eco-section__head">
            <div>
              <span class="eco-label">PARTNER COLUMN · POLISIDE</span>
              <h2>選挙準備・広報の総合ノウハウ（PoliSide新着）</h2>
            </div>
            <a href="{poliside_insight}" data-cta-location="guides_index_poliside_all" target="_blank" rel="noopener noreferrer" class="eco-all-link">すべての記事を見る ↗</a>
          </div>
          <div class="eco-grid">{''.join(eco_cards)}</div>
        </section>"""

    bc_ld = {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "TOP", "item": "https://polistep.jp/"},
            {"@type": "ListItem", "position": 2, "name": "政治活動DXブログ（実践ガイド）", "item": "https://polistep.jp/guides/"}
        ]
    }
    blog_ld = {
        "@context": "https://schema.org",
        "@type": "Blog",
        "name": "PoliStep 政治活動DXブログ（実践ガイド）",
        "url": "https://polistep.jp/guides/",
        "description": "日々の地域回り・目標逆算・SNS日報・公職選挙法チェックリストなど、少人数陣営や無所属新人のための政治活動DX実践ブログ。",
        "publisher": {"@type": "Organization", "name": "PoliStep", "url": "https://polistep.jp/"}
    }

    return f"""<!DOCTYPE html>
<html lang="ja">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <link rel="icon" type="image/svg+xml" href="/favicon.svg?v=20261226" />
  <link rel="icon" type="image/x-icon" href="/favicon.ico?v=20261226" />
  <link rel="apple-touch-icon" href="/apple-touch-icon.png?v=20261226" />
  <meta name="theme-color" content="#2563EB" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Fredoka:wght@600;700&family=M+PLUS+Rounded+1c:wght@500;700;800&display=swap" rel="stylesheet" />
  <title>政治活動DXブログ（実践ガイド一覧） | PoliStep</title>
  <meta name="description" content="紙の住宅地図からの脱却、選挙日からの1日ノルマ逆算、30秒SNS日報ルーティン、公職選挙法チェックリストまで。日々の政治活動を可視化するPoliStep公式ブログ・実践ガイド集。" />
  <link rel="canonical" href="https://polistep.jp/guides/" />
  <script async src="https://www.googletagmanager.com/gtag/js?id={GA_ID}"></script>
  <script>
    window.dataLayer = window.dataLayer || [];
    function gtag(){{dataLayer.push(arguments);}}
    gtag('js', new Date());
    gtag('config', '{GA_ID}');
  </script>
  <meta property="og:title" content="政治活動DXブログ（実践ガイド一覧） | PoliStep" />
  <meta property="og:description" content="日々の政治活動をスマホ地図とグラフで可視化する実践ノウハウブログ。" />
  <meta property="og:type" content="website" />
  <meta property="og:url" content="https://polistep.jp/guides/" />
  <meta property="og:image" content="https://polistep.jp/ogp.png?v=20261226" />
  <style>
    :root {{ --primary: #0284C7; --primary-dark: #0369A1; --bg: #F8FAFC; --surface: #FFFFFF; --text: #0F172A; --muted: #475569; --border: #E2E8F0; }}
    * {{ box-sizing: border-box; }}
    body {{ margin: 0; font-family: -apple-system, BlinkMacSystemFont, "Hiragino Sans", "Noto Sans JP", sans-serif; background: var(--bg); color: var(--text); line-height: 1.75; }}
    .header {{ position: sticky; top: 0; z-index: 40; background: rgba(255,255,255,0.94); backdrop-filter: blur(10px); border-bottom: 1px solid var(--border); }}
    .header__inner {{ max-width: 1080px; margin: 0 auto; padding: 12px 20px; display: flex; justify-content: space-between; align-items: center; gap: 12px; }}
    .logo {{ display: inline-flex; align-items: center; gap: 8px; text-decoration: none; color: #161E2E; font-family: 'Fredoka', 'M PLUS Rounded 1c', 'Hiragino Maru Gothic ProN', ui-rounded, sans-serif; font-weight: 700; font-size: 1.22rem; }}
    .logo img {{ width: 28px; height: 28px; border-radius: 7px; box-shadow: 0 2px 6px rgba(14,165,233,0.18); }}
    .nav {{ display: flex; align-items: center; gap: 14px; }}
    .nav a {{ text-decoration: none; font-size: 0.86rem; font-weight: 700; color: var(--muted); white-space: nowrap; }}
    .nav a:hover {{ color: var(--primary); }}
    .nav a.nav-active {{ color: var(--primary); font-weight: 800; }}
    .nav a.nav-sim {{ background: #F0F9FF; color: #0369A1; padding: 6px 12px; border-radius: 999px; border: 1px solid #BAE6FD; }}
    .btn-primary {{ display: inline-flex; align-items: center; gap: 6px; background: var(--primary); color: #fff !important; text-decoration: none; font-weight: 800; padding: 9px 18px; border-radius: 999px; font-size: 0.86rem; transition: background 0.15s; }}
    .btn-primary:hover {{ background: var(--primary-dark); }}
    .blog-hero {{ background: linear-gradient(180deg, #FFFFFF 0%, #F1F5F9 100%); border-bottom: 1px solid var(--border); padding: 40px 20px 36px; }}
    .blog-hero__inner {{ max-width: 1080px; margin: 0 auto; }}
    .breadcrumb {{ font-size: 0.8rem; color: var(--muted); margin-bottom: 14px; }}
    .breadcrumb a {{ color: var(--muted); text-decoration: none; }}
    .breadcrumb a:hover {{ color: var(--primary); }}
    .hero-top-row {{ display: flex; flex-wrap: wrap; align-items: center; gap: 10px; margin-bottom: 10px; }}
    .badge {{ display: inline-block; background: #E0F2FE; color: #0369A1; font-size: 0.72rem; font-weight: 800; padding: 3px 10px; border-radius: 999px; }}
    .hero-stat {{ font-size: 0.76rem; font-weight: 700; color: #475569; background: #FFFFFF; border: 1px solid var(--border); padding: 3px 10px; border-radius: 999px; }}
    h1 {{ font-size: clamp(1.65rem, 3.5vw, 2.3rem); font-weight: 900; margin: 6px 0 10px; letter-spacing: -0.02em; }}
    .lead {{ color: var(--muted); max-width: 720px; margin: 0 0 22px; font-size: 0.96rem; }}
    .filter-bar {{ display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; }}
    .cat-pills {{ display: flex; flex-wrap: wrap; gap: 8px; }}
    .cat-pill {{ appearance: none; border: 1px solid var(--border); background: #FFFFFF; color: #334155; font-size: 0.8rem; font-weight: 700; padding: 6px 13px; border-radius: 999px; cursor: pointer; display: inline-flex; align-items: center; gap: 6px; transition: all 0.15s; }}
    .cat-pill span {{ font-size: 0.72rem; color: #64748B; background: #F1F5F9; padding: 1px 7px; border-radius: 999px; }}
    .cat-pill:hover {{ border-color: var(--primary); color: var(--primary); }}
    .cat-pill.active {{ background: #0F172A; color: #FFFFFF; border-color: #0F172A; }}
    .cat-pill.active span {{ background: rgba(255,255,255,0.2); color: #FFFFFF; }}
    .search-input {{ min-width: 220px; padding: 8px 14px; border: 1px solid #CBD5E1; border-radius: 999px; font-size: 0.84rem; background: #FFFFFF; color: var(--text); outline: none; }}
    .search-input:focus {{ border-color: var(--primary); box-shadow: 0 0 0 3px rgba(14,165,233,0.12); }}
    .main {{ max-width: 1080px; margin: 0 auto; padding: 36px 20px 80px; }}
    .featured-card {{ display: grid; grid-template-columns: 320px 1fr; background: var(--surface); border: 1.5px solid #BAE6FD; border-radius: 22px; overflow: hidden; text-decoration: none; color: var(--text); margin-bottom: 32px; box-shadow: 0 8px 24px rgba(15,23,42,0.05); transition: transform 0.18s, box-shadow 0.18s; }}
    .featured-card:hover {{ transform: translateY(-2px); box-shadow: 0 14px 32px rgba(14,165,233,0.12); }}
    .featured-card__visual {{ padding: 28px; display: flex; flex-direction: column; justify-content: space-between; align-items: flex-start; min-height: 220px; }}
    .featured-tag {{ background: #0F172A; color: #FFFFFF; font-size: 0.7rem; font-weight: 800; padding: 4px 10px; border-radius: 999px; letter-spacing: 0.05em; }}
    .featured-emoji {{ font-size: 3.4rem; line-height: 1; margin: 14px 0; }}
    .featured-cat-label {{ font-size: 0.84rem; font-weight: 900; }}
    .featured-card__body {{ padding: 28px 30px; display: flex; flex-direction: column; justify-content: center; }}
    .featured-card__body h2 {{ font-size: 1.32rem; font-weight: 900; line-height: 1.45; margin: 10px 0 10px; }}
    .featured-card__body p {{ font-size: 0.9rem; color: var(--muted); margin: 0 0 16px; }}
    .card__meta {{ display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 8px; font-size: 0.78rem; color: var(--muted); }}
    .meta-info {{ font-weight: 600; color: #64748B; }}
    .grid {{ display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 22px; margin-bottom: 44px; }}
    .card {{ display: flex; flex-direction: column; background: var(--surface); border: 1px solid var(--border); border-radius: 18px; overflow: hidden; text-decoration: none; color: var(--text); transition: border-color 0.15s, transform 0.15s, box-shadow 0.15s; }}
    .card.is-featured-dup {{ display: none; }}
    .grid.is-filtered .card.is-featured-dup {{ display: flex; }}
    .card:hover {{ border-color: var(--primary); transform: translateY(-2px); box-shadow: 0 10px 24px rgba(15,23,42,0.06); }}
    .card__cover {{ padding: 18px 20px; display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid rgba(15,23,42,0.05); }}
    .card__cover-emoji {{ font-size: 1.85rem; line-height: 1; }}
    .card__body {{ padding: 18px 20px 22px; display: flex; flex-direction: column; flex: 1; }}
    .card__date {{ display: flex; justify-content: space-between; font-size: 0.76rem; color: #64748B; font-weight: 600; margin-bottom: 8px; }}
    .card h2 {{ font-size: 1.04rem; font-weight: 900; line-height: 1.48; margin: 0 0 10px; }}
    .card p {{ font-size: 0.85rem; color: var(--muted); margin: 0 0 16px; flex: 1; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }}
    .card__more {{ font-size: 0.84rem; font-weight: 800; color: var(--primary); }}
    .empty-state {{ display: none; text-align: center; padding: 48px 20px; background: #FFFFFF; border: 1px dashed #CBD5E1; border-radius: 18px; color: var(--muted); margin-bottom: 40px; }}
    .sim-banner {{ background: linear-gradient(135deg, #0F172A 0%, #0C4A6E 100%); color: #FFFFFF; border-radius: 22px; padding: 30px 28px; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 20px; margin-bottom: 48px; }}
    .sim-banner__tag {{ display: inline-block; background: rgba(249,115,22,0.22); color: #FDBA74; border: 1px solid rgba(251,146,60,0.45); font-size: 0.74rem; font-weight: 800; padding: 3px 10px; border-radius: 999px; margin-bottom: 8px; }}
    .sim-banner h2 {{ margin: 0 0 6px; font-size: 1.32rem; font-weight: 900; }}
    .sim-banner p {{ margin: 0; font-size: 0.9rem; color: #CBD5E1; max-width: 600px; }}
    .btn-orange {{ display: inline-flex; align-items: center; gap: 6px; background: linear-gradient(135deg, #F97316 0%, #EA580C 100%); color: #FFFFFF !important; text-decoration: none; font-weight: 900; padding: 13px 24px; border-radius: 999px; font-size: 0.94rem; white-space: nowrap; box-shadow: 0 8px 20px rgba(249,115,22,0.35); }}
    .eco-section {{ margin-bottom: 48px; padding-top: 36px; border-top: 1px solid var(--border); }}
    .eco-section__head {{ display: flex; flex-wrap: wrap; justify-content: space-between; align-items: flex-end; gap: 12px; margin-bottom: 20px; }}
    .eco-label {{ display: inline-block; font-size: 0.7rem; font-weight: 800; color: #475569; letter-spacing: 0.05em; margin-bottom: 4px; }}
    .eco-section h2 {{ margin: 0; font-size: 1.25rem; font-weight: 900; }}
    .eco-all-link {{ color: var(--primary); font-size: 0.85rem; font-weight: 800; text-decoration: none; }}
    .eco-grid {{ display: grid; grid-template-columns: repeat(auto-fill, minmax(290px, 1fr)); gap: 16px; }}
    .eco-card {{ display: flex; flex-direction: column; background: #FFFFFF; border: 1px solid var(--border); border-radius: 16px; padding: 18px 20px; text-decoration: none; color: var(--text); transition: border-color 0.15s; }}
    .eco-card:hover {{ border-color: var(--primary); }}
    .eco-card__meta {{ display: flex; align-items: center; gap: 8px; font-size: 0.74rem; color: #64748B; margin-bottom: 8px; }}
    .eco-pill {{ background: #F1F5F9; color: #334155; font-weight: 800; padding: 2px 8px; border-radius: 6px; }}
    .eco-card h3 {{ font-size: 0.96rem; font-weight: 800; line-height: 1.48; margin: 0 0 8px; }}
    .eco-card p {{ font-size: 0.82rem; color: var(--muted); margin: 0 0 12px; flex: 1; }}
    .eco-card__more {{ font-size: 0.8rem; font-weight: 800; color: var(--primary); }}
    .cta {{ background: #0F172A; color: #fff; border-radius: 22px; padding: 36px 24px; text-align: center; }}
    .cta h2 {{ margin: 0 0 10px; font-size: 1.45rem; font-weight: 900; }}
    .cta p {{ color: #CBD5E1; margin: 0 0 22px; font-size: 0.94rem; }}
    .cta__actions {{ display: flex; flex-wrap: wrap; justify-content: center; gap: 12px; }}
    .btn-ghost {{ display: inline-flex; align-items: center; gap: 6px; background: rgba(255,255,255,0.1); color: #fff; text-decoration: none; font-weight: 700; padding: 10px 18px; border-radius: 999px; font-size: 0.88rem; }}
    .footer {{ background: #0F172A; color: #94A3B8; padding: 36px 20px; font-size: 0.84rem; }}
    .footer__inner {{ max-width: 1080px; margin: 0 auto; display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 16px; }}
    .footer a {{ color: #CBD5E1; text-decoration: none; margin-right: 16px; }}
    @media (max-width: 780px) {{
      .featured-card {{ grid-template-columns: 1fr; }}
      .featured-card__visual {{ min-height: 140px; padding: 20px; }}
      .featured-card__body {{ padding: 20px; }}
      .nav a.hide-sm {{ display: none; }}
      .search-input {{ width: 100%; }}
    }}
  </style>
  <script type="application/ld+json">{json.dumps(bc_ld, ensure_ascii=False)}</script>
  <script type="application/ld+json">{json.dumps(blog_ld, ensure_ascii=False)}</script>
</head>
<body>
  <header class="header">
    <div class="header__inner">
      <a href="/" class="logo"><img src="/brand/polistep-mark.svg?v=20261226" alt="PoliStep" />Poli<span style="color:#2563EB;">Step</span></a>
      <nav class="nav">
        <a href="/" class="hide-sm">TOP</a>
        <a href="/simulator" data-cta-location="guides_header_simulator" class="nav-sim">無料シミュレーター</a>
        <a href="/guides/" class="nav-active hide-sm">ブログ</a>
        <a href="/auth?mode=register&utm_source=polistep&utm_medium=guide&utm_campaign=guides_index&utm_content=header_signup" data-cta-location="guides_index_header_signup" class="btn-primary">無料で始める</a>
      </nav>
    </div>
  </header>

  <section class="blog-hero">
    <div class="blog-hero__inner">
      <nav class="breadcrumb"><a href="/">TOP</a> / 政治活動DXブログ（実践ガイド）</nav>
      <div class="hero-top-row">
        <span class="badge">POLISTEP OFFICIAL BLOG</span>
        <span class="hero-stat">全{len(all_guides)}記事公開中</span>
        <span class="hero-stat">週3回 実務ガイド更新</span>
      </div>
      <h1>政治活動DXブログ・実践ガイド</h1>
      <p class="lead">日々の地域回り・対話記録・駅頭・目標逆算・SNS日報・公職選挙法チェックリストまで。無所属新人や少人数陣営が「迷わず続けられる」実務ノウハウをまとめました。</p>
      <div class="filter-bar">
        <div class="cat-pills" id="catPills" role="tablist" aria-label="記事カテゴリ絞り込み">
          {''.join(filter_pills)}
        </div>
        <input type="search" id="blogSearch" class="search-input" placeholder="キーワードで記事を検索..." aria-label="記事を検索" />
      </div>
    </div>
  </section>

  <main class="main">
    <section class="sim-banner" style="margin-top:0;margin-bottom:28px;padding:20px 24px;" aria-label="無料シミュレータークイック導線">
      <div>
        <span class="sim-banner__tag">登録不要・10秒で無料試算</span>
        <h2 style="font-size:1.18rem;margin-bottom:4px;">記事を読む前に「1日何件・費用いくら？」を10秒試算</h2>
        <p style="font-size:0.86rem;">自治体規模と残日数を選ぶだけで、会社員・子育て両立ペースの1日ノルマと法定費用がすぐ分かります。</p>
      </div>
      <a href="/simulator?utm_source=polistep&utm_medium=guide&utm_campaign=guides_index&utm_content=top_simulator" data-cta-location="guides_index_top_simulator" class="btn-orange">無料シミュレーターを試す →</a>
    </section>

    <div id="featuredWrap">{featured_html}</div>
    <div class="grid" id="blogGrid">{''.join(cards)}</div>
    <div class="empty-state" id="emptyState">該当する記事が見つかりませんでした。別のカテゴリやキーワードでお試しください。</div>

    <section class="sim-banner" aria-label="無料シミュレーター">
      <div>
        <span class="sim-banner__tag">登録不要・10秒で無料試算</span>
        <h2>あなたの選挙区で「1日何件・費用いくら？」を即計算</h2>
        <p>自治体規模と残日数を選ぶだけで、会社員・子育て両立ペースの1日ノルマや法定供託金・DXコスト削減額をシミュレーションできます。</p>
      </div>
      <a href="/simulator" data-cta-location="guides_blog_simulator_banner" class="btn-orange">無料シミュレーターを試す →</a>
    </section>

    {ecosystem_section_html}

    <section class="cta">
      <h2>今すぐ無料で活動マップを作成</h2>
      <p>2027年統一地方選挙応援キャンペーン中。すべての機能を完全0円でお試しいただけます。</p>
      <div class="cta__actions">
        <a href="/auth?mode=register&utm_source=polistep&utm_medium=guide&utm_campaign=guides_index&utm_content=bottom_signup" data-cta-location="guides_index_bottom_signup" class="btn-primary">無料でアカウント作成 →</a>
        <a href="{polidash_url}" data-cta-location="guides_index_bottom_polidash" target="_blank" rel="noopener noreferrer" class="btn-ghost">選挙ポスター管理なら PoliDash（無料） ↗</a>
        <a href="{poliside_insight}" data-cta-location="guides_index_poliside" target="_blank" rel="noopener noreferrer" class="btn-ghost">選挙準備の総合ノウハウ（PoliSide） ↗</a>
      </div>
    </section>
  </main>

  <footer class="footer">
    <div class="footer__inner">
      <div>
        <a href="/">PoliStep TOP</a>
        <a href="/simulator">無料シミュレーター</a>
        <a href="/guides/">政治活動DXブログ</a>
        <a href="{polidash_url}" target="_blank" rel="noopener noreferrer">PoliDash</a>
        <a href="{poliside_insight}" target="_blank" rel="noopener noreferrer">PoliSide</a>
        <a href="/terms">利用規約</a>
        <a href="/privacy">プライバシーポリシー</a>
      </div>
      <div>&copy; 2026 PoliStep. All rights reserved.</div>
    </div>
  </footer>

  <script>
    (function() {{
      var activeCat = 'all';
      var pills = document.querySelectorAll('#catPills .cat-pill');
      var grid = document.getElementById('blogGrid');
      var cards = Array.prototype.slice.call(document.querySelectorAll('#blogGrid .card'));
      var featuredWrap = document.getElementById('featuredWrap');
      var searchInput = document.getElementById('blogSearch');
      var emptyState = document.getElementById('emptyState');

      function applyFilter() {{
        var q = (searchInput ? searchInput.value : '').trim().toLowerCase();
        var isFiltering = activeCat !== 'all' || q.length > 0;
        if (featuredWrap) featuredWrap.style.display = isFiltering ? 'none' : 'block';
        if (grid) grid.classList.toggle('is-filtered', isFiltering);

        var visibleCount = 0;
        cards.forEach(function(card, idx) {{
          var cat = card.getAttribute('data-category') || '';
          var text = card.getAttribute('data-search') || '';
          var matchCat = activeCat === 'all' || cat === activeCat;
          var matchQ = !q || text.indexOf(q) !== -1;
          var show = matchCat && matchQ && (isFiltering || idx !== 0);
          card.style.display = show ? 'flex' : 'none';
          if (matchCat && matchQ) visibleCount++;
        }});
        if (emptyState) emptyState.style.display = visibleCount === 0 ? 'block' : 'none';
      }}

      pills.forEach(function(btn) {{
        btn.addEventListener('click', function() {{
          activeCat = btn.getAttribute('data-category') || 'all';
          pills.forEach(function(p) {{ p.classList.toggle('active', p === btn); }});
          applyFilter();
        }});
      }});
      if (searchInput) searchInput.addEventListener('input', applyFilter);
    }})();

    document.addEventListener('click', function(e) {{
      var link = e.target.closest('a');
      if (!link || typeof gtag !== 'function') return;
      var href = link.getAttribute('href') || '';
      var loc = link.dataset.ctaLocation || 'guides_index';
      if (href.indexOf('/auth') !== -1) {{
        gtag('event', 'cta_signup_click', {{ event_category: 'CTA', cta_location: loc, page_path: location.pathname }});
      }} else if (href.indexOf('/simulator') !== -1) {{
        gtag('event', 'cta_simulator_click', {{ event_category: 'CTA', cta_location: loc, page_path: location.pathname }});
      }} else if (href.indexOf('poliside.net') !== -1 || href.indexOf('polidash.jp') !== -1) {{
        gtag('event', 'ecosystem_outbound_click', {{
          event_category: 'ecosystem',
          target_product: href.indexOf('polidash.jp') !== -1 ? 'polidash' : 'poliside',
          cta_location: loc,
          page_path: location.pathname,
          link_url: href
        }});
      }}
    }});
  </script>
</body>
</html>
"""


def get_all_guides():
    merged = list(GUIDES)
    seen = {g["slug"] for g in merged}
    if os.path.exists(GENERATED_GUIDES_PATH):
        try:
            with open(GENERATED_GUIDES_PATH, "r", encoding="utf-8") as f:
                extra = json.load(f)
            if isinstance(extra, list):
                for item in extra:
                    if item.get("slug") and item["slug"] not in seen:
                        merged.append(item)
                        seen.add(item["slug"])
        except Exception as exc:
            print(f"[WARN] Failed reading generated_guides.json: {exc}")
    # Newest published_at first for index/LP freshness while preserving order for same date
    merged.sort(key=lambda g: g.get("published_at", "2026-11-28"), reverse=True)
    return merged


def update_sitemap_and_llms(all_guides):
    latest_date = max((g.get("published_at", "2026-12-01") for g in all_guides), default="2026-12-01")
    # 1. Update public/sitemap.xml
    guide_urls_xml = [
        f"""  <url>
    <loc>https://polistep.jp/start</loc>
    <lastmod>{latest_date}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.95</priority>
  </url>""",
        f"""  <url>
    <loc>https://polistep.jp/report</loc>
    <lastmod>{latest_date}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.95</priority>
  </url>""",
        f"""  <url>
    <loc>https://polistep.jp/report/demo</loc>
    <lastmod>{latest_date}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.9</priority>
  </url>""",
        f"""  <url>
    <loc>https://polistep.jp/report/guide</loc>
    <lastmod>{latest_date}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.9</priority>
  </url>""",
        f"""  <url>
    <loc>https://polistep.jp/simulator</loc>
    <lastmod>{latest_date}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.95</priority>
  </url>""",
        f"""  <url>
    <loc>https://polistep.jp/guides/</loc>
    <lastmod>{latest_date}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.9</priority>
  </url>"""
    ]
    for g in all_guides:
        guide_urls_xml.append(f"""  <url>
    <loc>https://polistep.jp/guides/{g['slug']}</loc>
    <lastmod>{g['published_at']}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.85</priority>
  </url>""")

    sitemap_xml = f"""<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://polistep.jp/</loc>
    <lastmod>{latest_date}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
  </url>
{chr(10).join(guide_urls_xml)}
</urlset>
"""
    with open(SITEMAP_PATH, "w", encoding="utf-8") as f:
        f.write(sitemap_xml)

    # 2. Update public/llms.txt with PoliStep simulator + official guides block
    if os.path.exists(LLMS_PATH):
        with open(LLMS_PATH, "r", encoding="utf-8") as f:
            llms = f.read()
        guide_lines = "\n".join(
            f"- [{g['title']}](https://polistep.jp/guides/{g['slug']}): {g['description']}"
            for g in all_guides
        )
        block = f"""<!-- POLISTEP_GUIDES_START -->
## PoliStep 無料ツール・政治活動DX実践ガイド（独自ナレッジ）
- [PoliStart（ポリスタート）｜地方選挙の出馬手続き・供託金・公費負担＆締切ナビ（無料・登録不要）](https://polistep.jp/start): 自治体区分と告示予定日を選ぶだけで、供託金・令和7年改正準拠の公費負担上限・立候補届出書類・逆算スケジュール＆.icsカレンダーを即時生成。PoliStepアカウントで進捗保存・同期可能
- [PoliReport（ポリレポート）｜政治資金収支報告書サポート・領収書AI自動仕分け](https://polistep.jp/report): レシートをスマホ撮影するだけで法定13費目へAI自動仕分け。資金管理団体（5万円以上）・その他政治団体・国会議員関係（1万円超）の3区分ルール、企業献金NG・パーティー5万円超アラート、BOM付きCSV出力・A4領収書台紙印刷に完全対応
- [PoliReport 操作デモ（登録不要・無料体験）](https://polistep.jp/report/demo): サンプルレシートAI仕分け・団体3区分切替・総務省様式第7号CSVダウンロードを登録不要でそのまま体験
- [PoliReport 機能・2027年法改正・総務省出力・料金詳細](https://polistep.jp/report/guide): 改正政治資金規正法2027年1月施行ポイント・支出13費目＆収入8費目・総務省ソフト転記手順・料金比較の詳細解説
- [地方選挙 活動ノルマ＆費用・供託金シミュレーター（無料・登録不要）](https://polistep.jp/simulator): 自治体規模・残日数から1日の必要活動件数・供託金・公費負担・コスト削減額を10秒で無料試算
- [政治活動DX実践ガイド一覧](https://polistep.jp/guides/): 地域活動マッピング・目標逆算・SNS日報・チーム共有の専門ガイド集
{guide_lines}
<!-- POLISTEP_GUIDES_END -->"""
        if "<!-- POLISTEP_GUIDES_START -->" in llms:
            llms = re.sub(
                r"<!-- POLISTEP_GUIDES_START -->.*?<!-- POLISTEP_GUIDES_END -->",
                block,
                llms,
                flags=re.DOTALL,
            )
        elif "## 主要リンク" in llms:
            llms = llms.replace("## 主要リンク", block + "\n\n## 主要リンク", 1)
        if "/simulator" not in llms.split("## 主要リンク")[-1]:
            llms = llms.replace(
                "- [ホーム（サービス概要・料金）](https://polistep.jp/)",
                "- [ホーム（サービス概要・料金）](https://polistep.jp/)\n- [地方選挙 活動ノルマ＆費用シミュレーター（無料）](https://polistep.jp/simulator)",
            )
        with open(LLMS_PATH, "w", encoding="utf-8") as f:
            f.write(llms)


def sync_index_noscript(all_guides):
    if not os.path.exists(INDEX_HTML_PATH):
        return
    with open(INDEX_HTML_PATH, "r", encoding="utf-8") as f:
        content = f.read()
    items = [
        '          <li><a href="/start">PoliStart（ポリスタート）｜地方選挙の出馬手続き・供託金・公費負担＆締切ナビ（無料・登録不要）</a></li>',
        '          <li><a href="/report">PoliReport（ポリレポート）｜政治資金収支報告書サポート・領収書AI自動仕分け</a></li>',
        '          <li><a href="/simulator">地方選挙 活動ノルマ＆費用・供託金シミュレーター（無料・登録不要）</a></li>',
        '          <li><a href="/guides/">政治活動DX実践ガイド一覧</a></li>',
    ]
    for g in all_guides:
        items.append(f'          <li><a href="/guides/{g["slug"]}">{html_lib.escape(g["title"])}</a></li>')
    new_block = "<!-- ROOT_FALLBACK_LIST_START -->\n        <ul>\n" + "\n".join(items) + "\n        </ul>\n        <!-- ROOT_FALLBACK_LIST_END -->"
    if "<!-- ROOT_FALLBACK_LIST_START -->" in content:
        updated = re.sub(
            r"<!-- ROOT_FALLBACK_LIST_START -->.*?<!-- ROOT_FALLBACK_LIST_END -->",
            new_block,
            content,
            count=1,
            flags=re.DOTALL,
        )
    else:
        updated = re.sub(r"<ul>.*?</ul>", "<ul>\n" + "\n".join(items) + "\n        </ul>", content, count=1, flags=re.DOTALL)
    if updated != content:
        with open(INDEX_HTML_PATH, "w", encoding="utf-8") as f:
            f.write(updated)


def main():
    all_guides = get_all_guides()
    ecosystem_articles = load_ecosystem_articles()
    os.makedirs(GUIDES_DIR, exist_ok=True)
    for g in all_guides:
        out_path = os.path.join(GUIDES_DIR, f"{g['slug']}.html")
        with open(out_path, "w", encoding="utf-8") as f:
            f.write(render_guide_html(g, all_guides))

    with open(os.path.join(GUIDES_DIR, "index.html"), "w", encoding="utf-8") as f:
        f.write(render_index_html(all_guides, ecosystem_articles))

    summary_json = [
        {
            "slug": g["slug"],
            "category": g["category"],
            "title": g["title"],
            "description": g["description"],
            "published_at": g["published_at"],
            "read_minutes": g["read_minutes"],
            "url": f"/guides/{g['slug']}",
        }
        for g in all_guides
    ]
    os.makedirs(os.path.dirname(GUIDES_JSON_PATH), exist_ok=True)
    with open(GUIDES_JSON_PATH, "w", encoding="utf-8") as f:
        json.dump(summary_json, f, ensure_ascii=False, indent=2)

    update_sitemap_and_llms(all_guides)
    sync_index_noscript(all_guides)
    print(f"[SUCCESS] Generated {len(all_guides)} static guides + index, simulator sitemap, llms.txt, and polistepGuides.json.")


if __name__ == "__main__":
    main()
