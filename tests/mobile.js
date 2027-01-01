;async (page) => {
  const click = (name) =>
    page.getByRole('button', { name, exact: true }).click({ timeout: 3000 })
  const check = async (text) =>
    page.getByText(text, { exact: true }).first().waitFor({ timeout: 3000 })
  await click('Neues Spiel')
  await page.getByPlaceholder('Spieler 1').fill('Anna')
  await page.getByPlaceholder('Spieler 2').fill('Ben')
  await click('Spiel starten')
  for (let i = 0; i < 10; i++) {
    await check('Runde ' + (i + 1))
    for (const name of ['Anna', 'Ben']) {
      await page
        .locator('.row')
        .filter({ hasText: new RegExp(name) })
        .click()
      if (i === 0 && name === 'Anna')
        await page.screenshot({ path: 'output/playwright/entry.png' })
      if (name === (i % 2 ? 'Anna' : 'Ben')) await click('Alle Karten abgelegt')
      else {
        await click('Phase ausgelegt')
        await click('1–9 mehr')
      }
      await click('Übernehmen')
    }
    if (!i) await page.screenshot({ path: 'output/playwright/board.png' })
    await click('Runde abschließen')
    if (!i) {
      await page.evaluate(() => navigator.serviceWorker.ready.then(() => true))
      await page.context().setOffline(true)
      try {
        await page.reload()
        await click('Spiel fortsetzen')
        await check('Runde 2')
      } finally {
        await page.context().setOffline(false)
      }
    }
  }
  await check('Stechen')
  await page.locator('.row').first().click()
  await click('Sieg bestätigen')
  await check('Anna gewinnt!')
  await click('Verlauf')
  await check('Stechen gewonnen von Anna')
  return '10 Runden, Offline-Neustart, Stechen und Verlauf OK'
}
