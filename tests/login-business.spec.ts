import { test } from '@playwright/test';
import { POManager } from '../pages/POManager';
import { products, readUser, User } from '../utils/testData';

let po: POManager;
let user: User;

test.beforeEach(async ({ page }) => {
  user = readUser();
  po = new POManager(page);
  await po.handlePopups();
});

test.describe('Test 1: Login', () => {
  test.beforeEach(async () => {
    await po.getLoginPage().goto();
  });

  test('logs in with the registered user', async () => {
    const loginPage = po.getLoginPage();
    await loginPage.login(user.email, user.password);
    await loginPage.expectLoggedIn();
  });

  test('shows an error for a wrong password', async () => {
    const loginPage = po.getLoginPage();
    await loginPage.login(user.email, 'Wrong@12345');
    await loginPage.expectError(/credentials do not match/i);
  });

  test('shows an error for an unregistered email', async () => {
    const loginPage = po.getLoginPage();
    await loginPage.login(`nobody.${Date.now()}@example.com`, user.password);
    await loginPage.expectError(/credentials do not match/i);
  });

  test('requires email and password', async () => {
    const loginPage = po.getLoginPage();
    await loginPage.login('', '');
    await loginPage.expectRequiredFieldError();
  });
});

test.describe('Test 2: Business Flow', () => {
  // Hook: every business flow test starts logged in.
  test.beforeEach(async () => {
    const loginPage = po.getLoginPage();
    await loginPage.goto();
    await loginPage.login(user.email, user.password);
    await loginPage.expectLoggedIn();
  });

  test('cart, wishlist and checkout', async () => {
    test.slow();
    const shopPage = po.getShopPage();
    const productPage = po.getProductPage();
    const cartPage = po.getCartPage();
    const wishlistPage = po.getWishlistPage();
    const checkoutPage = po.getCheckoutPage();
    const { cartItem, wishlistItem, quantity } = products;

    await test.step('Part A: add, verify and delete a cart item', async () => {
      await shopPage.goto();
      await shopPage.openProduct(cartItem);
      await productPage.expectProduct(cartItem);
      await productPage.setQuantity(quantity);
      await productPage.addToCart();
      await cartPage.goto();
      await cartPage.expectItem(cartItem, quantity);
      await cartPage.removeItem(cartItem);
    });

    await test.step('Part B: wishlist to cart to checkout', async () => {
      await shopPage.goto();
      await shopPage.openProduct(wishlistItem);
      await productPage.expectProduct(wishlistItem);
      await productPage.addToWishlist();
      await wishlistPage.goto();
      await wishlistPage.expectItem(wishlistItem);
      await wishlistPage.addToCart(wishlistItem);
      await cartPage.goto();
      await cartPage.expectItem(wishlistItem);
      await cartPage.proceedToCheckout();
      await checkoutPage.expectProduct(wishlistItem);
      await checkoutPage.fillShippingDetails(user);
      await checkoutPage.selectOfflinePayment();
      await checkoutPage.placeOrder();
      await checkoutPage.expectOrderSuccess();
    });
  });
});
