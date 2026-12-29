import { expect, Page } from '@playwright/test';

export class AddEmployeePage {
  constructor(private readonly page: Page) {}

  private wizardStep(stepName: string) {
    return this.page
      .getByRole('tab', { name: new RegExp(stepName) })
      .describe(`Selected add employee wizard step for ${stepName}`);
  }

  private firstNameInput() {
    return this.page
      .getByPlaceholder('First Name', { exact: true })
      .describe('First Name input on the add employee basics step');
  }

  private lastNameInput() {
    return this.page
      .getByPlaceholder('Last Name', { exact: true })
      .describe('Last Name input on the add employee basics step');
  }

  private employeeIdInput() {
    return this.page
      .locator('//label[normalize-space()="Employee Id"]/../following-sibling::*//input')
      .describe('Employee Id input on the add employee basics step');
  }

  private joinedDateInput() {
    return this.page
      .getByPlaceholder('yyyy-mm-dd', { exact: true })
      .describe('Joined Date input on the add employee job step');
  }

  private jobTitleDropdown() {
    return this.page
      .locator('//*[count(.//input[not(@type="hidden")] | .//textarea | .//select | .//*[@tabindex and not(self::input) and not(self::textarea) and not(self::select) and not(self::button) and not(self::a)])=1][.//*[not(*)][normalize-space()="Job Title"]]//*[@tabindex and not(self::input) and not(self::textarea) and not(self::select) and not(self::button) and not(self::a)]')
      .describe('Job Title dropdown on the add employee job step');
  }

  private employmentStatusDropdown() {
    return this.page
      .locator('//*[count(.//input[not(@type="hidden")] | .//textarea | .//select | .//*[@tabindex and not(self::input) and not(self::textarea) and not(self::select) and not(self::button) and not(self::a)])=1][.//*[not(*)][normalize-space()="Employment Status"]]//*[@tabindex and not(self::input) and not(self::textarea) and not(self::select) and not(self::button) and not(self::a)]')
      .describe('Employment Status dropdown on the add employee job step');
  }

  private continueButton() {
    return this.page
      .getByRole('button', { name: 'Continue' })
      .describe('Continue button in the add employee wizard');
  }

  private saveButton() {
    return this.page
      .getByRole('button', { name: 'Save', exact: true })
      .describe('Save button on the add employee review step');
  }

  async assertBasicsStep(): Promise<void> {
    await expect(this.page).toHaveURL(/\/web\/index\.php\/pim\/addEmployee/);
    await expect(this.wizardStep('Basics')).toBeVisible();
    await expect(this.wizardStep('Basics')).toHaveAttribute('aria-selected', 'true');
  }

  async enterFirstName(firstName: string): Promise<void> {
    await this.firstNameInput().fill(firstName);
    await expect(this.firstNameInput()).toHaveValue(firstName);
  }

  async enterLastName(lastName: string): Promise<void> {
    await this.lastNameInput().fill(lastName);
    await expect(this.lastNameInput()).toHaveValue(lastName);
  }

  async enterEmployeeId(employeeId: string): Promise<void> {
    await this.employeeIdInput().fill(employeeId);
    await expect(this.employeeIdInput()).toHaveValue(employeeId);
    await expect(this.page.getByText('Already exists', { exact: true }).describe('Employee Id duplicate validation message')).toHaveCount(0);
  }

  async continueToPersonalAndContact(): Promise<void> {
    await this.continueButton().click();
    await expect(this.wizardStep('Personal & contact')).toBeVisible();
    await expect(this.wizardStep('Personal & contact')).toHaveAttribute('aria-selected', 'true');
  }

  async continueToJob(): Promise<void> {
    await this.continueButton().click();
    await expect(this.wizardStep('Job')).toBeVisible();
    await expect(this.wizardStep('Job')).toHaveAttribute('aria-selected', 'true');
  }

  async enterJoinedDate(joinedDate: string): Promise<void> {
    await this.joinedDateInput().fill(joinedDate);
    await this.joinedDateInput().press('Tab');
    await expect(this.joinedDateInput()).toHaveValue(joinedDate);
  }

  private async selectDropdownOption(dropdown: ReturnType<AddEmployeePage['jobTitleDropdown']>, option: string): Promise<void> {
    await dropdown.click();
    await this.page.getByRole('option', { name: option, exact: true }).describe(`Dropdown option ${option}`).click();
    await expect(dropdown).toContainText(option);
  }

  async selectJobTitle(jobTitle: string): Promise<void> {
    await this.selectDropdownOption(this.jobTitleDropdown(), jobTitle);
  }

  async selectEmploymentStatus(status: string): Promise<void> {
    await this.selectDropdownOption(this.employmentStatusDropdown(), status);
  }

  async continueToAccountAndReview(): Promise<void> {
    await this.continueButton().click();
    await expect(this.wizardStep('Account & review')).toBeVisible();
    await expect(this.wizardStep('Account & review')).toHaveAttribute('aria-selected', 'true');
  }

  async assertReviewSummary(fullName: string, employeeId: string): Promise<void> {
    await expect(this.page.getByText(fullName, { exact: true }).describe('Review summary employee full name')).toBeVisible();
    await expect(this.page.getByText(employeeId, { exact: true }).describe('Review summary employee id')).toBeVisible();
  }

  async save(): Promise<void> {
    await this.saveButton().click();
  }
}
