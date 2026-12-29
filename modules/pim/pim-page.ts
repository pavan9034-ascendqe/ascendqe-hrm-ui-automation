import { expect, Locator, Page } from '@playwright/test';

export class PimPage {
  constructor(private readonly page: Page) {}

  private pimMenuItem() {
    return this.page
      .getByRole('menuitem', { name: 'PIM', exact: true })
      .describe('Top menu item that opens the PIM employee list');
  }

  private employeeListLink() {
    return this.page
      .getByRole('link', { name: 'Employee List', exact: true })
      .describe('PIM top bar link that opens the employee list page');
  }

  private addEmployeeLink() {
    return this.page
      .getByRole('link', { name: 'Add Employee', exact: true })
      .describe('PIM top bar link that opens the add employee wizard');
  }

  private employeeIdFilter() {
    return this.page
      .locator('//label[normalize-space()="Employee Id"]/../following-sibling::*//input')
      .describe('Employee Id filter input on the employee list page');
  }

  private searchButton() {
    return this.employeeIdFilter()
      .locator('xpath=ancestor::form[1]')
      .getByRole('button', { name: 'Search', exact: true })
      .describe('Search button in the employee list filters');
  }

  private toastContainer() {
    return this.page
      .locator('.oxd-toast-container')
      .describe('Toast container that displays success and info messages');
  }

  private recordCountLabel() {
    return this.page
      .locator('span.orangehrm-horizontal-padding.orangehrm-vertical-padding')
      .describe('Record count label above the employee list results');
  }

  private noRecordsCell() {
    return this.page
      .locator('td[colspan="10"]')
      .describe('No records found cell in the employee list results table');
  }

  private deleteDialog() {
    return this.page
      .getByRole('dialog', { name: 'Are you Sure?', exact: true })
      .describe('Delete confirmation dialog for removing an employee');
  }

  private cancelDeleteButton() {
    return this.page
      .getByRole('button', { name: 'No, Cancel', exact: true })
      .describe('Cancel button in the employee delete confirmation dialog');
  }

  private holdToDeleteButton() {
    return this.page
      .getByRole('button', { name: 'Hold to delete' })
      .describe('Hold to delete button in the employee delete confirmation dialog');
  }

  employeeResultRow(employeeId: string) {
    return this.page
      .getByRole('row', { name: new RegExp(employeeId) })
      .describe(`Employee list result row for employee id ${employeeId}`);
  }

  private employeeDeleteButton(employeeId: string) {
    return this.employeeResultRow(employeeId)
      .locator('button[title="Delete"]')
      .describe(`Delete button for employee id ${employeeId} in the employee list`);
  }

  async openFromDashboard(): Promise<void> {
    await this.pimMenuItem().click();
    await this.assertEmployeeListPageIsOpen();
  }

  async openAddEmployee(): Promise<void> {
    await this.addEmployeeLink().click();
    await expect(this.page).toHaveURL(/\/web\/index\.php\/pim\/addEmployee/);
  }

  async openEmployeeList(): Promise<void> {
    await this.employeeListLink().click();
    await this.assertEmployeeListPageIsOpen();
  }

  async assertEmployeeListPageIsOpen(): Promise<void> {
    await expect(this.page).toHaveURL(/\/web\/index\.php\/pim\/viewEmployeeList/);
    await expect(this.page.getByText('Employee Information', { exact: true }).describe('Employee Information header on the employee list page')).toBeVisible();
  }

  async filterByEmployeeId(employeeId: string): Promise<void> {
    await this.employeeIdFilter().fill(employeeId);
    await expect(this.employeeIdFilter()).toHaveValue(employeeId);
  }

  async search(): Promise<void> {
    await this.searchButton().click();
  }

  async searchByEmployeeId(employeeId: string): Promise<void> {
    await this.filterByEmployeeId(employeeId);
    await this.search();
  }

  async assertSingleRecordForEmployee(employeeId: string, employeeName: string): Promise<void> {
    await expect(this.recordCountLabel()).toContainText('1 record');
    const row = this.employeeResultRow(employeeId);
    await expect(row).toContainText(employeeId);
    await expect(row).toContainText(employeeName);
  }

  async assertNoEmployeeFound(): Promise<void> {
    await expect(this.noRecordsCell()).toContainText('No Records Found');
  }

  async openDeleteDialogForEmployee(employeeId: string): Promise<void> {
    await this.employeeDeleteButton(employeeId).click();
    await expect(this.deleteDialog()).toBeVisible();
    await expect(this.cancelDeleteButton()).toBeVisible();
    await expect(this.holdToDeleteButton()).toBeVisible();
  }

  async confirmDeleteByHold(): Promise<void> {
    const holdButton = this.holdToDeleteButton();
    await holdButton.hover();
    await this.page.mouse.down();
    await this.page.waitForTimeout(2000);
    await this.page.mouse.up();
  }

  async deleteEmployeeById(employeeId: string): Promise<void> {
    await this.openDeleteDialogForEmployee(employeeId);
    await this.confirmDeleteByHold();
    await this.assertToastMessage('Successfully Deleted');
    await this.assertNoEmployeeFound();
  }

  async assertToastMessage(message: string): Promise<void> {
    await expect(this.toastContainer()).toContainText(message);
  }

  async deleteEmployeeIfPresent(employeeId: string): Promise<boolean> {
    await this.openEmployeeList();
    await this.searchByEmployeeId(employeeId);

    const hasNoRecords = await this.noRecordsCell().isVisible().catch(() => false);
    if (hasNoRecords) {
      return false;
    }

    const row = this.employeeResultRow(employeeId);
    if (!(await row.isVisible().catch(() => false))) {
      return false;
    }

    await this.deleteEmployeeById(employeeId);
    return true;
  }
}
