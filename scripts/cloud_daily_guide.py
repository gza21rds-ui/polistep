#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Cloud Auto-Publisher for PoliStep Official Guides (GitHub Actions, 3x/week).
Picks the next pending topic from scripts/topic_queue_polistep.json, generates a structured
SEO/AEO guide (via Gemini API when GEMINI_API_KEY is available, or a high-quality deterministic
structured template fallback), appends it to src/data/generated_guides.json, and runs build_guides.py
to regenerate static HTML, /guides/index.html, sitemap.xml, llms.txt, and polistepGuides.json.
"""

import json
import os
import re
import subprocess
import sys
import urllib.request
from datetime import datetime, timedelta, timezone

JST = timezone(timedelta(hours=9))
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
QUEUE_PATH = os.path.join(BASE_DIR, "scripts", "topic_queue_polistep.json")
GENERATED_PATH = os.path.join(BASE_DIR, "src", "data", "generated_guides.json")
BUILD_SCRIPT = os.path.join(BASE_DIR, "scripts", "build_guides.py")


def load_json(path, default):
    if not os.path.exists(path):
        return default
    with open(path, "r", encoding="utf-8") as f:
        return json.load(f)


def save_json(path, data):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)


def generate_guide_with_gemini(topic, today_str):
    api_key = os.environ.get("GEMINI_API_KEY", "").strip()
    if not api_key:
        return None

    prompt = f"""あなたは若手政治家・地方選挙の新人候補者向け政治活動DXアプリ「PoliStep（ポリステップ）」の公式編集長です。
以下のテーマについて、Google検索（SEO）とAI検索（AEO）の両方で高く評価される実務ガイドをJSON形式のみで出力してください。

【テーマ情報】
- スラッグ: {topic['slug']}
- カテゴリ: {topic['category']}
- タイトル: {topic['title']}
- 狙いキーワード: {', '.join(topic['target_keywords'])}
- 読者の核心質問: {topic['aeo_question']}

【必須ルール】
- 公職選挙法・政治資金規正法に配慮し、事前運動や戸別訪問の禁止など法令遵守の注意点を自然な文脈で入れる（最終確認は管轄の選挙管理委員会へ案内）。
- 現場でそのまま使える具体的な数字・チェックリスト・比較表を必ず含める。
- 無料ツール「PoliStep」（スマホ地図ワンタップ記録・目標逆算・SNS日報生成・アプリ不要共有）や、無料シミュレーター（/simulator）、必要に応じて姉妹アプリ「PoliDash」「PoliSide」を自然な解決策として紹介する。
- 出力は純粋なJSONオブジェクトのみ（マークダウンの```json等は付けない）。

【出力JSONスキーマ】
{{
  "description": "110〜130文字のメタディスクリプション",
  "tldr": "140〜180文字の結論・30秒要約",
  "read_minutes": 5,
  "sections": [
    {{
      "heading": "1. 見出し（具体的）",
      "paragraphs": ["段落1", "段落2"],
      "table": {{
        "headers": ["列1", "列2", "列3"],
        "rows": [["値1", "値2", "値3"], ["値4", "値5", "値6"], ["値7", "値8", "値9"]]
      }}
    }},
    {{
      "heading": "2. 見出し（実務チェックリスト）",
      "paragraphs": ["導入段落"],
      "bullets": ["具体項目1", "具体項目2", "具体項目3", "具体項目4"]
    }},
    {{
      "heading": "3. 見出し（PoliStep・無料DXでの継続運用）",
      "paragraphs": ["段落1", "段落2"]
    }}
  ],
  "faqs": [
    {{"q": "よくある質問1（AEO質問ベース）", "a": "具体的で丁寧な回答1"}},
    {{"q": "よくある質問2（実務の疑問）", "a": "具体的で丁寧な回答2"}}
  ]
}}
"""

    for model in ("gemini-2.5-flash", "gemini-2.0-flash"):
        try:
            url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={api_key}"
            payload = json.dumps({
                "contents": [{"parts": [{"text": prompt}]}],
                "generationConfig": {"temperature": 0.5, "responseMimeType": "application/json"},
            }).encode("utf-8")
            req = urllib.request.Request(url, data=payload, headers={"Content-Type": "application/json"}, method="POST")
            with urllib.request.urlopen(req, timeout=45) as resp:
                data = json.loads(resp.read().decode("utf-8"))
            raw_text = data["candidates"][0]["content"]["parts"][0]["text"].strip()
            raw_text = re.sub(r"^```json\s*|```$", "", raw_text).strip()
            parsed = json.loads(raw_text)
            if parsed.get("description") and parsed.get("tldr") and len(parsed.get("sections", [])) >= 2:
                return {
                    "slug": topic["slug"],
                    "category": topic["category"],
                    "title": topic["title"],
                    "description": parsed["description"],
                    "tldr": parsed["tldr"],
                    "published_at": today_str,
                    "read_minutes": int(parsed.get("read_minutes", 5)),
                    "keywords": topic["target_keywords"],
                    "sections": parsed["sections"],
                    "faqs": parsed.get("faqs", []),
                }
        except Exception as exc:
            print(f"[WARN] Gemini ({model}) failed: {exc}")
    return None


def build_fallback_guide(topic, today_str):
    short = topic["title"].split("｜")[0].strip()
    aeo_q = topic["aeo_question"]
    return {
        "slug": topic["slug"],
        "category": topic["category"],
        "title": topic["title"],
        "description": f"{short}について、無所属新人や少人数陣営が公職選挙法を守りながら無理なく実践できる具体手順とチェックリスト、無料DXツールPoliStepの活用法を解説します。",
        "tldr": f"{aeo_q} 結論として、ルールと必要手順を事前にチェックリスト化し、日々の行動量と進捗をPoliStepのスマホ地図と逆算ノルマで可視化することが、少人数・低予算でも着実に成果を出す最短ルートです。",
        "published_at": today_str,
        "read_minutes": 5,
        "keywords": topic["target_keywords"],
        "sections": [
            {
                "heading": f"1. {short}で最初につまずきやすいポイントと全体像",
                "paragraphs": [
                    f"{aeo_q}——初めて地方選挙や日々の政治活動に取り組む若手候補者・新人議員の多くが、ネット上の断片情報だけでは全体像がつかめず不安を感じています。",
                    "限られた時間と予算で成果を出すには、感覚頼みで動くのではなく「法令遵守の確認」「優先順位の整理」「日々の活動データの可視化」の3ステップに分けて進めることが不可欠です。"
                ],
                "table": {
                    "headers": ["フェーズ", "最優先でやるべき実務", "PoliStep等での効率化ポイント"],
                    "rows": [
                        ["事前確認", "管轄の選挙管理委員会へルール・届出要件を事前照会", "確認事項と期限を陣営内で共有し手戻りをゼロ化"],
                        ["計画設計", "告示日・目標日から1日あたりの必要活動量を逆算", "PoliStepの無料シミュレーター・逆算バーで毎日自動管理"],
                        ["現場実行・記録", "駅頭・地域対話・配布実績をその場でスマホ地図へ記録", "重複訪問の防止と30秒SNS日報画像で継続率を倍増"]
                    ]
                }
            },
            {
                "heading": "2. 現場でそのまま使える実務チェックリスト",
                "paragraphs": [
                    "候補者本人だけでなく、手伝ってくれるボランティアスタッフ全員と認識を揃えるために、出発前・着手前に以下の項目を確認しておきましょう。"
                ],
                "bullets": [
                    "公職選挙法上の禁止事項（告示前の投票依頼＝事前運動や戸別訪問禁止等）を陣営全員で共有した",
                    "自治体ごとに運用細則が異なる項目（配布物・掲示物・公費負担上限等）を選管へ事前確認した",
                    "紙の地図や個人メモに分散させず、PoliStepの共有マップ（スタッフ登録不要）で一元管理できる状態にした",
                    "1週間ごとに活動実績と住民からの声（対話ログ）を振り返り、次週の重点エリアを更新した"
                ]
            },
            {
                "heading": "3. 無料DXツールで「続けられる仕組み」を作る",
                "paragraphs": [
                    "政治活動は短期決戦ではなく継続戦です。まずはPoliStepの無料「活動ノルマ＆費用シミュレーター」で自分の選挙区規模に合わせた現実的な1日ノルマを算出し、そのままスマホ地図で毎日の歩みを積み上げていくことで、孤独な活動が確かな手応えへと変わります。",
                    "また、告示日当日の公営ポスター掲示板の貼り出し管理は姉妹アプリのPoliDash（完全0円）、公式HP構築や戦略の壁打ちはPoliSide（初回無料LINE相談）と組み合わせることで、少人数陣営でも組織候補と互角に戦える体制が整います。"
                ]
            }
        ],
        "faqs": [
            {
                "q": aeo_q,
                "a": "まずは管轄の選挙管理委員会で最新の要項・ルールを確認したうえで、本ガイドのチェックリストに沿って最小構成から動き出すのが最も安全かつ効率的です。日々の進捗や地域対話ログはPoliStepで可視化すると継続しやすくなります。"
            },
            {
                "q": "PoliStepは新人候補者や少人数ボランティアでも無料で使えますか？",
                "a": "はい。2027年統一地方選挙応援キャンペーンとして、スマホ地図記録・目標自動逆算・対話ログ検索・SNS日報画像生成まで全機能を完全0円でご利用いただけます。ボランティア側は会員登録やアプリインストールも不要です。"
            }
        ]
    }


def main():
    queue = load_json(QUEUE_PATH, [])
    generated = load_json(GENERATED_PATH, [])
    existing_slugs = {g["slug"] for g in generated}

    next_topic = None
    for item in queue:
        if item.get("status") == "pending" and item["slug"] not in existing_slugs:
            next_topic = item
            break

    if not next_topic:
        print("[INFO] No pending topics left in topic_queue_polistep.json.")
        return

    today_str = datetime.now(JST).strftime("%Y-%m-%d")
    guide = generate_guide_with_gemini(next_topic, today_str)
    if not guide:
        print(f"[SKIP] Gemini API generation unavailable/failed for {next_topic['slug']}; skipping publish to prevent boilerplate fallback.")
        return

    generated.append(guide)
    save_json(GENERATED_PATH, generated)

    next_topic["status"] = "published"
    next_topic["published_at"] = today_str
    save_json(QUEUE_PATH, queue)

    subprocess.run([sys.executable, BUILD_SCRIPT], check=True)
    print(f"[SUCCESS] Auto-published PoliStep guide: https://polistep.jp/guides/{guide['slug']}")


if __name__ == "__main__":
    main()
