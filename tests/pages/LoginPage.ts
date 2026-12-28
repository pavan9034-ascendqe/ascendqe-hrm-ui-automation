import { expect, Page } from '@playwright/test';

export class LoginPage {
  constructor(private readonly page: Page) {}

  private get usernameInput() {
    return this.page.getByPlaceholder('Username', { exact: true }).describe('Username input on the AscendQE HRM login page');
  }

  private get passwordInput() {
    return this.page.getByPlaceholder('Password', { exact: true }).describe('Password input on the AscendQE HRM login page');
  }

  private get loginButton() {
    return this.page.getByRole('button', { name: 'Login' }).describe('Login button that submits admin credentials on the login page');
  }

  async goto(): Promise<void> {
    await this.page.goto('/web/index.php/auth/login');
    await expect(this.usernameInput).toBeVisible();
  }

  async loginAsAdmin(): Promise<void> {
    const username =
      process.env.ADMIN_USERNAME ??
      process.env.ADMIN_USER ??
      process.env.ADMIN_EMAIL ??
      process.env.HRM_ADMIN_USERNAME;
    const password =
      process.env.ADMIN_PASSWORD ??
      process.env.HRM_ADMIN_PASSWORD ??
      process.env.PASSWORD;

    if (!username || !password) {
      throw new Error(
        'Admin credentials are not configured. Set one of ADMIN_USERNAME/ADMIN_USER/ADMIN_EMAIL/HRM_ADMIN_USERNAME and ADMIN_PASSWORD/HRM_ADMIN_PASSWORD/PASSWORD in the environment.',
      );
    }

    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);
    await this.loginButton.click();
    await expect(this.page).toHaveURL(/\/web\/index\.php\/dashboard\/index/);
  }
}
