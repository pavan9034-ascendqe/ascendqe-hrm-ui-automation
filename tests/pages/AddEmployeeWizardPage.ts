import { expect, Locator, Page } from '@playwright/test';

export class AddEmployeeWizardPage {
  constructor(private readonly page: Page) {}

  private get addEmployeeLink() {
    return this.page.getByRole('link', { name: 'Add Employee', exact: true }).describe('Add Employee link in the PIM top bar');
  }

  private get basicsTab() {
    return this.page.getByRole('tab', { name: /Basics/ }).describe('Step 1 Basics tab in the Add Employee wizard');
  }

  private get personalContactTab() {
    return this.page.getByRole('tab', { name: /Personal & contact/ }).describe('Step 2 Personal and contact tab in the Add Employee wizard');
  }

  private get jobTab() {
    return this.page.getByRole('tab', { name: /3\s*Job/ }).describe('Step 3 Job tab in the Add Employee wizard');
  }

  private get accountReviewTab() {
    return this.page.getByRole('tab', { name: /4\s*Account & review/ }).describe('Step 4 Account and review tab in the Add Employee wizard');
  }

  private get firstNameInput() {
    return this.page.getByPlaceholder('First Name', { exact: true }).describe('First Name input on the Basics step of the Add Employee wizard');
  }

  private get lastNameInput() {
    return this.page.getByPlaceholder('Last Name', { exact: true }).describe('Last Name input on the Basics step of the Add Employee wizard');
  }

  private get employeeIdInput() {
    return this.page.locator('//label[normalize-space()="Employee Id"]/../following-sibling::*//input').describe('Employee Id input on the Add Employee wizard');
  }

  private get continueButton() {
    return this.page.getByRole('button', { name: 'Continue' }).describe('Continue button that advances the Add Employee wizard');
  }

  private get saveButton() {
    return this.page.getByRole('button', { name: 'Save', exact: true }).describe('Save button that submits the Add Employee wizard');
  }

  private get joinedDateInput() {
    return this.page.getByPlaceholder('yyyy-mm-dd', { exact: true }).describe('Joined Date input on the Job step of the Add Employee wizard');
  }

  private get reviewPanel() {
    return this.page.getByText('Create Login Details', { exact: true }).describe('Review section header on the Account and review step');
  }

  openFieldDropdown(label: 'Job Title' | 'Employment Status'): Locator {
    return this.page
      .locator(`//*[count(.//input[not(@type="hidden")] | .//textarea | .//select | .//*[@tabindex and not(self::input) and not(self::textarea) and not(self::select) and not(self::button) and not(self::a)])=1][.//*[not(*)][normalize-space()="${label}"]]//*[@tabindex and not(self::input) and not(self::textarea) and not(self::select) and not(self::button) and not(self::a)]`)
      .describe(`${label} dropdown on the Job step of the Add Employee wizard`);
  }

  requiredMessageForField(field: 'First Name' | 'Last Name' | 'Joined Date' | 'Job Title' | 'Employment Status'): Locator {
    switch (field) {
      case 'First Name':
        return this.page
          .locator('form[role="tabpanel"] > div:nth-of-type(1) > div:nth-of-type(2) > div > div:nth-of-type(1) > div > div > div:nth-of-type(2) > div:nth-of-type(1) > span')
          .describe('Required validation message under First Name on the Basics step');
      case 'Last Name':
        return this.page
          .locator('form[role="tabpanel"] > div:nth-of-type(1) > div:nth-of-type(2) > div > div:nth-of-type(1) > div > div > div:nth-of-type(2) > div:nth-of-type(3) > span')
          .describe('Required validation message under Last Name on the Basics step');
      case 'Joined Date':
        return this.page
          .locator('form[role="tabpanel"] > div:nth-of-type(1) > div > div:nth-of-type(1) > div > span')
          .describe('Required validation message for Joined Date on the Job step');
      case 'Job Title':
        return this.page
          .locator('form[role="tabpanel"] > div:nth-of-type(1) > div > div:nth-of-type(2) > div > span')
          .describe('Required validation message for Job Title on the Job step');
      case 'Employment Status':
        return this.page
          .locator('form[role="tabpanel"] > div:nth-of-type(1) > div > div:nth-of-type(3) > div > span')
          .describe('Required validation message for Employment Status on the Job step');
    }
  }

  duplicateEmployeeIdMessage(): Locator {
    return this.page.getByText('Employee Id already exists', { exact: true }).describe('Duplicate Employee Id validation message on the Basics step');
  }

  async open(): Promise<void> {
    await this.addEmployeeLink.click();
    await expect(this.page).toHaveURL(/\/web\/index\.php\/pim\/addEmployee/);
  }

  async expectBasicsStepOpenWithAutoFilledEmployeeId(): Promise<void> {
    await expect(this.basicsTab).toContainText('Basics');
    await expect(this.employeeIdInput).not.toHaveValue('');
  }

  async continue(): Promise<void> {
    await this.continueButton.click();
  }

  async fillFirstName(value: string): Promise<void> {
    await this.firstNameInput.fill(value);
    await expect(this.firstNameInput).toHaveValue(value);
  }

  async fillLastName(value: string): Promise<void> {
    await this.lastNameInput.fill(value);
    await expect(this.lastNameInput).toHaveValue(value);
  }

  async fillEmployeeId(value: string): Promise<void> {
    await this.employeeIdInput.fill(value);
    await expect(this.employeeIdInput).toHaveValue(value);
  }

  async expectStep2PersonalContactOpen(): Promise<void> {
    await expect(this.personalContactTab).toContainText('In progress');
    await expect(this.basicsTab).toContainText('Complete');
  }

  async expectStep3JobOpen(): Promise<void> {
    await expect(this.jobTab).toContainText('In progress');
  }

  async fillJoinedDate(value: string): Promise<void> {
    await this.joinedDateInput.fill(value);
    await expect(this.joinedDateInput).toHaveValue(value);
  }

  async selectDropdownOption(label: 'Job Title' | 'Employment Status', option: string): Promise<void> {
    const dropdown = this.openFieldDropdown(label);
    await dropdown.click();
    await this.page.getByRole('option', { name: option, exact: true }).describe(`${option} option in the ${label} dropdown`).click();
    await expect(dropdown).toContainText(option);
  }

  async expectReviewDetails(name: string, employeeId: string, jobTitle: string): Promise<void> {
    await expect(this.accountReviewTab).toContainText('In progress');
    await expect(this.reviewPanel).toBeVisible();

    const reviewSection = this.reviewPanel.locator('..').describe('Review summary section on the Account and review step');
    await expect(reviewSection.getByText(name, { exact: false }).describe('Review summary value for employee name on the Account and review step')).toBeVisible();
    await expect(reviewSection.getByText(employeeId, { exact: false }).describe('Review summary value for employee id on the Account and review step')).toBeVisible();
    await expect(reviewSection.getByText(jobTitle, { exact: false }).describe('Review summary value for job title on the Account and review step')).toBeVisible();
  }

  async save(): Promise<void> {
    await this.saveButton.click();
  }
}
