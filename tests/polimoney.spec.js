import { test, expect } from '@playwright/test';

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

    // 5. #pricing 2プラン料金（980円）・PoliSide誘導＆比較テーブル
    const pricingSection = page.locator('#pricing');
    await expect(pricingSection).toContainText('フリープラン');
    await expect(pricingSection).toContainText('スタンダードプラン');
    await expect(pricingSection).toContainText('980');
    await expect(pricingSection).toContainText('初回90日間');
    await expect(pricingSection).toContainText('クレジットカード登録');
    await expect(pricingSection.locator('.pm-poliside-bundle-banner')).toContainText('PoliSide');
    await expect(pricingSection.locator('.pm-compare-table')).toContainText('PoliReport');
    await expect(pricingSection.locator('.pm-compare-table')).toContainText('公式ソフト取込用XML');
    await expect(pricingSection.locator('.pm-compare-table')).toContainText('団体3区分＆法定費目ルール');

    // 6. #security 安心材料セクション
    const securitySection = page.locator('#security');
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
    await expect(page.locator('text=PoliReport（政治資金収支管理）へ進みます')).toBeVisible();

    // 9. /report/app 未ログインガード表示
    await page.goto('/report/app');
    await expect(page.locator('.pm-auth-guard')).toBeVisible();
    await expect(page.locator('.pm-auth-guard a[href="/auth?mode=register&from=report"]')).toBeVisible();
    await expect(page.locator('.pm-auth-guard a[href="/auth?mode=login&from=report"]')).toBeVisible();

    // JS ランタイムエラーゼロ
    expect(errors).toEqual([]);
  });
});
