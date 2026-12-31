import { expect, type Locator, type Page } from '@playwright/test';

export class AddEmployeeWizardPage {
  constructor(private readonly page: Page) {}

  private continueButton() {
    return this.page.getByRole('button', { name: 'Continue' }).describe('Continue button used to advance the Add Employee wizard');
  }

  private saveButton() {
    return this.page.getByRole('button', { name: 'Save', exact: true }).describe('Save button that submits the Add Employee wizard review step');
  }

  private firstNameInput() {
    return this.page.getByPlaceholder('First Name', { exact: true }).describe('First Name input in Add Employee wizard step 1 Basics');
  }

  private lastNameInput() {
    return this.page.getByPlaceholder('Last Name', { exact: true }).describe('Last Name input in Add Employee wizard step 1 Basics');
  }

  private employeeIdInput() {
    return this.page.locator('//label[normalize-space()="Employee Id"]/../following-sibling::*//input').describe('Employee Id input in the Add Employee wizard');
  }

  private joinedDateInput() {
    return this.page.getByPlaceholder('yyyy-mm-dd', { exact: true }).describe('Joined Date input in Add Employee wizard step 3 Job');
  }

  private jobTitleDropdown() {
    return this.page.locator('//*[count(.//input[not(@type="hidden")] | .//textarea | .//select | .//*[@tabindex and not(self::input) and not(self::textarea) and not(self::select) and not(self::button) and not(self::a)])=1][.//*[not(*)][normalize-space()="Job Title"]]//*[@tabindex and not(self::input) and not(self::textarea) and not(self::select) and not(self::button) and not(self::a)]').describe('Job Title dropdown in Add Employee wizard step 3 Job');
  }

  private employmentStatusDropdown() {
    return this.page.locator('//*[count(.//input[not(@type="hidden")] | .//textarea | .//select | .//*[@tabindex and not(self::input) and not(self::textarea) and not(self::select) and not(self::button) and not(self::a)])=1][.//*[not(*)][normalize-space()="Employment Status"]]//*[@tabindex and not(self::input) and not(self::textarea) and not(self::select) and not(self::button) and not(self::a)]').describe('Employment Status dropdown in Add Employee wizard step 3 Job');
  }

  private onboardingSteps() {
    return this.page.getByRole('tablist', { name: 'Onboarding steps', exact: true }).describe('Onboarding steps list that shows wizard progress in Add Employee');
  }

  private requiredUnderFirstName() {
    return this.page.locator('form[role="tabpanel"] > div:nth-of-type(1) > div:nth-of-type(2) > div > div:nth-of-type(1) > div > div > div:nth-of-type(2) > div:nth-of-type(1)').describe('Required validation under the First Name field in Add Employee step 1');
  }

  private requiredUnderLastName() {
    return this.page.locator('form[role="tabpanel"] > div:nth-of-type(1) > div:nth-of-type(2) > div > div:nth-of-type(1) > div > div > div:nth-of-type(2) > div:nth-of-type(3) > span').describe('Required validation under the Last Name field in Add Employee step 1');
  }

  private requiredUnderJoinedDate() {
    return this.page.locator('form[role="tabpanel"] > div:nth-of-type(1) > div > div:nth-of-type(1) > div > span').describe('Required validation under the Joined Date field in Add Employee step 3');
  }

  private requiredUnderJobTitle() {
    return this.page.locator('form[role="tabpanel"] > div:nth-of-type(1) > div > div:nth-of-type(2) > div > span').describe('Required validation under the Job Title field in Add Employee step 3');
  }

  private requiredUnderEmploymentStatus() {
    return this.page.locator('form[role="tabpanel"] > div:nth-of-type(1) > div > div:nth-of-type(3) > div > span').describe('Required validation under the Employment Status field in Add Employee step 3');
  }

  private reviewContainer() {
    return this.page.locator('body').describe('Account and review content area in the Add Employee wizard');
  }

  private personalDetailsHeading(name: string) {
    return this.page.getByRole('heading', { name, exact: true }).describe('Employee heading on the Personal Details page after saving a new employee');
  }

  async assertStepOneOpenWithAutofilledEmployeeId(): Promise<void> {
    await expect(this.page).toHaveURL(/\/web\/index\.php\/pim\/addEmployee$/);
    await expect(this.onboardingSteps()).toContainText('Basics');
    await expect(this.employeeIdInput()).not.toHaveValue('');
  }

  async continueFromStepOneExpectingRequiredMessages(): Promise<void> {
    await this.continueButton().click();
    await expect(this.requiredUnderFirstName()).toBeVisible();
    await expect(this.requiredUnderLastName()).toBeVisible();
  }

  async enterFirstName(firstName: string): Promise<void> {
    await this.firstNameInput().fill(firstName);
    await expect(this.firstNameInput()).toHaveValue(firstName);
  }

  async enterLastName(lastName: string): Promise<void> {
    await this.lastNameInput().fill(lastName);
    await expect(this.lastNameInput()).toHaveValue(lastName);
  }

  async replaceEmployeeId(employeeId: string): Promise<void> {
    await this.employeeIdInput().fill(employeeId);
    await expect(this.employeeIdInput()).toHaveValue(employeeId);
  }

  async assertDuplicateEmployeeIdValidation(): Promise<void> {
    await expect(this.page.getByText('Employee Id already exists', { exact: true }).describe('Duplicate Employee Id validation message in Add Employee step 1')).toBeVisible();
  }

  async assertDuplicateEmployeeIdValidationCleared(): Promise<void> {
    await expect(this.page.getByText('Employee Id already exists', { exact: true }).describe('Duplicate Employee Id validation message in Add Employee step 1')).toBeHidden();
  }

  async continueToPersonalAndContactStep(): Promise<void> {
    await this.continueButton().click();
    await expect(this.onboardingSteps()).toContainText('Basics');
    await expect(this.onboardingSteps()).toContainText('Complete');
    await expect(this.onboardingSteps()).toContainText('Personal & contact');
    await expect(this.page.getByRole('tab', { name: '2 Personal & contact In progress' }).describe('Selected Personal & contact wizard step in Add Employee')).toBeVisible();
  }

  async continueToJobStep(): Promise<void> {
    await this.continueButton().click();
    await expect(this.page.getByRole('tab', { name: '3 Job In progress' }).describe('Selected Job wizard step in Add Employee')).toBeVisible();
  }

  async continueFromJobExpectingRequiredMessages(): Promise<void> {
    await this.continueButton().click();
    await expect(this.requiredUnderJoinedDate()).toBeVisible();
    await expect(this.requiredUnderJobTitle()).toBeVisible();
    await expect(this.requiredUnderEmploymentStatus()).toBeVisible();
  }

  async enterJoinedDate(joinedDate: string): Promise<void> {
    await this.joinedDateInput().fill(joinedDate);
    await expect(this.joinedDateInput()).toHaveValue(joinedDate);
  }

  private dropdownOption(optionName: string): Locator {
    return this.page.getByRole('option', { name: optionName }).describe(`Dropdown option ${optionName} in Add Employee wizard`);
  }

  async selectJobTitle(jobTitle: string): Promise<void> {
    await this.jobTitleDropdown().click();
    await this.dropdownOption(jobTitle).click();
    await expect(this.jobTitleDropdown()).toContainText(jobTitle);
  }

  async selectEmploymentStatus(status: string): Promise<void> {
    await this.employmentStatusDropdown().click();
    await this.dropdownOption(status).click();
    await expect(this.employmentStatusDropdown()).toContainText(status);
  }

  async continueToAccountReviewStepAndAssertSummary(fullName: string, employeeId: string, jobTitle: string): Promise<void> {
    await this.continueButton().click();
    await expect(this.reviewContainer()).toContainText('4 Account & review');
    await expect(this.reviewContainer()).toContainText(fullName);
    await expect(this.reviewContainer()).toContainText(employeeId);
    await expect(this.reviewContainer()).toContainText(jobTitle);
  }

  async saveAndAssertPersonalDetailsPage(fullName: string): Promise<void> {
    await this.saveButton().click();
    await expect(this.page).toHaveURL(/\/web\/index\.php\/pim\/viewPersonalDetails\/empNumber\/\d+$/);
    await expect(this.personalDetailsHeading(fullName)).toBeVisible();
    await expect(this.page.getByText('Personal Details', { exact: true }).describe('Personal Details tab heading on the employee details page')).toBeVisible();
  }
}
