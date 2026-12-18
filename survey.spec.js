import { test, expect } from "@playwright/test";
const button = (p, name) => p.getByRole("button", { name, exact: true });
const group = (p, title) =>
  p
    .locator("details")
    .filter({ has: p.locator("summary").getByText(title, { exact: true }) });
const rail = (p, i) => p.locator(".rail [draggable=true]").nth(i);
const png = async (p) => ({
  name: "cross.png",
  mimeType: "image/png",
  buffer: await p.locator("aside h2").screenshot(),
});
test.beforeEach(async ({ page: p }) => {
  await p.goto("/");
  await expect(p.locator("aside article")).toBeVisible();
});
test("count, branch cleanup and validation", async ({ page: p }) => {
  await p.locator(".intro summary").click();
  const count = p.getByLabel("Number of survey questions");
  for (const n of [5, 2, 1, 3]) {
    if (n === 2 || n === 1) p.once("dialog", (d) => d.accept());
    await count.fill(String(n));
    await count.press("Enter");
    await expect(p.locator(".rail [draggable=true]")).toHaveCount(n);
    await expect(p.locator("aside small")).toContainText("of " + n);
  }
  await p.getByLabel("Title", { exact: true }).fill("My question");
  await expect(p.locator("aside h2")).toHaveText("My question");
  await button(p, "Add answer").click();
  await expect(p.locator("aside .answer")).toHaveCount(5);
  for (let i = 0; i < 3; i++) await button(p, "Delete answer").first().click();
  await expect(button(p, "Delete answer").first()).toBeDisabled();
  await p
    .getByLabel("Answer 1", { exact: true })
    .fill(await p.getByLabel("Answer 2", { exact: true }).inputValue());
  await expect(p.getByRole("alert")).toBeVisible();
  await button(p, "Undo").click();
  await expect(p.getByRole("alert")).toHaveCount(0);
  await p.reload();
  await expect(p.locator("aside h2")).toHaveText("My question");
});
test("conditional test, reorder, history and export", async ({ page: p }) => {
  const dest = p.getByLabel("Go to for answer 1");
  await dest.selectOption("2");
  await button(p, "Test survey").click();
  await p.locator("dialog .answer").first().click();
  await p.locator("dialog .cta button").click();
  await expect(p.locator("dialog h2")).toContainText("recommend");
  await p.keyboard.press("Escape");
  await rail(p, 2).dragTo(rail(p, 1));
  await rail(p, 0).click();
  await expect(dest).toHaveValue("1");
  await button(p, "Undo").click();
  await expect(dest).toHaveValue("2");
  await button(p, "Redo").click();
  await expect(dest).toHaveValue("1");
  const event = p.waitForEvent("download");
  await button(p, "Export JSON").click();
  expect((await event).suggestedFilename()).toContain(".json");
});
test("layouts, comments, selected and unselected controls", async ({
  page: p,
}) => {
  await p.locator("section").getByLabel("Additional comments").check();
  await p.locator("aside textarea").fill("Great");
  await button(p, "Styling").click();
  await button(p, "Forest").click();
  const opt = group(p, "Options");
  await opt.locator("summary").click();
  for (const value of ["Filled", "Grid", "Checkbox", "Radio"]) {
    await opt.getByLabel("layout").selectOption(value);
    await expect(p.locator("aside .answers")).toHaveClass("answers " + value);
    if (value === "Checkbox") {
      for (let i = 0; i < 2; i++)
        await p.locator("aside .answer").nth(i).click();
      await expect(p.locator("aside [aria-pressed=true]")).toHaveCount(2);
    }
  }
  await opt.getByLabel("height").fill("59");
  await opt.getByLabel("bullet spacing").fill("17");
  await opt.getByLabel("option spacing").fill("12");
  await expect(p.locator("aside .answer").first()).toHaveCSS("height", "59px");
  await expect(p.locator("aside .answers")).toHaveCSS("gap", "12px");
  await expect(p.locator("aside .answer span").first()).toHaveCSS(
    "margin-right",
    "17px",
  );
  await p.locator("aside .answer").first().click();
  for (const [name, selector] of [
    ["Selected", "[aria-pressed=true]"],
    ["Unselected", "[aria-pressed=false]"],
    ["Comments", "textarea"],
  ]) {
    const g = group(p, name);
    await g.locator("summary").click();
    await g.getByLabel("border width").fill("3");
    await expect(p.locator("aside " + selector).first()).toHaveCSS(
      "border-left-width",
      "3px",
    );
  }
});
test("appearance, typography, button placement and close controls", async ({
  page: p,
}) => {
  await button(p, "Styling").click();
  const app = group(p, "Appearance");
  await app.locator("summary").click();
  await app.getByLabel("backdrop color").fill("#ff0000");
  await app.getByLabel("Backdrop opacity").fill("50");
  await expect(p.locator("aside .screen")).toHaveCSS(
    "background-color",
    "rgba(255, 0, 0, 0.5)",
  );
  for (const [name, selector] of [
    ["Appearance", "article"],
    ["Button", ".cta button"],
    ["Options", ".answer"],
  ]) {
    const g = group(p, name);
    if (name !== "Appearance") await g.locator("summary").click();
    let i = 10;
    for (const k of ["top left", "top right", "bottom left", "bottom right"]) {
      await g.getByLabel("border " + k + " radius").fill(String(++i));
      await expect(p.locator("aside " + selector).first()).toHaveCSS(
        "border-" + k.replace(" ", "-") + "-radius",
        i + "px",
      );
    }
  }
  const cta = group(p, "Button");
  await cta.getByLabel("Occupy full width").uncheck();
  await cta.getByLabel("Width (%)", { exact: true }).fill("60");
  await cta.getByLabel("Button position").selectOption("right");
  await expect(p.locator("aside .cta")).toHaveCSS("justify-content", "right");
  const title = group(p, "Title");
  await title.locator("summary").click();
  await button(title, "Underline").click();
  await button(title, "Italic").click();
  await title.getByLabel("font weight").selectOption("800");
  await title.getByLabel("margin left").fill("7");
  for (const [k, v] of Object.entries({
    "margin-left": "7px",
    "font-weight": "800",
    "font-style": "italic",
    "text-decoration-line": "underline",
  }))
    await expect(p.locator("aside h2")).toHaveCSS(k, v);
  const close = group(p, "Close");
  await close.locator("summary").click();
  await close.getByLabel("enabled").uncheck();
  await expect(button(p.locator("aside"), "Close")).toHaveCount(0);
  await close.getByLabel("enabled").check();
  await close.getByLabel("Close style").selectOption("Square");
  await expect(button(p.locator("aside"), "Close")).toHaveCSS(
    "border-radius",
    "0px",
  );
  await close.getByLabel("Close style").selectOption("Upload");
  await close.locator("input[type=file]").setInputFiles(await png(p));
  await expect(p.locator("aside .bar img")).toBeVisible();
  await button(p.locator("aside"), "Close").click();
  await button(p, "Open survey").click();
  await app.getByLabel("Delay").fill("1");
  await button(p, "Restart").click();
  await expect(p.locator("aside .screen")).toContainText("Opening");
  await expect(p.locator("aside article")).toBeVisible();
});
test("thank you, redirect, images, GIF and Lottie", async ({ page: p }) => {
  await p.locator(".rail button").filter({ hasText: "Thank you" }).click();
  await p.getByLabel("Redirect action").selectOption("url");
  await p.getByLabel("Redirect URL").fill("invalid");
  await expect(p.getByRole("alert")).toBeVisible();
  await p.getByLabel("Redirect URL").fill("https://example.com/");
  await p
    .context()
    .route("https://example.com/**", (r) => r.fulfill({ body: "OK" }));
  const popup = p.waitForEvent("popup");
  await p.locator("aside .cta button").click();
  await (await popup).close();
  await p.getByLabel("Redirect action").selectOption("none");
  const upload = p.locator("section input[type=file]");
  const jpg = await p.locator("aside h2").screenshot({ type: "jpeg" });
  for (const file of [
    await png(p),
    ...["jpg", "jpeg"].map((ext) => ({
      name: "test." + ext,
      mimeType: "image/jpeg",
      buffer: jpg,
    })),
    {
      name: "test.gif",
      mimeType: "image/gif",
      buffer: Buffer.from(
        "R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw==",
        "base64",
      ),
    },
  ]) {
    await upload.setInputFiles(file);
    await expect(p.locator("aside .mediaFrame img")).toHaveAttribute(
      "src",
      "data:" + file.mimeType + ";base64," + file.buffer.toString("base64"),
    );
    await expect
      .poll(() =>
        p
          .locator("aside .mediaFrame img")
          .evaluateAll((els) => els[0]?.naturalWidth),
      )
      .toBeGreaterThan(0);
  }
  const data = {
    v: "5.7.0",
    fr: 30,
    ip: 0,
    op: 30,
    w: 80,
    h: 80,
    assets: [],
    layers: [
      {
        ty: 1,
        ind: 1,
        sw: 60,
        sh: 60,
        sc: "#aa33ff",
        ip: 0,
        op: 30,
        st: 0,
        ks: {
          o: { k: 100 },
          r: { k: 0 },
          p: { k: [0, 0] },
          a: { k: [0, 0] },
          s: { k: [100, 100] },
        },
      },
    ],
  };
  await upload.setInputFiles({
    name: "sample.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(data)),
  });
  await expect(p.locator("aside .mediaFrame svg")).toBeVisible();
  await button(p, "Remove media").click();
  await p.getByLabel("Show after survey").uncheck();
  await rail(p, 0).click();
  await p.getByLabel("Go to for answer 1").selectOption("end");
  await p.locator("aside .answer").first().click();
  await p.locator("aside .cta button").click();
  await expect(button(p, "Open survey")).toBeVisible();
});
test("desktop and mobile page widths", async ({ page: p }) => {
  for (const width of [1440, 1024, 768, 390, 320]) {
    await p.setViewportSize({ width, height: 850 });
    for (const tab of ["Content", "Styling"]) {
      await button(p, tab).click();
      expect(await p.evaluate(() => document.documentElement.scrollWidth)).toBe(
        width,
      );
    }
  }
});

test("saved draft upgrade and thank-you styles", async ({ page: p }) => {
  await p.evaluate(() => {
    const key = "survey-studio.v2",
      draft = JSON.parse(localStorage.getItem(key));
    draft.theme.Appearance = {
      backgroundColor: "#fafafa",
      borderRadius: 17,
      delay: 0,
      opacity: 12,
    };
    draft.theme.Button = { width: 62 };
    draft.questions[0].title = "Saved title";
    delete draft.end.redirect;
    draft.end.url = "https://example.com";
    localStorage.setItem(key, JSON.stringify(draft));
  });
  await p.reload();
  await expect(p.locator("aside h2")).toHaveText("Saved title");
  await expect(p.locator("aside article")).toHaveCSS(
    "border-top-right-radius",
    "17px",
  );
  await p.locator(".rail button").filter({ hasText: "Thank you" }).click();
  await expect(p.getByLabel("Redirect action")).toHaveValue("url");
  await p.locator("section input[type=file]").setInputFiles(await png(p));
  await button(p, "Styling").click();
  for (const [name, selector] of [
    ["Thank you title", "h2"],
    ["Thank you subtitle", "p"],
    ["Thank you button", ".cta button"],
    ["Media", ".mediaFrame img"],
  ]) {
    const g = group(p, name);
    await g.locator("summary").click();
    await g.getByLabel("margin top").fill("16");
    await expect(p.locator("aside " + selector)).toHaveCSS(
      "margin-top",
      "16px",
    );
    if (name !== "Media") {
      await g.getByLabel("font size").fill("18");
      await expect(p.locator("aside " + selector)).toHaveCSS(
        "font-size",
        "18px",
      );
    }
  }
});

test("generated answers skip existing labels after deletion", async ({
  page: p,
}) => {
  await button(p, "Add answer").click();
  await button(p, "Delete answer").first().click();
  await p.getByLabel("Answer 1", { exact: true }).fill(" NEW ANSWER 6 ");
  await button(p, "Add answer").click();
  await expect(p.getByLabel("Answer 5", { exact: true })).toHaveValue(
    "New answer 7",
  );
  await expect(p.getByRole("alert")).toHaveCount(0);
});
test("long labels expand both survey buttons without overflow", async ({
  page: p,
}) => {
  await p.setViewportSize({ width: 375, height: 840 });
  const cta = p.locator("aside .cta button");
  for (const end of [false, true]) {
    if (end)
      await p.locator(".rail button").filter({ hasText: "Thank you" }).click();
    const input = p.getByLabel("Button text", { exact: true });
    await expect(cta).toHaveCSS("height", "46px");
    for (const text of [
      "Continue to the next question ".repeat(5),
      "X".repeat(90),
    ]) {
      await input.fill(text);
      await expect(cta).toHaveText(text.trim());
      expect(
        await cta.evaluate(
          (e) =>
            e.clientHeight > 46 &&
            e.scrollHeight <= e.clientHeight &&
            e.scrollWidth <= e.clientWidth,
        ),
      ).toBe(true);
    }
    await input.fill("Done");
    await expect(cta).toHaveCSS("height", "46px");
  }
});
