import { test, expect } from '@playwright/test';

test.describe('PoliReport (/report, /report/app) E2E 検証', () => {
  test('1枚LP・独立ヘッダー・自動再生デモ・総務省様式第7号・料金比較・FAQ・旧URLリダイレクトが一連で動作する', async ({ page }) => {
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
    await expect(page.locator('h1')).toContainText('政治資金の記帳・仕分け');
    await expect(page.getByRole('banner').locator('img[alt="PoliReport"]')).toBeVisible();
    await expect(page.getByRole('navigation', { name: '連携ツール切替' })).toHaveCount(0);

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

    // 削除済みセクション＆不要文言・内部用語・他社名が含まれていないこと
    const bodyText = await page.locator('body').innerText();
    expect(bodyText).not.toContain('3秒診断');
    expect(bodyText).not.toContain('地方自治体議員に特化');
    expect(bodyText).not.toContain('地方議員特化');
    expect(bodyText).not.toContain('APIトークン');
    expect(bodyText).not.toContain('RLS');
    expect(bodyText).not.toContain('ポリスケ');
    expect(bodyText).not.toContain('Poli-suke');
    expect(bodyText).not.toContain('freee');
    expect(bodyText).not.toContain('マネーフォワード');
    expect(bodyText).not.toContain('セムカン');

    // 3. #demo 自動再生操作デモ
    const demoSection = page.locator('#demo');
    await expect(demoSection).toBeVisible();
    await demoSection.getByRole('button', { name: /活動車ガソリン代 ¥6,200/ }).click();
    await demoSection.getByRole('button', { name: /STEP 2/ }).click();
    await expect(demoSection.locator('.pm-iphone-screen')).toContainText('備品・消耗品費');
    await demoSection.getByRole('button', { name: /STEP 3/ }).click();
    await expect(demoSection.locator('.pm-iphone-screen')).toContainText('チェック完了・問題なし');
    await demoSection.getByRole('button', { name: /STEP 4/ }).click();
    await expect(demoSection.locator('.pm-iphone-screen')).toContainText('総務省 様式第7号 CSV');

    // 4. #soumu 総務省様式第7号 Before/After セクション
    const soumuSection = page.locator('#soumu');
    await expect(soumuSection).toContainText('総務省 様式第7号');
    await expect(soumuSection).toContainText('R8/12/20');
    await expect(soumuSection).toContainText('領収書写し A4印刷台紙');

    // 5. #pricing 2プラン料金＆比較テーブル
    const pricingSection = page.locator('#pricing');
    await expect(pricingSection).toContainText('フリープラン');
    await expect(pricingSection).toContainText('スタンダードプラン');
    await expect(pricingSection).toContainText('1,980');
    await expect(pricingSection.locator('.pm-compare-table')).toContainText('PoliReport');
    await expect(pricingSection.locator('.pm-compare-table')).toContainText('団体3区分＆法定費目ルール');

    // 6. #faq よくある質問（全件表示）
    const faqItems = page.locator('#faq .pm-faq-item');
    await expect(faqItems).toHaveCount(6);

    // 7. 登録CTA遷移
    await page.locator('.pm-hero-actions a[href="/auth?mode=register&from=report"]').click();
    await expect(page).toHaveURL(/\/auth\?mode=register&from=report/);
    await expect(page.locator('text=PoliReport（政治資金収支管理）へ進みます')).toBeVisible();

    // 8. /report/app 未ログインガード表示
    await page.goto('/report/app');
    await expect(page.locator('.pm-auth-guard')).toBeVisible();
    await expect(page.locator('.pm-auth-guard a[href="/auth?mode=register&from=report"]')).toBeVisible();
    await expect(page.locator('.pm-auth-guard a[href="/auth?mode=login&from=report"]')).toBeVisible();

    // JS ランタイムエラーゼロ
    expect(errors).toEqual([]);
  });
});
