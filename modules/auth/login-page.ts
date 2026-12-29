import { expect, Page } from '@playwright/test';

export class LoginPage {
  constructor(private readonly page: Page) {}

  private usernameInput() {
    return this.page
      .getByPlaceholder('Username', { exact: true })
      .describe('Username input on the login page');
  }

  private passwordInput() {
    return this.page
      .getByPlaceholder('Password', { exact: true })
      .describe('Password input on the login page');
  }

  private loginButton() {
    return this.page
      .getByRole('button', { name: 'Login', exact: true })
      .describe('Login button that submits the admin credentials');
  }

  private pimMenuItem() {
    return this.page
      .getByRole('menuitem', { name: 'PIM', exact: true })
      .describe('Top menu item that opens the PIM module');
  }

  async goto(): Promise<void> {
    await this.page.goto('/web/index.php/auth/login');
    await expect(this.usernameInput()).toBeVisible();
  }

  async login(username: string, password: string): Promise<void> {
    await this.usernameInput().fill(username);
    await this.passwordInput().fill(password);
    await this.loginButton().click();
    await expect(this.page).toHaveURL(/\/web\/index\.php\/dashboard\/index/);
    await expect(this.pimMenuItem()).toBeVisible();
  }
}
