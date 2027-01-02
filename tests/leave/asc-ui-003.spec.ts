import { expect, test } from '@playwright/test';

test.describe('Leave - Add Casual Leave Entitlement', () => {
  test('Admin can add a Casual Leave entitlement for an employee and delete the employee afterwards', async ({ page, baseURL }) => {
    const adminUsername = process.env.ADMIN_USERNAME;
    const adminPassword = process.env.ADMIN_PASSWORD;

    if (!baseURL) {
      throw new Error('BASE_URL environment variable is required.');
    }

    if (!adminUsername) {
      throw new Error('ADMIN_USERNAME environment variable is required.');
    }

    if (!adminPassword) {
      throw new Error('ADMIN_PASSWORD environment variable is required.');
    }

    const employee = {
      firstName: 'Kiran',
      lastName: 'Rao',
      id: 'AQE3003',
      joinedDate: '2026-12-01',
      jobTitle: 'Consultant',
      employmentStatus: 'Enable',
      leaveType: 'Casual Leave',
      entitlement: '5',
    };
    const employeeName = `${employee.firstName} ${employee.lastName}`;

    const usernameInput = page.getByPlaceholder('Username', { exact: true }).describe('Username input on the login page');
    const passwordInput = page.getByPlaceholder('Password', { exact: true }).describe('Password input on the login page');
    const loginButton = page.getByRole('button', { name: 'Login', exact: true }).describe('Login button that submits admin credentials');
    const pimMenuItem = page.getByRole('menuitem', { name: 'PIM', exact: true }).describe('PIM top navigation menu item');
    const leaveMenuItem = page.getByRole('menuitem', { name: 'Leave', exact: true }).describe('Leave top navigation menu item');
    const addEmployeeLink = page.getByRole('link', { name: 'Add Employee', exact: true }).describe('Add Employee link in the PIM top bar');
    const continueButton = page.getByRole('button', { name: 'Continue' }).describe('Continue button in the employee creation wizard');
    const saveButton = page.getByRole('button', { name: 'Save', exact: true }).describe('Save button for the current form or wizard step');
    const firstNameInput = page.getByPlaceholder('First Name', { exact: true }).describe('First Name input on the Add Employee wizard');
    const lastNameInput = page.getByPlaceholder('Last Name', { exact: true }).describe('Last Name input on the Add Employee wizard');
    const addEmployeeIdInput = page.locator('//label[normalize-space()="Employee Id"]/../following-sibling::*//input').describe('Employee Id input on the Add Employee wizard');
    const joinedDateInput = page.getByPlaceholder('yyyy-mm-dd', { exact: true }).describe('Joined Date input on the Job step of the employee wizard');
    const stepOneTab = page.getByRole('tab', { name: '1 Basics In progress', exact: true }).describe('Selected wizard tab for step 1 Basics');
    const stepTwoTab = page.getByRole('tab', { name: '2 Personal & contact In progress', exact: true }).describe('Selected wizard tab for step 2 Personal & contact');
    const stepThreeTab = page.getByRole('tab', { name: '3 Job In progress', exact: true }).describe('Selected wizard tab for step 3 Job');
    const stepFourTab = page.getByRole('tab', { name: '4 Account & review In progress', exact: true }).describe('Selected wizard tab for step 4 Account & review');
    const entitlementsMenuTrigger = page.getByText('Entitlements', { exact: true }).describe('Entitlements top bar trigger in Leave');
    const entitlementsMenu = page.getByRole('menu').describe('Entitlements dropdown menu in Leave');
    const addEntitlementsMenuItem = page.getByRole('menuitem', { name: 'Add Entitlements', exact: true }).describe('Add Entitlements option in the Leave entitlements menu');
    const employeeNameInput = page.getByPlaceholder('Type for hints...', { exact: true }).describe('Employee Name autocomplete input on the Add Leave Entitlement form');
    const leaveTypeDropdown = page.locator('//*[count(.//input[not(@type="hidden")] | .//textarea | .//select | .//*[@tabindex and not(self::input) and not(self::textarea) and not(self::select) and not(self::button) and not(self::a)])=1][.//*[not(*)][normalize-space()="Leave Type"]]//*[@tabindex and not(self::input) and not(self::textarea) and not(self::select) and not(self::button) and not(self::a)]').describe('Leave Type dropdown on the Add Leave Entitlement form');
    const entitlementInput = page.locator('//label[normalize-space()="Entitlement"]/../following-sibling::*//input').describe('Entitlement input on the Add Leave Entitlement form');
    const confirmButton = page.getByRole('button', { name: 'Confirm', exact: true }).describe('Confirm button in the Updating Entitlement dialog');
    const employeeListFilterIdInput = page.locator('//label[normalize-space()="Employee Id"]/../following-sibling::*//input').describe('Employee Id filter input on the Employee List page');
    const searchButton = page.getByRole('button', { name: 'Search' }).describe('Search button in the Employee List filter form');
    const deleteButton = page.getByTitle('Delete', { exact: true }).describe('Delete button for the filtered employee row');
    const deleteDialog = page.getByRole('dialog', { name: 'Are you Sure?', exact: true }).describe('Delete confirmation dialog for removing an employee');
    const holdToDeleteButton = page.getByRole('button', { name: 'Hold to delete', exact: true }).describe('Hold to delete confirmation button in the employee delete dialog');

    await test.step('Log in and open the PIM employee list', async () => {
      await page.goto(`${baseURL}/web/index.php/auth/login`);
      await expect(usernameInput).toBeVisible();
      await usernameInput.fill(adminUsername);
      await expect(usernameInput).toHaveValue(adminUsername);
      await passwordInput.fill(adminPassword);
      await expect(passwordInput).toHaveValue(adminPassword);
      await loginButton.click();
      await expect(page).toHaveURL(/\/web\/index\.php\/dashboard\/index$/);

      await pimMenuItem.click();
      await expect(page).toHaveURL(/\/web\/index\.php\/pim\/viewEmployeeList$/);
    });

    await test.step('Create the employee through the Add Employee wizard', async () => {
      await addEmployeeLink.click();
      await expect(page).toHaveURL(/\/web\/index\.php\/pim\/addEmployee$/);
      await expect(stepOneTab).toBeVisible();

      await firstNameInput.fill(employee.firstName);
      await expect(firstNameInput).toHaveValue(employee.firstName);
      await lastNameInput.fill(employee.lastName);
      await expect(lastNameInput).toHaveValue(employee.lastName);
      await addEmployeeIdInput.fill(employee.id);
      await expect(addEmployeeIdInput).toHaveValue(employee.id);
      await expect(page.getByText('Invalid', { exact: true })).toHaveCount(0);

      await continueButton.click();
      await expect(stepTwoTab).toBeVisible();
      await continueButton.click();
      await expect(stepThreeTab).toBeVisible();

      await joinedDateInput.click();
      await page.getByText('December2026', { exact: true }).click();
      await page.getByText('1', { exact: true }).click();
      await expect(joinedDateInput).toHaveValue(employee.joinedDate);

      await leaveTypeDropdown.page().locator('//*[count(.//input[not(@type="hidden")] | .//textarea | .//select | .//*[@tabindex and not(self::input) and not(self::textarea) and not(self::select) and not(self::button) and not(self::a)])=1][.//*[not(*)][normalize-space()="Job Title"]]//*[@tabindex and not(self::input) and not(self::textarea) and not(self::select) and not(self::button) and not(self::a)]').describe('Job Title dropdown on the Job step of the employee wizard').click();
      await page.getByRole('option', { name: employee.jobTitle, exact: true }).describe('Consultant option in the Job Title dropdown').click();
      await expect(page.getByText(employee.jobTitle, { exact: true }).describe('Selected Job Title value on the employee wizard')).toBeVisible();

      await page.locator('//*[count(.//input[not(@type="hidden")] | .//textarea | .//select | .//*[@tabindex and not(self::input) and not(self::textarea) and not(self::select) and not(self::button) and not(self::a)])=1][.//*[not(*)][normalize-space()="Employment Status"]]//*[@tabindex and not(self::input) and not(self::textarea) and not(self::select) and not(self::button) and not(self::a)]').describe('Employment Status dropdown on the Job step of the employee wizard').click();
      await page.getByRole('option', { name: employee.employmentStatus, exact: true }).describe('Enable option in the Employment Status dropdown').click();
      await expect(page.getByText(employee.employmentStatus, { exact: true }).describe('Selected Employment Status value on the employee wizard')).toBeVisible();

      await continueButton.click();
      await expect(stepFourTab).toBeVisible();
      await expect(page.getByText('Name').describe('Name label on the employee review step')).toBeVisible();
      await expect(page.getByText(employeeName, { exact: true }).describe('Employee full name on the Account & review step')).toBeVisible();
      await expect(page.getByText('Employee ID').describe('Employee ID label on the employee review step')).toBeVisible();
      await expect(page.getByText(employee.id, { exact: true }).describe('Employee ID value on the Account & review step')).toBeVisible();

      await saveButton.click();
      await expect(page).toHaveURL(/\/web\/index\.php\/pim\/viewPersonalDetails\/empNumber\/\d+$/);
      await expect(page.getByText(employeeName, { exact: true }).describe('Employee name on the Personal Details page after saving')).toBeVisible();
    });

    await test.step('Add the casual leave entitlement and confirm the update dialog', async () => {
      await leaveMenuItem.click();
      await expect(page).toHaveURL(/\/web\/index\.php\/leave\/viewLeaveList$/);

      await entitlementsMenuTrigger.click();
      await expect(entitlementsMenu).toContainText('Add Entitlements');
      await expect(entitlementsMenu).toContainText('Employee Entitlements');
      await expect(entitlementsMenu).toContainText('My Entitlements');

      await addEntitlementsMenuItem.click();
      await expect(page).toHaveURL(/\/web\/index\.php\/leave\/addLeaveEntitlement$/);
      await expect(page.getByText('Add Leave Entitlement', { exact: true }).describe('Add Leave Entitlement page title')).toBeVisible();
      await expect(page.getByText('Leave Period', { exact: false }).describe('Leave Period label on the Add Leave Entitlement form')).toBeVisible();
      await expect(page.locator('text=/\\d{4}-\\d{2}-\\d{2} - \\d{4}-\\d{2}-\\d{2}/').first().describe('Current leave period value on the Add Leave Entitlement form')).toBeVisible();

      await employeeNameInput.fill(employeeName);
      await expect(employeeNameInput).toHaveValue(employeeName);
      await page.getByRole('option', { name: employeeName, exact: true }).describe('Employee suggestion matching the created employee on the Add Leave Entitlement form').click();
      await expect(employeeNameInput).toHaveValue(employeeName);

      await leaveTypeDropdown.click();
      await page.getByRole('option', { name: employee.leaveType, exact: true }).describe('Casual Leave option in the Leave Type dropdown').click();
      await expect(page.getByText(employee.leaveType, { exact: true }).describe('Selected Leave Type value on the Add Leave Entitlement form')).toBeVisible();

      await entitlementInput.fill(employee.entitlement);
      await expect(entitlementInput).toHaveValue(employee.entitlement);

      await saveButton.click();
      await expect(page.getByText('Updating Entitlement', { exact: true }).describe('Updating Entitlement dialog title')).toBeVisible();
      await expect(page.getByText('Existing Entitlement value 0.00 will be updated to 5.00', { exact: true }).describe('Entitlement update confirmation message showing old and new values')).toBeVisible();

      await confirmButton.click();
      await expect(page).toHaveURL(/\/web\/index\.php\/leave\/viewLeaveEntitlements\?/);
      await expect(page.getByText('Total 5.00 Day(s)', { exact: true }).describe('Total entitlement text on the Leave Entitlements results page')).toBeVisible();
      await expect(page.getByText('Casual Leave', { exact: true }).describe('Casual Leave row value on the Leave Entitlements results page')).toBeVisible();
      await expect(page.getByText('Added', { exact: true }).describe('Added entitlement type on the Leave Entitlements results page')).toBeVisible();
      await expect(page.getByText('5', { exact: true }).describe('Entitlement days value in the Casual Leave row')).toBeVisible();
    });

    await test.step('Search for and delete the created employee', async () => {
      await pimMenuItem.click();
      await expect(page).toHaveURL(/\/web\/index\.php\/pim\/viewEmployeeList$/);

      await employeeListFilterIdInput.fill(employee.id);
      await searchButton.click();

      await expect(page.getByText('1 record', { exact: true }).describe('Employee search result count showing a single record')).toBeVisible();
      await expect(page.getByText(employeeName, { exact: true }).describe('Created employee row in the Employee List results')).toBeVisible();

      await deleteButton.click();
      await expect(deleteDialog).toBeVisible();
      await expect(deleteDialog).toContainText('No, Cancel');
      await expect(deleteDialog).toContainText('Hold to delete');

      await holdToDeleteButton.hover();
      await page.mouse.down();
      await page.waitForTimeout(2000);
      await page.mouse.up();

      await expect(page.getByText('Successfully Deleted', { exact: true }).describe('Success toast after deleting the created employee')).toBeVisible();
    });
  });
});
