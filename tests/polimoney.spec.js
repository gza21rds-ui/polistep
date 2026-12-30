import { test, expect } from '@playwright/test';
import fs from 'node:fs/promises';
import Encoding from 'encoding-japanese';

test.describe('PoliReport (/report, /report/app) E2E 検証', () => {
  test('1枚LP・独立ヘッダー・自動再生デモ・総務省様式第7号・料金980円＆PoliSide誘導・安心材料・FAQ・旧URLリダイレクトが一連で動作する', async ({ page }) => {
    const errors = [];
    page.on('pageerror', (err) => errors.push(err.message));

    // 1. 旧URL / サブページ -> /report リダイレクト
    await page.goto('/money');
    await expect(page).toHaveURL(/\/report$/);

    await page.goto('/report/demo');
    await expect(page).toHaveURL(/\/report$/);

    await page.goto('/report/guide');
    await expect(page).toHaveURL(/\/report$/);

    // 2. /report 独立サービス専用ヘッダー確認（SuiteAppBar が二重に出ていないこと）
    await expect(page.locator('h1')).toContainText('収支報告書づくり');
    await expect(page.getByRole('banner').locator('img[alt="PoliReport"]')).toBeVisible();
    await expect(page.getByRole('navigation', { name: '連携ツール切替' })).toHaveCount(0);

    // ヒーローにパーティー系の押し出し文言がないこと・XML訴求があること
    const heroText = await page.locator('.pm-hero-v2').innerText();
    expect(heroText).not.toContain('パーティー');
    expect(heroText).toContain('総務省ソフト取込用XML');

    // ヘッダーナビのアンカーリンク確認
    const nav = page.getByRole('navigation', { name: 'PoliReport ナビゲーション' });
    await expect(nav.getByRole('link', { name: '操作デモ' })).toHaveAttribute('href', '#demo');
    await expect(nav.getByRole('link', { name: '総務省様式対応' })).toHaveAttribute('href', '#soumu');
    await expect(nav.getByRole('link', { name: '料金・比較' })).toHaveAttribute('href', '#pricing');
    await expect(nav.getByRole('link', { name: 'よくある質問' })).toHaveAttribute('href', '#faq');

    // 連携ツールドロップダウン開閉確認
    await page.getByRole('button', { name: '連携ツール' }).click();
    await expect(page.getByRole('menu')).toContainText('PoliStep');
    await expect(page.getByRole('menu')).toContainText('PoliStart');
    await page.keyboard.press('Escape');

    // 削除済みセクション＆不要文言・内部用語・他社名・旧価格が含まれていないこと
    const bodyText = await page.locator('body').innerText();
    expect(bodyText).not.toContain('3秒診断');
    expect(bodyText).not.toContain('地方自治体議員に特化');
    expect(bodyText).not.toContain('地方議員特化');
    expect(bodyText).not.toContain('APIトークン');
    expect(bodyText).not.toContain('RLS');
    expect(bodyText).not.toContain('1,980');
    expect(bodyText).not.toContain('ポリスケ');
    expect(bodyText).not.toContain('Poli-suke');
    expect(bodyText).not.toContain('freee');
    expect(bodyText).not.toContain('マネーフォワード');
    expect(bodyText).not.toContain('セムカン');

    // 3. #demo 自動再生操作デモ
    const demoSection = page.locator('#demo');
    await expect(demoSection).toBeVisible();
    await demoSection.getByRole('button', { name: /STEP 2/ }).click();
    await expect(demoSection.locator('.pm-iphone-screen')).toContainText('宣伝事業費');
    await demoSection.getByRole('button', { name: /STEP 3/ }).click();
    await expect(demoSection.locator('.pm-iphone-screen')).toContainText('領収書の宛名・但し書き不備');
    await expect(demoSection.locator('.pm-iphone-screen')).toContainText('企業献金NG・資金混在');
    await demoSection.getByRole('button', { name: /STEP 4/ }).click();
    await expect(demoSection.locator('.pm-iphone-screen')).toContainText('総務省ソフト取込用 XML');

    // 4. #soumu 総務省様式第7号 Before/After セクション
    const soumuSection = page.locator('#soumu');
    await expect(soumuSection).toContainText('総務省ソフト取込用 XML');
    await expect(soumuSection).toContainText('総務省 様式第7号');
    await expect(soumuSection).toContainText('R8/12/20');
    await expect(soumuSection).toContainText('領収書写し A4印刷台紙');
    await expect(soumuSection).toContainText('XMLデータ読込');
    await expect(soumuSection).toContainText('ネット公表時代の記載ミス・資金混在を防止');

    // 5. #pricing 2プラン料金（980円）・折りたたみ比較テーブル＆EcosystemSectionのPoliSide誘導
    const pricingSection = page.locator('#pricing');
    await expect(pricingSection).toContainText('フリープラン');
    await expect(pricingSection).toContainText('スタンダードプラン');
    await expect(pricingSection).toContainText('980');
    await expect(pricingSection).toContainText('初回90日間');
    await expect(pricingSection).toContainText('クレジットカード登録');
    await expect(pricingSection.locator('.pm-poliside-bundle-banner')).toHaveCount(0);
    await expect(page.locator('.eco-poliside-banner')).toContainText('PoliSide');

    // 折りたたみ比較表は初期状態で閉じており、クリックで開いて全項目確認できる
    const compareDetails = pricingSection.locator('.pm-compare-details');
    await expect(compareDetails).not.toHaveAttribute('open', '');
    await compareDetails.locator('summary').click();
    await expect(compareDetails.locator('.pm-compare-table')).toContainText('PoliReport');
    await expect(compareDetails.locator('.pm-compare-table')).toContainText('公式ソフト取込用XML');
    await expect(compareDetails.locator('.pm-compare-table')).toContainText('団体3区分＆法定費目ルール');

    // 6. #security コンパクト安心トラスト帯
    const securitySection = page.locator('#security');
    await expect(securitySection.locator('.pm-trust-item')).toHaveCount(3);
    await expect(securitySection).toContainText('本人アカウント限定管理');
    await expect(securitySection).toContainText('法定3年保存を見据えたデータ保全');
    await expect(securitySection).toContainText('困ったときの相談窓口');

    // 7. #faq よくある質問（全件表示）
    const faqItems = page.locator('#faq .pm-faq-item');
    await expect(faqItems).toHaveCount(6);

    // 7.5 フッタースタイル＆ロゴ読み込み確認
    const footer = page.locator('footer.pm-footer');
    await expect(footer).toBeVisible();
    await expect(footer).toHaveCSS('background-color', 'rgb(15, 23, 42)');
    await expect(footer.locator('.pm-footer-grid')).toHaveCSS('display', 'grid');
    const logoLoaded = await footer.locator('img.pm-footer-logo').evaluate(
      (img) => img.complete && img.naturalWidth > 0
    );
    expect(logoLoaded).toBe(true);

    // 8. 登録CTA遷移
    await page.locator('.pm-hero-actions a[href="/auth?mode=register&from=report"]').click();
    await expect(page).toHaveURL(/\/auth\?mode=register&from=report/);
    await expect(page.getByRole('link', { name: '← PoliReportに戻る' })).toBeVisible();

    // 9. /report/app 未ログインガード表示
    await page.goto('/report/app');
    await expect(page.locator('.pm-auth-guard')).toBeVisible();
    await expect(page.locator('.pm-auth-guard a[href="/auth?mode=register&from=report"]')).toBeVisible();
    await expect(page.locator('.pm-auth-guard a[href="/auth?mode=login&from=report"]')).toBeVisible();

    // JS ランタイムエラーゼロ
    expect(errors).toEqual([]);
  });

  test('ログイン後 /report/app 全操作（団体設定・収支登録/編集/削除・アラート・集計・XML/CSV/JSON出力・A4印刷・Stripe導線）', async ({ page }) => {
    const errors = [];
    page.on('pageerror', (err) => errors.push(err.message));

    const userId = 'mock-report-user-0001';
    let mockOrg = null;
    const mockTxs = [];
    let nextTxSeq = 1;
    let mockSub = null;
    let checkoutCalledWithAuth = '';
    let portalCalledWithAuth = '';

    const fakeSession = {
      access_token: 'mock-report-jwt',
      refresh_token: 'mock-report-refresh',
      token_type: 'bearer',
      expires_in: 36000,
      expires_at: Math.floor(Date.now() / 1000) + 36000,
      user: {
        id: userId,
        email: 'report-test@example.com',
        role: 'authenticated',
        aud: 'authenticated',
        user_metadata: { display_name: '検証ユーザー' },
        app_metadata: { provider: 'email' },
      },
    };

    // Supabase セッションを localStorage へ注入（環境変数のproject refにもplaceholderにも対応）
    await page.addInitScript((session) => {
      const val = JSON.stringify(session);
      localStorage.setItem('sb-twmtypawdoewcusmrobn-auth-token', val);
      localStorage.setItem('sb-placeholder-auth-token', val);
    }, fakeSession);

    // Auth API モック
    await page.route('**/auth/v1/user', async (route) => {
      await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(fakeSession.user) });
    });
    await page.route('**/auth/v1/token*', async (route) => {
      await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(fakeSession) });
    });

    // users テーブルモック
    await page.route('**/rest/v1/users*', async (route) => {
      const accept = route.request().headers()['accept'] || '';
      const row = { id: userId, display_name: '検証ユーザー', role: 'admin' };
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(accept.includes('vnd.pgrst.object') ? row : [row]),
      });
    });

    // money_organizations モック
    await page.route('**/rest/v1/money_organizations*', async (route) => {
      const method = route.request().method();
      const accept = route.request().headers()['accept'] || '';
      if (method === 'GET') {
        if (accept.includes('vnd.pgrst.object')) {
          await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(mockOrg) });
        } else {
          await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(mockOrg ? [mockOrg] : []) });
        }
        return;
      }
      if (method === 'POST') {
        const body = JSON.parse(route.request().postData() || '{}');
        mockOrg = { id: 'org-0001', ...body, created_at: new Date().toISOString() };
        await route.fulfill({
          status: 201,
          contentType: 'application/json',
          body: JSON.stringify(accept.includes('vnd.pgrst.object') ? mockOrg : [mockOrg]),
        });
        return;
      }
      if (method === 'PATCH') {
        const body = JSON.parse(route.request().postData() || '{}');
        mockOrg = { ...mockOrg, ...body };
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify(accept.includes('vnd.pgrst.object') ? mockOrg : [mockOrg]),
        });
        return;
      }
      await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([]) });
    });

    // money_transactions モック（インメモリCRUD）
    await page.route('**/rest/v1/money_transactions*', async (route) => {
      const req = route.request();
      const method = req.method();
      const url = new URL(req.url());
      if (method === 'GET') {
        const fyEq = url.searchParams.get('fiscal_year');
        const rows = fyEq
          ? mockTxs.filter((t) => String(t.fiscal_year) === fyEq.replace(/^eq\./, ''))
          : mockTxs;
        await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(rows) });
        return;
      }
      if (method === 'POST') {
        const body = JSON.parse(req.postData() || '{}');
        const items = Array.isArray(body) ? body : [body];
        const createdList = items.map((item) => ({
          id: `tx-${nextTxSeq++}`,
          ...item,
          created_at: new Date().toISOString(),
        }));
        mockTxs.push(...createdList);
        await route.fulfill({ status: 201, contentType: 'application/json', body: JSON.stringify(createdList) });
        return;
      }
      if (method === 'PATCH') {
        const idEq = (url.searchParams.get('id') || '').replace(/^eq\./, '');
        const body = JSON.parse(req.postData() || '{}');
        const idx = mockTxs.findIndex((t) => t.id === idEq);
        if (idx >= 0) mockTxs[idx] = { ...mockTxs[idx], ...body };
        await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(idx >= 0 ? [mockTxs[idx]] : []) });
        return;
      }
      if (method === 'DELETE') {
        const idEq = (url.searchParams.get('id') || '').replace(/^eq\./, '');
        const idx = mockTxs.findIndex((t) => t.id === idEq);
        if (idx >= 0) mockTxs.splice(idx, 1);
        await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([]) });
        return;
      }
      await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([]) });
    });

    // money_subscriptions モック
    await page.route('**/rest/v1/money_subscriptions*', async (route) => {
      const accept = route.request().headers()['accept'] || '';
      if (accept.includes('vnd.pgrst.object')) {
        await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(mockSub) });
      } else {
        await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(mockSub ? [mockSub] : []) });
      }
    });

    // get_money_ocr_quota RPC モック
    await page.route('**/rest/v1/rpc/get_money_ocr_quota', async (route) => {
      const isStd = mockSub?.plan_code === 'standard' && ['active', 'trialing'].includes(mockSub?.status);
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          authenticated: true,
          used: 0,
          limit: isStd ? 100 : 10,
          remaining: isStd ? 100 : 10,
          usage_month: '2026-12',
          plan_code: isStd ? 'standard' : 'free',
        }),
      });
    });

    // Stripe Checkout / Portal モック（外部ページ遷移はインターセプトして捕捉）
    await page.route('**/api/stripe-checkout', async (route) => {
      checkoutCalledWithAuth = route.request().headers()['authorization'] || '';
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ id: 'cs_test_123', url: 'https://checkout.stripe.com/c/pay/cs_test_123' }),
      });
    });
    await page.route('**/api/stripe-portal', async (route) => {
      portalCalledWithAuth = route.request().headers()['authorization'] || '';
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ url: 'https://billing.stripe.com/p/session/test_portal' }),
      });
    });
    await page.route('https://checkout.stripe.com/**', async (route) => {
      await route.fulfill({ status: 200, contentType: 'text/html', body: '<h1>MOCK_STRIPE_CHECKOUT</h1>' });
    });
    await page.route('https://billing.stripe.com/**', async (route) => {
      await route.fulfill({ status: 200, contentType: 'text/html', body: '<h1>MOCK_STRIPE_PORTAL</h1>' });
    });

    // 1. 初回アクセス → 団体初期設定モーダル自動表示＆保存（lazy chunk 初回読み込み猶予 20s）
    await page.goto('/report/app');
    await expect(page.getByRole('dialog')).toContainText('政治団体の初期設定', { timeout: 20000 });
    await expect(page.locator('.pm-app-header').getByRole('link', { name: 'サービス紹介' })).toHaveCount(0);
    await expect(page.locator('header.pm-header').getByRole('link', { name: 'サービス紹介' })).toHaveCount(0);
    await page.fill('#pm-org-name', 'テスト後援会');
    await page.selectOption('#pm-org-year', '2026');
    await page.fill('#pm-org-carry', '100000');
    await page.getByRole('button', { name: '設定して記帳を始める' }).click();

    await expect(page.locator('.pm-app-header h1')).toContainText('テスト後援会');
    await expect(page.locator('.pm-summary-grid')).toContainText('100,000円');
    await expect(page.locator('section[aria-label="ご利用プラン状況"]')).toContainText('フリープラン');

    // 2. 支出登録（5万円以上アラートリアルタイム確認 → 住所入力して保存）
    await page.getByRole('button', { name: '手動登録' }).click();
    await expect(page.getByRole('dialog')).toContainText('残り 10 / 10枚');
    await page.fill('#pm-tx-date', '2026-05-12');
    await page.fill('#pm-tx-amount', '68000');
    await page.selectOption('#pm-tx-category', 'business_pr');
    await page.fill('#pm-tx-purpose', '2連ポスター印刷');
    await page.fill('#pm-tx-name', '瀬戸内プリント');
    await expect(page.getByRole('dialog')).toContainText('支払先住所・領収書画像が未登録');
    await page.fill('#pm-tx-addr', '愛媛県松山市〇〇2-4-1');
    await page.getByRole('dialog').getByRole('button', { name: '登録する', exact: true }).click();

    await expect(page.locator('.pm-tx-list')).toContainText('2連ポスター印刷');
    await expect(page.locator('.pm-summary-grid')).toContainText('68,000円');
    await expect(page.locator('.pm-summary-grid')).toContainText('32,000円');

    // 3. 収入登録（party_income: 外国人確認チェック・職業欄・実務メモ・5万円超アラート / donation_group: 資金混在ガイド）
    await page.getByRole('button', { name: '手動登録' }).click();
    await page.getByRole('dialog').getByRole('button', { name: '収入' }).click();
    await page.selectOption('#pm-tx-category', 'donation_group');
    await expect(page.getByRole('dialog')).toContainText('個人資金と混在させないように');
    await page.selectOption('#pm-tx-category', 'party_income');
    await expect(page.getByRole('dialog')).toContainText('外国人・外国法人からの寄附／購入でないことを確認しました');
    await expect(page.locator('#pm-tx-occ')).toBeVisible();
    await page.fill('#pm-tx-date', '2026-06-01');
    await page.fill('#pm-tx-amount', '60000');
    await page.fill('#pm-tx-purpose', '報告会会費');
    await page.fill('#pm-tx-name', '山田 太郎');
    await page.getByRole('dialog').locator('input[type="checkbox"]').check();
    await expect(page.getByRole('dialog')).toContainText('5万円超');
    await page.getByRole('dialog').getByRole('button', { name: '登録する', exact: true }).click();

    await expect(page.locator('.pm-tx-list')).toContainText('報告会会費');
    await expect(page.locator('.pm-summary-grid')).toContainText('160,000円');

    // 4. 検索・アラートカード切替・編集
    await page.getByPlaceholder('目的・支払先・費目で検索').fill('ポスター');
    await expect(page.locator('.pm-tx-row')).toHaveCount(1);
    await page.getByPlaceholder('目的・支払先・費目で検索').fill('');
    await expect(page.locator('.pm-tx-row')).toHaveCount(2);

    await page.locator('.pm-summary-card.is-clickable').click();
    await expect(page.locator('.pm-tx-row')).toHaveCount(2); // 両方要確認（領収書画像未登録/住所未登録）

    await page.locator('.pm-tx-row').filter({ hasText: '2連ポスター印刷' }).getByRole('button', { name: /編集/ }).click();
    await page.fill('#pm-tx-amount', '70000');
    await page.getByRole('dialog').getByRole('button', { name: '変更を保存' }).click();
    await expect(page.locator('.pm-summary-grid')).toContainText('70,000円');

    // 削除確認（フィルタを「すべて」に戻して1件追加し削除）
    await page.getByRole('button', { name: /^すべて \(/ }).click();
    await page.getByRole('button', { name: '手動登録' }).click();
    await page.fill('#pm-tx-date', '2026-07-01');
    await page.fill('#pm-tx-amount', '1500');
    await page.fill('#pm-tx-purpose', '削除テスト支出');
    await page.getByRole('dialog').getByRole('button', { name: '登録する', exact: true }).click();
    await expect(page.locator('.pm-tx-list')).toContainText('削除テスト支出');

    page.once('dialog', (d) => d.accept());
    await page.locator('.pm-tx-row').filter({ hasText: '削除テスト支出' }).getByRole('button', { name: /編集/ }).click();
    await page.getByRole('dialog').getByRole('button', { name: '削除' }).click();
    await expect(page.locator('.pm-tx-list')).not.toContainText('削除テスト支出');

    // 5. 費目別集計タブ
    await page.getByRole('tab', { name: '費目別集計' }).click();
    await expect(page.locator('.pm-summary-table').first()).toContainText('宣伝事業費');
    await expect(page.locator('.pm-summary-table').first()).toContainText('70,000円');

    // 6. 領収書A4印刷ビュータブ
    await page.getByRole('tab', { name: '領収書A4印刷' }).click();
    await expect(page.locator('main')).toContainText('印刷');

    // 7. 提出チェック＆総務省出力タブ（3ステップ表示・XML / 折りたたみCSV・JSONバックアップ）
    await page.getByRole('tab', { name: /提出チェック＆総務省出力/ }).click();
    await expect(page.locator('.pm-submit-flow')).toContainText('STEP 1');
    await expect(page.locator('.pm-submit-flow')).toContainText('STEP 2');
    await expect(page.locator('.pm-submit-flow')).toContainText('STEP 3');

    const xmlDlPromise = page.waitForEvent('download');
    await page.getByRole('button', { name: 'XML出力' }).click();
    const xmlDl = await xmlDlPromise;
    expect(xmlDl.suggestedFilename()).toMatch(/^soumu_kaikei_.*\.xml$/);
    const xmlBytes = await fs.readFile(await xmlDl.path());
    const xmlText = Encoding.codeToString(Encoding.convert(Array.from(xmlBytes), { to: 'UNICODE', from: 'SJIS' }));
    expect(xmlText).toContain('<VERSION>20270101</VERSION>');
    expect(xmlText).toContain('<DANTAI_KBN>05</DANTAI_KBN>');
    expect(xmlText).toContain('<KATU_KUKI>2</KATU_KUKI>');
    expect(xmlText).toContain('2連ポスター印刷');
    expect(xmlText).toContain('70000');

    // その他の出力（折りたたみ）を開いてCSV/JSONダウンロード検証
    const otherExports = page.locator('.pm-other-exports');
    await expect(otherExports).not.toHaveAttribute('open', '');
    await otherExports.locator('summary').click();

    const expCsvPromise = page.waitForEvent('download');
    await page.getByRole('button', { name: '支出CSV' }).click();
    expect((await expCsvPromise).suggestedFilename()).toMatch(/^soumu_expense_.*\.csv$/);

    const incCsvPromise = page.waitForEvent('download');
    await page.getByRole('button', { name: '収入CSV' }).click();
    expect((await incCsvPromise).suggestedFilename()).toMatch(/^soumu_income_.*\.csv$/);

    const allCsvPromise = page.waitForEvent('download');
    await page.getByRole('button', { name: '全件CSV' }).click();
    expect((await allCsvPromise).suggestedFilename()).toMatch(/^polireport_.*\.csv$/);

    const jsonPromise = page.waitForEvent('download');
    await page.getByRole('button', { name: 'バックアップ保存' }).click();
    const jsonDl = await jsonPromise;
    expect(jsonDl.suggestedFilename()).toMatch(/^polireport_backup_.*\.json$/);
    const jsonContent = JSON.parse(await fs.readFile(await jsonDl.path(), 'utf-8'));
    expect(jsonContent.transactions_count).toBe(2);

    // 7.5 銀行CSV一括取込（対応形式ガイド・見本CSV・.xlsxガード・Shift_JIS + CRLF取込）
    await page.getByRole('button', { name: '銀行CSV取込' }).click();
    const csvDialog = page.getByRole('dialog', { name: /銀行CSV一括取込/ });
    await expect(csvDialog).toContainText('外部AIへは送信されません');
    await expect(csvDialog).toContainText('取り込める形式');
    await expect(csvDialog).toContainText('.csv');
    await expect(csvDialog).toContainText('Excel（.xlsx / .xls）やPDFは不可');

    // 見本CSVテンプレートダウンロード検証
    const tplPromise = page.waitForEvent('download');
    await csvDialog.getByRole('button', { name: '見本CSVをダウンロード' }).click();
    const tplDl = await tplPromise;
    expect(tplDl.suggestedFilename()).toBe('polireport_bank_template.csv');

    // 非対応形式（.xlsx）ガード検証
    await csvDialog.locator('input[type="file"]').setInputFiles({
      name: 'bank.xlsx',
      mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      buffer: Buffer.from('dummy'),
    });
    await expect(csvDialog).toContainText('Excel（.xlsx / .xls）・PDF・画像などはそのまま読み込めません');

    const bankCsvUnicode = [
      '取引日,お預かり金額,お引き出し金額,摘要',
      '2026/08/10,30000,,ﾌﾘｺﾐ ﾔﾏﾀﾞ ﾊﾅｺ',
      '2026/08/12,20000,,ﾌﾘｺﾐ ｶ)ﾃｽﾄｼｮｳｼﾞ',
      '2026/08/15,,8500,口座振替 ﾃﾞﾝｷﾘｮｳｷﾝ',
      '2026/05/12,,70000,2連ポスター印刷',
    ].join('\r\n');
    const sjisArray = Encoding.convert(Encoding.stringToCode(bankCsvUnicode), { to: 'SJIS', from: 'UNICODE' });
    await csvDialog.locator('input[type="file"]').setInputFiles({
      name: 'bank_win_sjis.csv',
      mimeType: 'text/csv',
      buffer: Buffer.from(sjisArray),
    });

    // 初期表示：「入金（収入）のみ」タブで2件（個人寄附 + 法人警告）
    await expect(csvDialog).toContainText('入金（収入）のみ (2)');
    await expect(csvDialog).toContainText('法人名義と思われる入金が');
    await expect(csvDialog).toContainText('企業寄附NG確認');
    const corpRow = csvDialog.locator('tbody tr').filter({ hasText: '企業寄附NG確認' });
    await expect(corpRow.locator('select')).toHaveValue('donation_corp_alert');

    // 「すべて（入金＋出金）」へ切替：電気代→光熱水費、重複→自動OFF
    await csvDialog.getByRole('tab', { name: /すべて（入金＋出金）/ }).click();
    const elecRow = csvDialog.locator('tbody tr').filter({ hasText: '8,500円' });
    await expect(elecRow.locator('select')).toHaveValue('utilities');
    const dupRow = csvDialog.locator('tbody tr').filter({ hasText: '登録済み（重複）' });
    await expect(dupRow.locator('input[type="checkbox"]')).not.toBeChecked();

    // 法人行のチェックを外して個人寄附＋電気代の2件を一括登録
    await corpRow.locator('input[type="checkbox"]').uncheck();
    await csvDialog.getByRole('button', { name: '選択した 2件 を一括登録する' }).click();
    await expect(page.locator('.pm-toast')).toContainText('銀行CSVから2件の収支明細を一括登録しました');

    await page.getByRole('tab', { name: '明細一覧' }).click();
    await expect(page.locator('.pm-tx-list')).toContainText('ヤマダ ハナコ');
    await expect(page.locator('.pm-tx-list')).toContainText('デンキリョウキン');

    // 8. フリープラン → Stripe Checkout ボタン呼び出し検証
    await page.getByRole('button', { name: '初回3ヶ月無料でスタンダード開始（クレカ登録）' }).click();
    await expect(page.locator('h1')).toContainText('MOCK_STRIPE_CHECKOUT');
    expect(checkoutCalledWithAuth).toBe('Bearer mock-report-jwt');

    // 9. ?checkout=success 戻りトースト ＆ URLクエリ除去検証
    await page.goto('/report/app?checkout=success');
    await expect(page.locator('.pm-toast')).toContainText('お手続きを受け付けました', { timeout: 15000 });
    await expect(page).toHaveURL(/\/report\/app$/);

    // 10. トライアル中状態表示 ＆ Stripe カスタマーポータル起動検証
    mockSub = {
      plan_code: 'standard',
      status: 'trialing',
      current_period_end: '2027-03-29T00:00:00.000Z',
      cancel_at_period_end: false,
    };
    await page.goto('/report/app');
    await expect(page.locator('section[aria-label="ご利用プラン状況"]')).toContainText('3ヶ月無料トライアル中', { timeout: 15000 });
    await expect(page.locator('section[aria-label="ご利用プラン状況"]')).toContainText('AI月100枚');
    await page.getByRole('button', { name: '手動登録' }).click();
    await expect(page.getByRole('dialog')).toContainText('スタンダード枠：残り 100 / 100枚');
    await page.getByRole('dialog').getByRole('button', { name: '閉じる' }).click();

    await page.getByRole('button', { name: '契約管理・解約' }).click();
    await expect(page.locator('h1')).toContainText('MOCK_STRIPE_PORTAL');
    expect(portalCalledWithAuth).toBe('Bearer mock-report-jwt');

    // JS ランタイムエラーゼロ
    expect(errors).toEqual([]);
  });
});
