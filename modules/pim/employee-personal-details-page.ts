import { expect, Page } from '@playwright/test';

export class EmployeePersonalDetailsPage {
  constructor(private readonly page: Page) {}

  private personalDetailsHeading() {
    return this.page
      .getByRole('heading', { name: 'Personal Details', exact: true })
      .describe('Personal Details heading on the employee details page');
  }

  private employeeNameHeading(fullName: string) {
    return this.page
      .getByRole('heading', { name: fullName, exact: true })
      .describe(`Employee name heading for ${fullName} on the employee details page`);
  }

  private maritalStatusDropdown() {
    return this.page
      .locator('//*[count(.//input[not(@type="hidden")] | .//textarea | .//select | .//*[@tabindex and not(self::input) and not(self::textarea) and not(self::select) and not(self::button) and not(self::a)])=1][.//*[not(*)][normalize-space()="Marital Status"]]//*[@tabindex and not(self::input) and not(self::textarea) and not(self::select) and not(self::button) and not(self::a)]')
      .describe('Marital Status dropdown in the personal details section');
  }

  private personalDetailsSaveButton() {
    return this.page
      .locator('form.oxd-form').filter({ has: this.page.getByText('Marital Status', { exact: true }) })
      .getByRole('button', { name: 'Save', exact: true })
      .describe('Save button for the personal details section');
  }

  private toastContainer() {
    return this.page
      .locator('.oxd-toast-container')
      .describe('Toast container on the employee details page');
  }

  private emergencyContactsTab() {
    return this.page
      .getByRole('link', { name: 'Emergency Contacts', exact: true })
      .describe('Emergency Contacts tab on the employee details page');
  }

  private assignedEmergencyContactsSection() {
    return this.page
      .getByText('Assigned Emergency Contacts', { exact: true })
      .describe('Assigned Emergency Contacts section heading');
  }

  private noRecordsText() {
    return this.page
      .getByText('No Records Found', { exact: true })
      .describe('No Records Found state in the assigned emergency contacts list');
  }

  private addEmergencyContactButton() {
    return this.page
      .getByRole('button', { name: 'Add' })
      .describe('Add button for creating an emergency contact');
  }

  private emergencyContactFormHeading() {
    return this.page
      .getByRole('heading', { name: 'Save Emergency Contact', exact: true })
      .describe('Heading for the emergency contact create form');
  }

  private emergencyContactNameInput() {
    return this.page
      .locator('//label[normalize-space()="Name"]/../following-sibling::*//input')
      .describe('Name input in the emergency contact form');
  }

  private emergencyContactRelationshipInput() {
    return this.page
      .locator('//label[normalize-space()="Relationship"]/../following-sibling::*//input')
      .describe('Relationship input in the emergency contact form');
  }

  private emergencyContactMobileInput() {
    return this.page
      .locator('//label[normalize-space()="Mobile"]/../following-sibling::*//input')
      .describe('Mobile input in the emergency contact form');
  }

  private emergencyContactFormSaveButton() {
    return this.page
      .getByRole('button', { name: 'Save', exact: true })
      .filter({ has: this.page.locator('form').describe('Emergency contact form element') })
      .describe('Save button in the emergency contact form');
  }

  private recordCountLabel() {
    return this.page
      .locator('span.orangehrm-horizontal-padding.orangehrm-vertical-padding')
      .describe('Record count label for the assigned emergency contacts table');
  }

  emergencyContactRow(name: string) {
    return this.page
      .getByRole('row', { name: new RegExp(name) })
      .describe(`Assigned emergency contact row for ${name}`);
  }

  async assertPersonalDetailsPage(fullName: string): Promise<void> {
    await expect(this.page).toHaveURL(/\/web\/index\.php\/pim\/viewPersonalDetails\/empNumber\/\d+/);
    await expect(this.personalDetailsHeading()).toBeVisible();
    await expect(this.employeeNameHeading(fullName)).toBeVisible();
  }

  private async selectDropdownOption(dropdown: ReturnType<EmployeePersonalDetailsPage['maritalStatusDropdown']>, option: string): Promise<void> {
    await dropdown.scrollIntoViewIfNeeded();
    await dropdown.click();
    await this.page.getByRole('option', { name: option, exact: true }).describe(`Dropdown option ${option}`).click();
    await expect(dropdown).toContainText(option);
  }

  async selectMaritalStatus(status: string): Promise<void> {
    await this.selectDropdownOption(this.maritalStatusDropdown(), status);
  }

  async savePersonalDetails(): Promise<void> {
    await this.personalDetailsSaveButton().click();
    await this.assertToastMessage('Successfully Updated');
  }

  async assertToastMessage(message: string): Promise<void> {
    await expect(this.toastContainer()).toContainText(message);
  }

  async openEmergencyContacts(): Promise<void> {
    await this.emergencyContactsTab().scrollIntoViewIfNeeded();
    await this.emergencyContactsTab().click({ force: true });
    await expect(this.page).toHaveURL(/\/web\/index\.php\/pim\/viewEmergencyContacts\/empNumber\/\d+/);
    await expect(this.assignedEmergencyContactsSection()).toBeVisible();
  }

  async assertNoEmergencyContacts(): Promise<void> {
    await expect(this.noRecordsText()).toBeVisible();
  }

  async clickAddEmergencyContact(): Promise<void> {
    await this.addEmergencyContactButton().click();
  }

  async assertEmergencyContactFormVisible(): Promise<void> {
    await expect(this.emergencyContactFormHeading()).toBeVisible();
    await expect(this.page.getByText('Name', { exact: true }).describe('Name label in the emergency contact form')).toBeVisible();
    await expect(this.page.getByText('Relationship', { exact: true }).describe('Relationship label in the emergency contact form')).toBeVisible();
    await expect(this.page.getByText('Home Telephone', { exact: true }).describe('Home Telephone label in the emergency contact form')).toBeVisible();
    await expect(this.page.getByText('Mobile', { exact: true }).describe('Mobile label in the emergency contact form')).toBeVisible();
    await expect(this.page.getByText('Work Telephone', { exact: true }).describe('Work Telephone label in the emergency contact form')).toBeVisible();
  }

  async enterEmergencyContactName(name: string): Promise<void> {
    await this.emergencyContactNameInput().fill(name);
    await expect(this.emergencyContactNameInput()).toHaveValue(name);
  }

  async enterEmergencyContactRelationship(relationship: string): Promise<void> {
    await this.emergencyContactRelationshipInput().fill(relationship);
    await expect(this.emergencyContactRelationshipInput()).toHaveValue(relationship);
  }

  async enterEmergencyContactMobile(mobile: string): Promise<void> {
    await this.emergencyContactMobileInput().fill(mobile);
    await expect(this.emergencyContactMobileInput()).toHaveValue(mobile);
  }

  async saveEmergencyContact(): Promise<void> {
    await this.emergencyContactFormSaveButton().click();
    await this.assertToastMessage('Successfully Saved');
    await expect(this.recordCountLabel()).toContainText('(1) Record Found');
  }

  async assertEmergencyContactInList(name: string, relationship: string, mobile: string): Promise<void> {
    const row = this.emergencyContactRow(name);
    await expect(row).toContainText(name);
    await expect(row).toContainText(relationship);
    await expect(row).toContainText(mobile);
  }
}
