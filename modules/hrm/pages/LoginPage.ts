import { expect, type Page } from '@playwright/test';

export class LoginPage {
  constructor(private readonly page: Page) {}

  private usernameInput() {
    return this.page.getByPlaceholder('Username', { exact: true }).describe('Username input on the AscendQE HRM login page');
  }

  private passwordInput() {
    return this.page.getByPlaceholder('Password', { exact: true }).describe('Password input on the AscendQE HRM login page');
  }

  private loginButton() {
    return this.page.getByRole('button', { name: 'Login', exact: true }).describe('Login button that submits admin credentials on the login page');
  }

  async goto(): Promise<void> {
    await this.page.goto('/web/index.php/auth/login');
    await expect(this.usernameInput()).toBeVisible();
  }

  async login(username: string, password: string): Promise<void> {
    await this.usernameInput().fill(username);
    await expect(this.usernameInput()).toHaveValue(username);
    await this.passwordInput().fill(password);
    await expect(this.passwordInput()).toHaveValue(password);
    await this.loginButton().click();
    await expect(this.page).toHaveURL(/\/web\/index\.php\/dashboard\/index$/);
  }
}
