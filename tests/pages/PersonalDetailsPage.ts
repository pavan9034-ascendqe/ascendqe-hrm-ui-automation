import { expect, Page } from '@playwright/test';

export class PersonalDetailsPage {
  constructor(private readonly page: Page) {}

  async expectOpenForEmployee(fullName: string): Promise<void> {
    await expect(this.page).toHaveURL(/\/web\/index\.php\/pim\/viewPersonalDetails\/empNumber\//);
    await expect(this.page.getByText('Personal Details', { exact: true }).describe('Personal Details heading on the employee details page')).toBeVisible();
    await expect(this.page.getByText(fullName, { exact: false }).describe('Employee full name shown on the personal details page')).toBeVisible();
  }
}
