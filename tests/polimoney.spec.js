import { test, expect } from '@playwright/test';

test.describe('PoliReport (/report, /report/demo, /report/guide, /report/app) E2E 検証', () => {
  test('公開LP・独立ヘッダー・クイック診断・操作デモ・詳細ページ・旧URLリダイレクトまで一連で動作する', async ({ page }) => {
    const errors = [];
    page.on('pageerror', (err) => errors.push(err.message));

    // 1. /money -> /report リダイレクト
    await page.goto('/money');
    await expect(page).toHaveURL(/\/report$/);

    // 2. /report 公開LP ＆ 独立サービス専用ヘッダー確認（SuiteAppBar が二重に出ていないこと）
    await expect(page.locator('h1')).toContainText('政治資金の記帳・仕分け');
    await expect(page.getByRole('banner').locator('img[alt="PoliReport"]')).toBeVisible();
    await expect(page.getByRole('navigation', { name: '連携ツール切替' })).toHaveCount(0);

    // 連携ツールドロップダウン開閉確認
    await page.getByRole('button', { name: '連携ツール' }).click();
    await expect(page.getByRole('menu')).toContainText('PoliStep');
    await expect(page.getByRole('menu')).toContainText('PoliStart');
    await page.keyboard.press('Escape');

    // 初期診断結果
    const diagResult = page.locator('.pm-diag-result');
    await expect(diagResult).toContainText('宣伝事業費');
    await expect(diagResult).toContainText('明細記載＆領収書写しの添付が必要です');

    // プリセット切替
    await page.getByRole('button', { name: '支援者とカフェ打ち合わせ 1,800円' }).click();
    await expect(diagResult).toContainText('組織活動費');
    await expect(diagResult).toContainText('領収書写しの添付は不要です');

    // 団体区分切替
    await page.getByRole('button', { name: '後援会案内用の切手 11,000円' }).click();
    await expect(diagResult).toContainText('事務所費');
    await page.getByRole('radio', { name: /国会議員関係/ }).click();
    await expect(diagResult).toContainText('明細記載＆領収書写しの添付が必要です');
    await page.getByRole('radio', { name: /その他政治団体/ }).click();
    await expect(diagResult).toContainText('総額記載のみ');

    // 自由入力診断
    await page.fill('#pm-diag-text', '自治体財政の勉強会参加費');
    await page.fill('#pm-diag-amount', '5000');
    await page.getByRole('button', { name: '診断する' }).click();
    await expect(diagResult).toContainText('調査研究費');

    // 登録CTA遷移
    await page.locator('.pm-diag-cta-bar a').click();
    await expect(page).toHaveURL(/\/auth\?mode=register&from=report/);
    await expect(page.locator('text=PoliReport（政治資金収支管理）へ進みます')).toBeVisible();

    // 3. /report/demo 自動再生ビジュアルデモ
    await page.goto('/report/demo');
    await expect(page.locator('h1')).toContainText('自動で流れます');
    await expect(page.locator('body')).not.toContainText('APIトークン');
    await expect(page.locator('body')).not.toContainText('RLS');
    await page.getByRole('button', { name: /活動車ガソリン代 ¥6,200/ }).click();
    await page.getByRole('button', { name: /STEP 2/ }).click();
    await expect(page.locator('.pm-iphone-screen')).toContainText('備品・消耗品費');
    await page.getByRole('button', { name: /STEP 3/ }).click();
    await expect(page.locator('.pm-iphone-screen')).toContainText('チェック完了・問題なし');
    await page.getByRole('button', { name: /STEP 4/ }).click();
    await expect(page.locator('.pm-iphone-screen')).toContainText('総務省 様式第7号 CSV');

    // 4. /report/guide 機能・法改正・料金詳細ページ
    await page.goto('/report/guide');
    await expect(page.locator('h1')).toContainText('PoliReport 機能・2027年法改正');
    await expect(page.locator('#categories')).toContainText('機関紙誌の発行事業費');
    await expect(page.locator('#pricing-detail')).toContainText('1,980');

    // 5. /report/app 未ログインガード表示
    await page.goto('/report/app');
    await expect(page.locator('.pm-auth-guard')).toBeVisible();
    await expect(page.locator('.pm-auth-guard a[href="/auth?mode=register&from=report"]')).toBeVisible();
    await expect(page.locator('.pm-auth-guard a[href="/auth?mode=login&from=report"]')).toBeVisible();

    // JS ランタイムエラーゼロ
    expect(errors).toEqual([]);
  });
});
