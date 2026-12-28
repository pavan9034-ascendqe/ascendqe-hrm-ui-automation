import { expect, Locator, Page } from '@playwright/test';

export class PimEmployeeListPage {
  constructor(private readonly page: Page) {}

  private get pimMenuItem() {
    return this.page.getByRole('menuitem', { name: 'PIM', exact: true }).describe('PIM menu item in the main navigation');
  }

  private get employeeListLink() {
    return this.page.getByRole('link', { name: 'Employee List', exact: true }).describe('Employee List link in the PIM top bar');
  }

  private get employeeIdFilterInput() {
    return this.page.locator('//label[normalize-space()="Employee Id"]/../following-sibling::*//input').describe('Employee Id filter input on the Employee List page');
  }

  private get searchButton() {
    return this.page.locator('form').getByRole('button', { name: 'Search', exact: true }).describe('Search button in the Employee Information filter section');
  }

  private get deleteDialog() {
    return this.page.getByRole('dialog', { name: 'Are you Sure?', exact: true }).describe('Delete confirmation dialog for employee deletion');
  }

  private get holdToDeleteButton() {
    return this.page.getByRole('button', { name: 'Hold to delete (press and hold)', exact: true }).describe('Hold to delete button in the employee deletion confirmation dialog');
  }

  private get cancelDeleteButton() {
    return this.page.getByRole('button', { name: 'No, Cancel', exact: true }).describe('No Cancel button in the employee deletion confirmation dialog');
  }

  private get successDeletedToast() {
    return this.page.getByText('Successfully Deleted', { exact: true }).describe('Successfully Deleted toast message after employee deletion');
  }

  private get noRecordsFoundText() {
    return this.page.getByText('No records found', { exact: false }).describe('No records found message in the employee results grid');
  }

  private get zeroRecordsText() {
    return this.page.locator('//div[normalize-space()="0 records"]').describe('0 records summary on the employee results grid');
  }

  private recordCountText(count: string): Locator {
    return this.page.getByText(count, { exact: true }).describe(`Record count summary showing ${count} on the employee results grid`);
  }

  private rowLocatorByEmployeeId(employeeId: string): Locator {
    return this.page.getByRole('row').filter({ hasText: employeeId }).describe(`Employee row for employee id ${employeeId} in the results grid`);
  }

  private deleteButtonForEmployeeId(employeeId: string): Locator {
    return this.rowLocatorByEmployeeId(employeeId).getByTitle('Delete', { exact: true }).describe(`Delete button for employee id ${employeeId} in the results grid`);
  }

  async openFromDashboard(): Promise<void> {
    await this.pimMenuItem.click();
    await expect(this.page).toHaveURL(/\/web\/index\.php\/pim\/viewEmployeeList/);
  }

  async openFromPimTopBar(): Promise<void> {
    await this.employeeListLink.click();
    await expect(this.page).toHaveURL(/\/web\/index\.php\/pim\/viewEmployeeList/);
  }

  async expectOpen(): Promise<void> {
    await expect(this.page).toHaveURL(/\/web\/index\.php\/pim\/viewEmployeeList/);
    await expect(this.page.getByText('Employee Information', { exact: true }).describe('Employee Information filter heading on the Employee List page')).toBeVisible();
  }

  async filterByEmployeeId(employeeId: string): Promise<void> {
    await this.employeeIdFilterInput.fill(employeeId);
    await expect(this.employeeIdFilterInput).toHaveValue(employeeId);
  }

  async search(): Promise<void> {
    await this.searchButton.click();
  }

  async expectSingleRecord(employeeId: string, fullName: string, jobTitle: string, status: string): Promise<void> {
    const row = this.rowLocatorByEmployeeId(employeeId);
    await expect(this.recordCountText('1 record')).toBeVisible();
    await expect(row).toContainText(employeeId);
    await expect(row).toContainText(fullName);
    await expect(row).toContainText(jobTitle);
    await expect(row).toContainText(status);
  }

  async openDeleteDialogForEmployee(employeeId: string): Promise<void> {
    await this.deleteButtonForEmployeeId(employeeId).click();
  }

  async expectDeleteDialog(): Promise<void> {
    await expect(this.deleteDialog).toBeVisible();
    await expect(this.cancelDeleteButton).toBeVisible();
    await expect(this.holdToDeleteButton).toBeVisible();
  }

  async holdToDelete(): Promise<void> {
    const box = await this.holdToDeleteButton.boundingBox();

    if (!box) {
      throw new Error('Hold to delete button is not visible for pointer interaction.');
    }

    await this.page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await this.page.mouse.down();
    await this.page.waitForTimeout(2000);
    await this.page.mouse.up();
    await expect(this.successDeletedToast).toBeVisible();
  }

  async expectNoRecordsAfterSearch(): Promise<void> {
    await expect(this.noRecordsFoundText).toBeVisible();
    await expect(this.zeroRecordsText).toBeVisible();
  }

  async deleteEmployeeIfPresent(employeeId: string): Promise<void> {
    await this.filterByEmployeeId(employeeId);
    await this.search();

    const row = this.rowLocatorByEmployeeId(employeeId);
    if ((await row.count()) === 0) {
      return;
    }

    await this.openDeleteDialogForEmployee(employeeId);
    await this.expectDeleteDialog();
    await this.holdToDelete();
    await this.search();
    await expect(row).toHaveCount(0);
  }
}
