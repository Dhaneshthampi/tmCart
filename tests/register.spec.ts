import { test } from '@playwright/test';
import { POManager } from '../pages/POManager';
import { createUser, saveUser } from '../utils/testData';

test.describe('Registration', () => {
  test('Test 1: Register a user', async ({ page }) => {
    const po = new POManager(page);
    await po.handlePopups();
    const registerPage = po.getRegisterPage();
    const user = createUser();

    await test.step('Open the registration page', () => registerPage.goto());
    await test.step('Fill in the details and submit', () => registerPage.register(user));
    await test.step('Verify successful registration', () => registerPage.expectRegistered(user));

    // Saved only after success, for the login and business flow spec.
    saveUser(user);
  });
});
