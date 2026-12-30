import { test, expect } from '@playwright/test';

test.describe('PoliStart (/start) 1本道やることリスト＆安心サポート E2E 検証', () => {
  test('基礎解説・任意スキップ＆復元・ステップサポート誘導・インラインツール・登録引き継ぎまで一連で動作する', async ({ page }) => {
    const errors = [];
    page.on('pageerror', (err) => errors.push(err.message));

    await page.goto('/start');

    // ヒーロー（LP v2）確認
    await expect(page.locator('.ps-hero-v2')).toBeVisible();
    await expect(page.locator('.ps-float-card')).toHaveCount(2);
    await expect(page.locator('h1')).toContainText('はじめての立候補を');

    // 独立サービスヘッダー：PoliStartロゴ＋自サービスナビ、上部の切替バーは無し
    await expect(page.getByRole('navigation', { name: 'PoliStepスイート アプリ切替' })).toHaveCount(0);
    const header = page.locator('header.ps-header');
    await expect(header.locator('img[alt="PoliStart"]')).toBeVisible();
    await expect(page.getByRole('navigation', { name: 'PoliStart ナビゲーション' })).toBeVisible();
    await header.getByRole('button', { name: '連携ツール' }).click();
    const suiteMenu = header.locator('.ps-suite-dropdown');
    await expect(suiteMenu).toBeVisible();
    await expect(suiteMenu).toContainText('PoliReport');
    await expect(suiteMenu).toContainText('PoliSide');
    await page.keyboard.press('Escape');
    await expect(suiteMenu).toHaveCount(0);

    // iPhone ライブデモ（StartFeatureShowcase）3タブ切替確認
    const showcase = page.locator('.ps-showcase-grid');
    await expect(showcase).toBeVisible();
    await expect(showcase.locator('.ps-iphone-screen')).toContainText('2タップで自動試算');
    await showcase.getByRole('tab', { name: /STEP 2/ }).click();
    await expect(showcase.locator('.ps-iphone-screen')).toContainText('法務局で供託金を納付');
    await showcase.getByRole('tab', { name: /STEP 3/ }).click();
    await expect(showcase.locator('.ps-iphone-screen')).toContainText('法定日を1タップ登録');

    // スイート連携3カード・独自フッター確認（スリム化で重複セクションは削除済み）
    await expect(page.locator('.ps-pain-strip')).toHaveCount(0);
    await expect(page.locator('.ps-pricing-card')).toHaveCount(0);
    await expect(page.locator('.ps-final-cta')).toHaveCount(0);
    await expect(page.locator('.ps-eco-grid .ps-eco-card')).toHaveCount(3);
    const footer = page.locator('footer.ps-footer');
    await expect(footer).toBeVisible();
    await expect(footer.locator('img[alt="PoliStart"]')).toBeVisible();
    await expect(footer).not.toContainText('PoliStepについて');

    // タブなし1本道＆常時保存バー確認
    await expect(page.locator('.ps-nav-card-grid')).toHaveCount(0);
    await expect(page.locator('.ps-stepper-bar')).toBeVisible();
    await expect(page.locator('.ps-save-bar')).toBeVisible();

    // 「Googleカレンダーに登録」モーダル＆1タップURL確認
    await page.getByRole('button', { name: 'Googleカレンダーに登録' }).click();
    const calModal = page.getByRole('dialog');
    await expect(calModal).toBeVisible();
    await expect(calModal).toContainText('告示日');
    await expect(calModal).toContainText('投票日');
    await expect(calModal).toContainText('収支報告書');
    const gcalLinks = calModal.locator('a[href^="https://calendar.google.com/calendar/render"]');
    await expect(gcalLinks).toHaveCount(3);
    await expect(calModal.locator('details.ps-cal-ics-details')).toBeVisible();
    await calModal.getByRole('button', { name: '閉じる' }).click();
    await expect(calModal).toHaveCount(0);

    // 「そもそも供託金・公費負担とは？（30秒でわかる）」を開閉確認
    await page.locator('.ps-basics-btn').click();
    await expect(page.locator('.ps-basics-drawer')).toBeVisible();
    await expect(page.locator('.ps-basics-drawer')).toContainText('選挙カー・選挙ポスター・法定ビラ');
    await expect(page.locator('.ps-basics-drawer a[href="/guides/public-subsidy-election-car-poster-flyer-limits"]')).toBeVisible();
    await page.locator('.ps-basics-btn').click();
    await expect(page.locator('.ps-basics-drawer')).toHaveCount(0);

    // Q1：町村議会議員を選択 → サマリーバーの供託金が15万円に更新
    await page.locator('.ps-choice-card', { hasText: '町村議会議員' }).click();
    await expect(page.locator('.ps-summary-strip')).toContainText('15万円');

    // STEP 1 のサポートカード（無料DX案内のみ・PoliSide重複なし）＆大型PoliSide誘導バナー1箇所統一を確認
    await expect(page.locator('.ps-step-support-card')).toContainText('PoliStep（完全0円）でサポート');
    await expect(page.locator('.ps-step-support-card')).not.toContainText('PoliSide');
    await expect(page.locator('.ps-support-strip')).toHaveCount(0);
    await expect(page.locator('.ps-poliside-banner')).toHaveCount(1);
    await expect(page.locator('.ps-poliside-banner a[href^="https://poliside.net/"]')).toBeVisible();
    await expect(page.locator('.ps-poliside-banner a[href^="https://lin.ee/"]')).toBeVisible();

    // STEP 1 の任意タスク「就業規則」を「やらない」→ 5件から4件へ減り、復元エリアへ移動 → 元に戻すで5件に復帰
    await expect(page.locator('.ps-task-card')).toHaveCount(5);
    await page.locator('.ps-task-card', { hasText: '就業規則' }).locator('.ps-skip-btn').click();
    await expect(page.locator('.ps-task-card')).toHaveCount(4);
    await expect(page.locator('.ps-skipped-box summary')).toContainText('1件');
    await page.locator('.ps-skipped-box summary').click();
    await page.locator('.ps-skipped-box .ps-restore-btn').click();
    await expect(page.locator('.ps-task-card')).toHaveCount(5);

    // STEP 2：質問メモ＆公費負担シミュレーターをインライン展開
    await page.locator('.ps-step-pill', { hasText: 'STEP 2' }).click();
    await page.locator('.ps-task-card', { hasText: '選管の説明会' }).locator('.ps-task-summary-btn').click();
    await expect(page.locator('text=選管に電話・訪問するときにそのまま使える質問メモ')).toBeVisible();

    await page.locator('.ps-task-card', { hasText: '出納責任者を決める（事務所は任意・自宅可）' }).locator('.ps-task-summary-btn').click();
    await expect(page.locator('.ps-task-detail')).toContainText('自宅を事務所として指定');

    await page.locator('.ps-task-card', { hasText: '公費負担対応確認' }).locator('.ps-task-summary-btn').click();
    await expect(page.locator('text=公費負担（選挙公営）上限シミュレーター')).toBeVisible();
    await expect(page.locator('text=仕組みを読む →')).toBeVisible();
    await page.locator('.ps-contract-btn', { hasText: '個別契約方式' }).click();
    await expect(page.locator('text=自動車借入れ（レンタカー等）')).toBeVisible();

    // STEP 3：供託金返還ライン試算＆必須4点セット個別チェック＆PoliDashサポートカード確認
    await page.locator('.ps-step-pill', { hasText: 'STEP 3' }).click();
    await expect(page.locator('.ps-step-support-card')).toContainText('PoliDash（完全0円）でサポート');

    await page.locator('.ps-task-card', { hasText: '法務局で供託金を納付' }).locator('.ps-task-summary-btn').click();
    await expect(page.locator('text=供託金が戻ってくるライン（没収点）試算')).toBeVisible();
    await expect(page.locator('text=返還まで読む →')).toBeVisible();

    await page.locator('.ps-task-card', { hasText: '必須4点セット' }).locator('.ps-task-summary-btn').click();
    await expect(page.locator('text=立候補届出「必須4点セット」チェック')).toBeVisible();
    await page.locator('.ps-inline-doc-list .ps-check-btn').first().click();
    await expect(page.locator('.ps-save-bar')).toContainText('1 /');

    // STEP 4：法定日に個別Googleカレンダー追加ボタンが出ることを確認
    await page.locator('.ps-step-pill', { hasText: 'STEP 4' }).click();
    await page.locator('.ps-task-card', { hasText: '出納責任者選任届（必須）' }).locator('.ps-task-summary-btn').click();
    await expect(page.locator('a[href^="https://calendar.google.com/calendar/render"]', { hasText: 'この予定をGoogleカレンダーに追加' })).toBeVisible();

    // 下部スティッキー保存バーから無料登録へ遷移 → PoliStart引き継ぎバナー確認
    await page.locator('.ps-save-bar__cta').click();
    await expect(page).toHaveURL(/\/auth\?mode=register&from=start/);
    await expect(page.locator('text=PoliStart の入力内容（')).toBeVisible();
    await expect(page.locator('text=町村議選')).toBeVisible();

    // 事前運動違反チェックリスト配下ページが404にならずHTTP 200で表示されることを確認
    const guideRes = await page.goto('/guides/pre-election-activity-legal-checklist');
    expect(guideRes?.status()).toBe(200);
    await expect(page.locator('body')).toContainText('政治活動の事前運動違反ライン完全チェックリスト');

    expect(errors).toEqual([]);
  });

  test('ログイン済みユーザーでクラウド同期・ユーザー表示・保存バー非表示・タスク保存が動作する', async ({ page }) => {
    const errors = [];
    const savedPayloads = [];
    page.on('pageerror', (err) => errors.push(err.message));

    const mockUserId = '11111111-2222-3333-4444-555555555555';
    const mockSession = {
      access_token: 'mock-access-token',
      token_type: 'bearer',
      expires_in: 3600,
      expires_at: Math.floor(Date.now() / 1000) + 3600,
      refresh_token: 'mock-refresh-token',
      user: {
        id: mockUserId,
        aud: 'authenticated',
        role: 'authenticated',
        email: 'candidate@example.com',
        app_metadata: { provider: 'email' },
        user_metadata: { display_name: 'テスト候補' },
        created_at: new Date().toISOString(),
      },
    };

    await page.addInitScript((session) => {
      window.localStorage.setItem('sb-twmtypawdoewcusmrobn-auth-token', JSON.stringify(session));
    }, mockSession);

    await page.route('**/auth/v1/user*', async (route) => {
      await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(mockSession.user) });
    });

    await page.route('**/rest/v1/users*', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          id: mockUserId,
          display_name: 'テスト候補',
          election_date: '2027-04-18',
          team_id: mockUserId,
          role: 'admin',
        }),
      });
    });

    await page.route('**/rest/v1/start_profiles*', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          user_id: mockUserId,
          election_type: 'city_assembly',
          municipality_name: '松山市',
          notice_date: '2027-04-18',
          voting_date: '2027-04-25',
          poster_boards_count: 120,
          car_contract_type: 'hire',
          estimated_valid_votes: 40000,
          seat_count: 24,
        }),
      });
    });

    await page.route('**/rest/v1/start_task_states*', async (route) => {
      if (route.request().method() === 'POST' || route.request().method() === 'PATCH') {
        const body = route.request().postDataJSON();
        savedPayloads.push(body);
        await route.fulfill({
          status: 201,
          contentType: 'application/json',
          body: JSON.stringify(Array.isArray(body) ? body[0] : body),
        });
      } else {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify([]),
        });
      }
    });

    await page.goto('/start');

    const header = page.locator('header.ps-header');
    await expect(header).toContainText('テスト候補');
    await expect(header.getByRole('link', { name: 'マイページを開く' })).toHaveAttribute('href', '/start/app');
    await expect(header.getByRole('link', { name: 'ログイン' })).toHaveCount(0);
    await expect(page.locator('.ps-hero-v2')).toContainText('クラウド同期中');
    await expect(page.locator('.ps-save-bar')).toHaveCount(0);

    // タスク完了チェック → Supabase start_task_states へのクラウド保存リクエストが飛ぶこと
    await page.locator('.ps-task-card', { hasText: '政治団体の設立届' }).locator('.ps-check-btn').first().click();
    await expect.poll(() => savedPayloads.length).toBeGreaterThan(0);
    expect(JSON.stringify(savedPayloads[0])).toContain('political_group_setup');
    expect(JSON.stringify(savedPayloads[0])).toContain('done');

    // 専用マイページ (/start/app) へ遷移 → 一覧・保存ステータス・自治体名・4KPI・タブ切替を検証
    await header.getByRole('link', { name: 'マイページを開く' }).click();
    await expect(page).toHaveURL(/\/start\/app/);
    await expect(page.locator('.ps-app-title')).toContainText('テスト候補さんの出馬準備');
    await expect(page.locator('.ps-app-save-pill')).toContainText('クラウド保存済み');
    await expect(page.locator('.ps-app-profile-bar')).toContainText('松山市');
    await expect(page.locator('.ps-app-kpi-card')).toHaveCount(4);
    await expect(page.locator('.ps-app-group')).toHaveCount(5);

    // フィルタ切替（法的必須のみ表示）
    await page.locator('.ps-app-filter-pill', { hasText: '法的必須' }).click();
    await expect(page.locator('.ps-app-filter-pill.is-active')).toContainText('法的必須');
    await page.locator('.ps-app-filter-pill', { hasText: 'すべて' }).click();

    // タブ切替（必須書類一覧 / お金・公費試算）
    await page.getByRole('tab', { name: /必須書類一覧/ }).click();
    await expect(page.locator('body')).toContainText('立候補届出「必須4点セット」');
    await page.getByRole('tab', { name: /お金・公費試算/ }).click();
    await expect(page.locator('body')).toContainText('公費負担（選挙公営）上限シミュレーター');
    await expect(page.locator('body')).toContainText('供託金が戻ってくるライン（没収点）試算');

    expect(errors).toEqual([]);
  });

  test('未ログインで /start/app を開くとログイン案内画面が表示される', async ({ page }) => {
    await page.goto('/start/app');
    await expect(page.locator('.ps-app-auth-card')).toBeVisible();
    await expect(page.locator('.ps-app-auth-card')).toContainText('PoliStart マイページ');
    await expect(page.locator('.ps-app-auth-card a[href="/auth?mode=login&from=start"]')).toBeVisible();
  });
});
