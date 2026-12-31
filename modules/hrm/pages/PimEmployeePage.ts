import { expect, type Locator, type Page } from '@playwright/test';

export class PimEmployeePage {
  constructor(private readonly page: Page) {}

  private pimMenuItem() {
    return this.page.getByRole('menuitem', { name: 'PIM', exact: true }).describe('PIM top menu item that opens the Employee List page');
  }

  private addEmployeeLink() {
    return this.page.getByRole('link', { name: 'Add Employee', exact: true }).describe('Add Employee top-bar link on the PIM pages');
  }

  private employeeListLink() {
    return this.page.getByRole('link', { name: 'Employee List', exact: true }).describe('Employee List top-bar link on the PIM pages');
  }

  private employeeIdFilterInput() {
    return this.page.locator('//label[normalize-space()="Employee Id"]/../following-sibling::*//input').describe('Employee Id filter input on the PIM Employee List page');
  }

  private searchButton() {
    return this.page.getByRole('button', { name: 'Search', exact: true }).describe('Search button in the Employee Information filter section');
  }

  private recordCountLabel() {
    return this.page.locator('//div[normalize-space(.)="1 record" or normalize-space(.)="0 records"]').first().describe('Record count summary above the Employee List results grid');
  }

  private employeeListPageMarker() {
    return this.page.getByRole('link', { name: 'Employee List', exact: true }).describe('Employee List navigation link used as a marker that the PIM Employee List page is open');
  }

  private deleteDialog() {
    return this.page.getByRole('dialog', { name: 'Are you Sure?', exact: true }).describe('Delete confirmation dialog for removing an employee from the Employee List');
  }

  private cancelDeleteButton() {
    return this.page.getByRole('button', { name: 'No, Cancel', exact: true }).describe('Cancel button in the employee delete confirmation dialog');
  }

  private holdToDeleteButton() {
    return this.page.getByRole('button', { name: 'Hold to delete', exact: true }).describe('Hold to delete button in the employee delete confirmation dialog');
  }

  private successToast() {
    return this.page.getByText('Successfully Deleted', { exact: true }).describe('Success toast text shown after an employee is deleted');
  }

  private noRecordsText() {
    return this.page.getByText('No records found', { exact: true }).describe('No records found text in the Employee List results grid');
  }

  private resultRowForEmployee(employeeId: string, fullName: string, jobTitle: string, employmentStatus: string) {
    return this.page.getByRole('row').filter({ hasText: employeeId }).filter({ hasText: fullName }).filter({ hasText: jobTitle }).filter({ hasText: employmentStatus }).describe('Employee List result row for the created employee record');
  }

  private deleteButtonForEmployeeRow(employeeId: string, fullName: string): Locator {
    return this.page.getByRole('row').filter({ hasText: employeeId }).filter({ hasText: fullName }).locator('button[title="Delete"]').describe('Delete button for the target employee row in the Employee List results grid');
  }

  async openPimFromDashboard(): Promise<void> {
    await this.pimMenuItem().click();
    await expect(this.page).toHaveURL(/\/web\/index\.php\/pim\/viewEmployeeList$/);
    await this.assertEmployeeListPageOpen();
  }

  async assertEmployeeListPageOpen(): Promise<void> {
    await expect(this.page).toHaveURL(/\/web\/index\.php\/pim\/viewEmployeeList$/);
    await expect(this.employeeListPageMarker()).toBeVisible();
  }

  async openAddEmployeeWizard(): Promise<void> {
    await this.addEmployeeLink().click();
    await expect(this.page).toHaveURL(/\/web\/index\.php\/pim\/addEmployee$/);
  }

  async openEmployeeListFromPersonalDetails(): Promise<void> {
    await this.employeeListLink().click();
    await expect(this.page).toHaveURL(/\/web\/index\.php\/pim\/viewEmployeeList$/);
    await this.assertEmployeeListPageOpen();
  }

  async searchByEmployeeId(employeeId: string): Promise<void> {
    await this.employeeIdFilterInput().fill(employeeId);
    await expect(this.employeeIdFilterInput()).toHaveValue(employeeId);
    await this.searchButton().click();
  }

  async assertSingleRecordResult(employeeId: string, fullName: string, jobTitle: string, employmentStatus: string): Promise<void> {
    await expect(this.recordCountLabel()).toHaveText('1 record');
    await expect(this.resultRowForEmployee(employeeId, fullName, jobTitle, employmentStatus)).toBeVisible();
  }

  async openDeleteConfirmationForEmployee(employeeId: string, fullName: string): Promise<void> {
    await this.deleteButtonForEmployeeRow(employeeId, fullName).click();
    await expect(this.deleteDialog()).toBeVisible();
  }

  async assertDeleteDialog(): Promise<void> {
    await expect(this.deleteDialog()).toBeVisible();
    await expect(this.cancelDeleteButton()).toBeVisible();
    await expect(this.holdToDeleteButton()).toBeVisible();
  }

  async confirmDeletionByHolding(): Promise<void> {
    await this.holdToDeleteButton().hover();
    await this.page.mouse.down();
    await this.page.waitForTimeout(2000);
    await this.page.mouse.up();
    await expect(this.successToast()).toBeVisible();
  }

  async assertZeroRecordsAfterSearch(): Promise<void> {
    await this.searchButton().click();
    await expect(this.recordCountLabel()).toHaveText('0 records');
    await expect(this.noRecordsText()).toBeVisible();
  }

  async deleteEmployeeIfPresent(employeeId: string, fullName: string): Promise<void> {
    await this.assertEmployeeListPageOpen();
    await this.searchByEmployeeId(employeeId);
    const countText = await this.recordCountLabel().textContent();
    if (countText?.trim() !== '1 record') {
      return;
    }
    const deleteButton = this.deleteButtonForEmployeeRow(employeeId, fullName);
    if (!(await deleteButton.isVisible())) {
      return;
    }
    await deleteButton.click();
    await expect(this.deleteDialog()).toBeVisible();
    await this.confirmDeletionByHolding();
    await expect(this.recordCountLabel()).toHaveText('0 records');
  }
}
