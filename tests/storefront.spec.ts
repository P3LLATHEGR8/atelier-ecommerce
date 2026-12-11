import { expect, test, type Page } from "@playwright/test";
import { products } from "../lib/products";

async function startWithEmptyCart(page: Page) {
  await page.goto("/");
  await page.evaluate(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
  });
  await page.reload();
  await expect(
    page.getByRole("button", { name: "Open shopping bag with 0 items" })
  ).toBeVisible();
}

async function expectNoHorizontalOverflow(page: Page) {
  const hasOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth
  );
  expect(hasOverflow).toBe(false);
}

async function goToCheckout(page: Page) {
  await page
    .getByRole("link", { name: "View The Essential Overshirt" })
    .click();
  await page.getByRole("button", { name: "S", exact: true }).click();
  await page.getByRole("button", { name: "ADD TO BAG" }).click();
  await page
    .getByRole("button", { name: /Open shopping bag with/ })
    .click();
  await page.getByRole("link", { name: "CHECKOUT" }).click();
  await expect(
    page.getByRole("heading", { name: "Complete your order." })
  ).toBeVisible();
}

async function fillRequiredCheckoutFields(page: Page, email: string) {
  const fields: Record<string, string> = {
    "First name": "Demo",
    "Last name": "Customer",
    "Email address": email,
    "Phone number": "5550100",
    "Country / region": "United States",
    "Street address": "123 Example Street",
    City: "New York",
    "State / region": "NY",
    "Postal code": "10001",
  };

  for (const [label, value] of Object.entries(fields)) {
    const field = label === "Email address"
      ? page.locator("#email")
      : page.getByLabel(label);
    await field.fill(value);
  }
}

test.beforeEach(async ({ page }) => {
  await startWithEmptyCart(page);
});

test("search, category filters, and product navigation work together", async ({
  page,
}) => {
  await page.getByRole("button", { name: "Accessories" }).click();
  await expect(
    page.getByRole("link", { name: "The Everyday Carryall", exact: true })
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "The Essential Overshirt", exact: true })
  ).toHaveCount(0);

  const search = page.getByRole("searchbox", {
    name: "SEARCH THE COLLECTION",
  });
  await search.fill("carry");
  await expect(
    page.getByRole("link", { name: "The Everyday Carryall", exact: true })
  ).toBeVisible();
  await search.fill("shirt");
  await expect(page.getByText("No pieces found.")).toBeVisible();
  await page.getByRole("button", { name: "CLEAR SEARCH & FILTERS" }).click();

  const productNames = page.locator("#collection article h3 a");
  await page.getByLabel("SORT BY").selectOption("price-low-high");
  await expect(productNames).toHaveText([
    "Relaxed Everyday Shirt",
    "Essential Knitwear",
    "The Essential Overshirt",
    "The Everyday Carryall",
  ]);
  await page.getByLabel("SORT BY").selectOption("price-high-low");
  await expect(productNames.first()).toHaveText("The Everyday Carryall");
  await page.getByLabel("SORT BY").selectOption("name-a-z");
  await expect(productNames.first()).toHaveText("Essential Knitwear");
  await page.getByLabel("SORT BY").selectOption("name-z-a");
  await expect(productNames.first()).toHaveText("The Everyday Carryall");
  await page.getByLabel("SORT BY").selectOption("featured");

  await page
    .getByRole("link", { name: "View The Everyday Carryall" })
    .click();
  await expect(page).toHaveURL(/\/products\/the-everyday-carryall$/);
  await expect(
    page.getByRole("heading", { name: "The Everyday Carryall", level: 1 })
  ).toBeVisible();
});

test("mobile navigation exposes collection links and search", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");

  const menuButton = page.getByRole("button", {
    name: "Open navigation menu",
  });
  await menuButton.click();

  const mobileNavigation = page.getByRole("navigation", {
    name: "Mobile navigation",
  });
  await expect(mobileNavigation).toBeVisible();
  await expect(
    mobileNavigation.getByRole("link", { name: "COLLECTION" })
  ).toBeVisible();
  await expect(
    mobileNavigation.getByRole("link", { name: "OUR STORY" })
  ).toBeVisible();
  await expect(
    mobileNavigation.getByRole("link", { name: "CONTACT" })
  ).toBeVisible();

  await page.keyboard.press("Escape");
  await expect(mobileNavigation).toBeHidden();
  await expect(
    page.getByRole("button", { name: "Open navigation menu" })
  ).toBeFocused();

  await page.getByRole("button", { name: "Open navigation menu" }).click();
  await mobileNavigation
    .getByRole("button", { name: "SEARCH THE COLLECTION" })
    .click();
  await expect(page.getByRole("searchbox", { name: "SEARCH THE COLLECTION" }))
    .toBeFocused();
  await expect(mobileNavigation).toBeHidden();
  await expectNoHorizontalOverflow(page);
});

test("all product pages render at mobile and desktop widths", async ({
  page,
}) => {
  for (const width of [390, 1365]) {
    await page.setViewportSize({ width, height: 844 });

    for (const product of products) {
      await page.goto(`/products/${product.slug}`);
      await expect(
        page.getByRole("heading", { name: product.name, level: 1 })
      ).toBeVisible();
      await expectNoHorizontalOverflow(page);

      const productImage = page.getByRole("img", { name: product.name }).first();
      await expect(productImage).toBeVisible();
      await expect
        .poll(() =>
          productImage.evaluate(
            (image) => (image as HTMLImageElement).naturalWidth > 0
          )
        )
        .toBe(true);
    }
  }
});

test("cart quantities, selected size, removal, and refresh persist", async ({
  page,
}) => {
  await page
    .getByRole("link", { name: "View The Essential Overshirt" })
    .click();
  await page.getByRole("button", { name: "S", exact: true }).click();
  await page.getByRole("button", { name: "Increase quantity" }).click();
  await page.getByRole("button", { name: "ADD TO BAG" }).click();

  await page
    .getByRole("button", { name: "Open shopping bag with 2 items" })
    .click();
  const drawer = page.getByRole("dialog", { name: "Your bag" });
  await expect(
    drawer.getByRole("button", { name: "Close shopping bag" }).first()
  ).toBeFocused();
  await expect(drawer.getByText("Size S")).toBeVisible();
  await page.keyboard.press("Shift+Tab");
  await expect(drawer.getByRole("link", { name: "CHECKOUT" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(
    page.getByRole("button", { name: "Open shopping bag with 2 items" })
  ).toBeFocused();
  await page
    .getByRole("button", { name: "Open shopping bag with 2 items" })
    .click();
  await drawer
    .getByRole("button", { name: "Increase The Essential Overshirt quantity" })
    .click();
  await drawer
    .getByRole("button", { name: "Decrease The Essential Overshirt quantity" })
    .click();
  await expect(drawer.getByText("2", { exact: true })).toBeVisible();

  await page.reload();
  await page.getByRole("button", { name: "Open shopping bag with 2 items" }).click();
  const restoredDrawer = page.getByRole("dialog", { name: "Your bag" });
  await expect(restoredDrawer.getByText("Size S")).toBeVisible();
  await expect(restoredDrawer.getByText("2", { exact: true })).toBeVisible();

  await restoredDrawer
    .getByRole("button", { name: "Remove The Essential Overshirt from bag" })
    .click();
  await page.reload();
  await expect(
    page.getByRole("button", { name: "Open shopping bag with 0 items" })
  ).toBeVisible();
});

test("checkout validates fields and shipping, then confirms a demo order", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await goToCheckout(page);
  await expectNoHorizontalOverflow(page);
  await page.getByRole("button", { name: "PLACE DEMO ORDER" }).click();
  await expect(page.getByText("Please enter your first name.")).toBeVisible();
  await expect(page.getByText("Please select a delivery option.")).toBeVisible();

  await fillRequiredCheckoutFields(page, "invalid-email");
  await page.getByRole("radio", { name: /Standard demo delivery/ }).check();
  await page.getByRole("button", { name: "PLACE DEMO ORDER" }).click();
  await expect(
    page.getByText("Please enter a valid email address.")
  ).toBeVisible();

  await page.locator("#email").fill("demo@example.com");
  await page.getByRole("radio", { name: /Express demo delivery/ }).check();
  await expect(page.getByText("$143.00", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "PLACE DEMO ORDER" }).click();

  await expect(page).toHaveURL(/\/checkout\/confirmation$/);
  await expect(
    page.getByRole("heading", {
      name: "Thank you. Your demo order is confirmed.",
    })
  ).toBeVisible();
  await expect(page.getByText(/^AT-[A-F0-9]{16}$/)).toBeVisible();
  await expect(page.getByText("Size S", { exact: true })).toBeVisible();
  await expect(page.getByText("$143.00", { exact: true })).toBeVisible();
  await expect(page).not.toHaveURL(/demo@example\.com/);
  const personalDataPersisted = await page.evaluate(() =>
    JSON.stringify([
      ...Object.entries(window.localStorage),
      ...Object.entries(window.sessionStorage),
    ]).includes("demo@example.com")
  );
  expect(personalDataPersisted).toBe(false);
  await expectNoHorizontalOverflow(page);

  const reference = await page.getByText(/^AT-[A-F0-9]{16}$/).textContent();
  await page.reload();
  await expect(page.getByText(reference ?? "")).toBeVisible();
  await page
    .getByRole("button", { name: /Open shopping bag with 0 items/ })
    .click();
  await expect(page.getByRole("dialog").getByText("Your bag is empty.")).toBeVisible();
});

test("orders over $200 receive complimentary shipping", async ({ page }) => {
  await page
    .getByRole("button", { name: "Add The Essential Overshirt to bag" })
    .click();
  await page
    .getByRole("button", { name: "Add Relaxed Everyday Shirt to bag" })
    .click();
  await page
    .getByRole("button", { name: "Open shopping bag with 2 items" })
    .click();
  await page.getByRole("link", { name: "CHECKOUT" }).click();

  await expectNoHorizontalOverflow(page);
  await expect(
    page.getByText("Complimentary standard shipping", { exact: true })
  ).toBeVisible();
  await expect(page.getByText("$214.00", { exact: true })).toHaveCount(2);
  await expect(
    page.getByRole("radio", { name: /Standard demo delivery/ })
  ).toHaveCount(0);
});

test("empty confirmation access is safe and the mobile layout has no overflow", async ({
  page,
}) => {
  for (const width of [390, 768, 1365]) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/");
    await expect(
      page.getByRole("heading", { name: "The collection" })
    ).toBeVisible();
    await expectNoHorizontalOverflow(page);

    await page.goto("/products/the-essential-overshirt");
    await expect(
      page.getByRole("heading", {
        name: "The Essential Overshirt",
        level: 1,
      })
    ).toBeVisible();
    await expectNoHorizontalOverflow(page);
  }

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page
    .getByRole("button", { name: "Add The Everyday Carryall to bag" })
    .click();
  await page
    .getByRole("button", { name: "Open shopping bag with 1 item" })
    .click();
  await expectNoHorizontalOverflow(page);
  await page.getByRole("link", { name: "CHECKOUT" }).click();
  await expect(
    page.getByRole("heading", { name: "Complete your order." })
  ).toBeVisible();
  await expectNoHorizontalOverflow(page);

  await page.goto("/checkout/confirmation");
  await expect(
    page.getByRole("heading", { name: "No completed demo order found." })
  ).toBeVisible();
  await expectNoHorizontalOverflow(page);
});

test("newsletter demo never sends an address through the page URL", async ({
  page,
}) => {
  const newsletter = page.getByLabel("Email address");
  await newsletter.fill("private@example.com");
  await page.getByRole("button", { name: "SUBSCRIBE" }).click();

  await expect(page.getByRole("status")).toContainText(
    "Your address was not sent."
  );
  await expect(newsletter).toHaveValue("");
  await expect(page).not.toHaveURL(/private@example\.com/);
});

test("malformed saved cart data is discarded and repaired safely", async ({
  page,
}) => {
  await page.evaluate(() => {
    window.localStorage.setItem("atelier-cart", "{not valid json");
  });
  await page.reload();

  await expect(
    page.getByRole("button", { name: "Open shopping bag with 0 items" })
  ).toBeVisible();
  await expect
    .poll(() =>
      page.evaluate(() => window.localStorage.getItem("atelier-cart"))
    )
    .toBe("[]");
});

test("restoration keeps valid cart lines and drops invalid entries", async ({
  page,
}) => {
  await page.evaluate(() => {
    window.localStorage.setItem(
      "atelier-cart",
      JSON.stringify([
        { id: 999, quantity: 1 },
        { id: 1, quantity: -2 },
        { id: 1, quantity: 2, size: "S" },
      ])
    );
  });
  await page.reload();

  await expect(
    page.getByRole("button", { name: "Open shopping bag with 2 items" })
  ).toBeVisible();
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          JSON.parse(
            window.localStorage.getItem("atelier-cart") ?? "null"
          ) as unknown
      )
    )
    .toEqual([{ id: 1, quantity: 2, size: "S" }]);
});

test("primary routes render without browser console or runtime errors", async ({
  page,
}) => {
  const browserErrors: string[] = [];
  page.on("pageerror", (error) => browserErrors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") browserErrors.push(message.text());
  });

  await page.goto("/");
  await expect(
    page.getByRole("button", { name: "Open shopping bag with 0 items" })
  ).toBeVisible();
  const collectionImageParents = await page
    .locator("#collection article img")
    .evaluateAll((images) =>
      images.map((image) =>
        image.parentElement
          ? getComputedStyle(image.parentElement).position
          : "missing"
      )
    );
  expect(collectionImageParents).toEqual(["relative", "relative", "relative", "relative"]);
  await page.goto("/products/the-essential-overshirt");
  await expect(
    page.getByRole("heading", {
      name: "The Essential Overshirt",
      level: 1,
    })
  ).toBeVisible();
  await page.goto("/checkout");
  await expect(page.getByRole("heading", { name: "Your bag is empty." })).toBeVisible();
  await page.goto("/checkout/confirmation");
  await expect(
    page.getByRole("heading", { name: "No completed demo order found." })
  ).toBeVisible();

  expect(browserErrors).toEqual([]);
});

test("home and product pages expose meaningful SEO metadata", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page).toHaveTitle("ATELIER | Considered Fashion");
  await expect(page.locator('meta[name="description"]')).toHaveAttribute(
    "content",
    /thoughtfully selected pieces/i
  );
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
    "content",
    "ATELIER | Considered Fashion"
  );

  await page.goto("/products/the-essential-overshirt");
  await expect(page).toHaveTitle("The Essential Overshirt | ATELIER");
  await expect(page.locator('meta[name="description"]')).toHaveAttribute(
    "content",
    /essential overshirt/i
  );
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
    "content",
    /images\.unsplash\.com/
  );

  await page.goto("/checkout");
  await expect(page).toHaveTitle("Checkout | ATELIER");
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
    "content",
    "Checkout | ATELIER"
  );
  await page.goto("/checkout/confirmation");
  await expect(page).toHaveTitle("Order Confirmation | ATELIER");
  await expect(page.locator('meta[name="description"]')).toHaveAttribute(
    "content",
    "Review your ATELIER demonstration order."
  );
});
