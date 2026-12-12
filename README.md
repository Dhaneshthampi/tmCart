# TMCart Automation: Playwright + TypeScript + POM

E2E tests for https://ecom.gotechmasters.com/ using the Page Object Model, with a `POManager` class that creates all page objects.

## Structure
```
pages/     POManager and one class per page
tests/     register.spec.ts, login-business.spec.ts
utils/     test data and the registered-user store
```

## Setup
```bash
npm install
npx playwright install chromium
```

## Run
```bash
npm test               # register first, then login and business flow
npm run test:headed    # watch it in the browser
npm run test:register  # registration only
npm run test:business  # reuse the last registered user
npm run report         # open the HTML report
```

## Test coverage
| Spec | Test | Covers |
|---|---|---|
| register.spec.ts | Register a user | New unique user, verified on the account page |
| login-business.spec.ts | Login | Valid login, wrong password, unknown email, empty fields |
| login-business.spec.ts | Business flow | Part A: cart add and delete. Part B: wishlist, cart, checkout |

## Notes
- The login for the business flow runs in a `beforeEach` hook.
- The registered user is saved to `test-data/user.json` (not committed).
- Checkout uses cash on delivery or bank transfer and places a real order on the practice site.
- `test:business` reuses an account, so clear its wishlist first (or run `npm test` for a new user).
