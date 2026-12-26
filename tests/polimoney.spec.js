import { test, expect } from '@playwright/test';

test.describe('PoliMoney (/money, /money/demo, /money/guide, /money/app) E2E 検証', () => {
  test('公開LP・クイック診断・操作デモ・詳細ページ・未ログインガードまで一連で動作する', async ({ page }) => {
    const errors = [];
    page.on('pageerror', (err) => errors.push(err.message));

    // 1. /money 公開LP表示
    await page.goto('/money');
    await expect(page.locator('h1')).toContainText('政治資金の記帳・仕分け');
    await expect(page.getByRole('navigation', { name: 'PoliStepスイート アプリ切替' })).toBeVisible();
    await expect(page.getByRole('navigation', { name: 'PoliMoney ページ切替' })).toBeVisible();

    // 初期診断結果（資金管理団体・2連ポスター 68,000円 -> 宣伝事業費 & 添付必須）
    const diagResult = page.locator('.pm-diag-result');
    await expect(diagResult).toContainText('宣伝事業費');
    await expect(diagResult).toContainText('明細記載＆領収書写しの添付が必要です');

    // 2. プリセット切替（カフェ 1,800円 -> 組織活動費・資金管理団体は添付不要）
    await page.getByRole('button', { name: '支援者とカフェ打ち合わせ 1,800円' }).click();
    await expect(diagResult).toContainText('組織活動費');
    await expect(diagResult).toContainText('領収書写しの添付は不要です');

    // 3. プリセット切替（切手 11,000円）→ 団体区分を「国会議員関係」にすると添付必須へ変わる
    await page.getByRole('button', { name: '後援会案内用の切手 11,000円' }).click();
    await expect(diagResult).toContainText('事務所費');
    await expect(diagResult).toContainText('領収書写しの添付は不要です');
    await page.getByRole('radio', { name: /国会議員関係/ }).click();
    await expect(diagResult).toContainText('明細記載＆領収書写しの添付が必要です');

    // 4. 「その他の政治団体」に切り替えると原則総額記載になる
    await page.getByRole('radio', { name: /その他政治団体/ }).click();
    await expect(diagResult).toContainText('総額記載のみ');

    // 5. 自由入力診断
    await page.fill('#pm-diag-text', '自治体財政の勉強会参加費');
    await page.fill('#pm-diag-amount', '5000');
    await page.getByRole('button', { name: '診断する' }).click();
    await expect(diagResult).toContainText('調査研究費');

    // 6. 診断結果の無料登録CTAから /auth?mode=register&from=money へ遷移
    await page.locator('.pm-diag-cta-bar a').click();
    await expect(page).toHaveURL(/\/auth\?mode=register&from=money/);
    await expect(page.locator('text=PoliMoney（政治資金収支管理）へ進みます')).toBeVisible();

    // 7. /money/demo 操作デモ体験（サンプルレシートAI仕分け＆団体区分切替）
    await page.goto('/money/demo');
    await expect(page.locator('h1')).toContainText('PoliMoney の操作感を');
    await page.getByRole('button', { name: /2連ポスター印刷 ¥68,000/ }).click();
    await expect(page.locator('.pm-demo-extract-card')).toContainText('宣伝事業費');
    await page.getByRole('button', { name: /この仕分けを下の帳簿に追加する/ }).click();
    await expect(page.locator('.pm-tx-list')).toContainText('政治活動用2連ポスター印刷代');
    await page.getByRole('radio', { name: /その他政治団体/ }).click();
    await expect(page.locator('.pm-summary-grid')).toContainText('1件');

    // 8. /money/guide 機能・法改正・料金詳細ページ
    await page.goto('/money/guide');
    await expect(page.locator('h1')).toContainText('2027年法改正');
    await expect(page.locator('#categories')).toContainText('機関紙誌の発行事業費');
    await expect(page.locator('#pricing-detail')).toContainText('1,980');

    // 9. /money/app 未ログインガード表示
    await page.goto('/money/app');
    await expect(page.locator('.pm-auth-guard')).toBeVisible();
    await expect(page.locator('.pm-auth-guard a[href="/auth?mode=register&from=money"]')).toBeVisible();
    await expect(page.locator('.pm-auth-guard a[href="/auth?mode=login&from=money"]')).toBeVisible();

    // JS ランタイムエラーゼロ
    expect(errors).toEqual([]);
  });
});
