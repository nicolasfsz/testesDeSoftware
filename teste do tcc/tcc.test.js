

const { Builder, By, until } = require("selenium-webdriver");
const chrome = require("selenium-webdriver/chrome");

const BASE_URL = "http://localhost:3000";

function getDriver() {
  const options = new chrome.Options();
  options.addArguments("--window-size=1280,900");
  return new Builder().forBrowser("chrome").setChromeOptions(options).build();
}

async function clicarLink(driver, href) {
  const link = await driver.wait(
    until.elementLocated(By.xpath(`//a[@href='${href}']`)),
    8000
  );
  // Scrolla até o elemento e clica via JS (evita bloqueio da Navbar)
  await driver.executeScript("arguments[0].scrollIntoView({block: 'center'});", link);
  await driver.executeScript("arguments[0].click();", link);
}

async function rodarTestes() {
  const driver = getDriver();

  try {
    console.log("\n🧪 Testando navegação da tela inicial...\n");

    // ── Teste 1: Pré-Cadastro ──────────────────────────────────────
    await driver.get(BASE_URL);
    await clicarLink(driver, "/precadastro");
    await driver.wait(until.urlContains("/precadastro"), 8000);
    console.log("  ✅ Pré-Cadastro  »", await driver.getCurrentUrl());

    // ── Teste 2: Simulação (pelo link do card) ─────────────────────
    await driver.get(BASE_URL);
    await clicarLink(driver, "/simulacao");
    await driver.wait(until.urlContains("/simulacao"), 8000);
    console.log("  ✅ Simulação     »", await driver.getCurrentUrl());

    // ── Teste 3: Simulação (acessando direto pela URL) ─────────────
    await driver.get(`${BASE_URL}/simulacao`);
    await driver.wait(until.urlContains("/simulacao"), 8000);
    const body = await driver.findElement(By.css("body"));
    const carregou = await body.isDisplayed();
    if (!carregou) throw new Error("Página /simulacao não carregou.");
    console.log("  ✅ Simulação (URL direta) »", await driver.getCurrentUrl());

    console.log("\n✔️  Todos os testes passaram!\n");
  } catch (err) {
    console.error("\n❌ Teste falhou:", err.message, "\n");
    process.exit(1);
  } finally {
    await driver.quit();
  }
}

rodarTestes();