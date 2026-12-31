import { test } from '@playwright/test';

import { AddEmployeeWizardPage } from '../../../modules/hrm/pages/AddEmployeeWizardPage';
import { LoginPage } from '../../../modules/hrm/pages/LoginPage';
import { PimEmployeePage } from '../../../modules/hrm/pages/PimEmployeePage';

const adminUsername = process.env.ADMIN_USERNAME;
const adminPassword = process.env.ADMIN_PASSWORD;

if (!adminUsername) {
  throw new Error('ADMIN_USERNAME environment variable is required.');
}

if (!adminPassword) {
  throw new Error('ADMIN_PASSWORD environment variable is required.');
}

const employeeData = {
  firstName: 'Ravi',
  lastName: 'Kumar',
  duplicateEmployeeId: '0001',
  employeeId: 'AQE3001',
  joinedDate: '2026-12-01',
  jobTitle: 'Consultant',
  employmentStatus: 'Enable',
};

const fullName = `${employeeData.firstName} ${employeeData.lastName}`;

test.describe('PIM - Add Employee wizard create search and delete', () => {
  test.afterEach(async ({ page }) => {
    const pimEmployeePage = new PimEmployeePage(page);

    try {
      if (!page.url().includes('/web/index.php/pim/viewEmployeeList')) {
        await page.goto('/web/index.php/pim/viewEmployeeList');
      }
      await pimEmployeePage.deleteEmployeeIfPresent(employeeData.employeeId, fullName);
    } catch (error) {
      test.info().attach('employee-cleanup-warning', {
        body: `Cleanup could not verify or delete employee ${employeeData.employeeId}: ${String(error)}`,
        contentType: 'text/plain',
      });
    }
  });

  test('Admin creates employee through the 4-step wizard, searches by Employee Id, and deletes the employee', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const pimEmployeePage = new PimEmployeePage(page);
    const addEmployeeWizardPage = new AddEmployeeWizardPage(page);

    await test.step('Log in as Admin and open the PIM Employee List', async () => {
      await loginPage.goto();
      await loginPage.login(adminUsername, adminPassword);
      await pimEmployeePage.openPimFromDashboard();
    });

    await test.step('Open Add Employee wizard and validate step 1 required and duplicate-id rules', async () => {
      await pimEmployeePage.openAddEmployeeWizard();
      await addEmployeeWizardPage.assertStepOneOpenWithAutofilledEmployeeId();
      await addEmployeeWizardPage.continueFromStepOneExpectingRequiredMessages();
      await addEmployeeWizardPage.enterFirstName(employeeData.firstName);
      await addEmployeeWizardPage.enterLastName(employeeData.lastName);
      await addEmployeeWizardPage.replaceEmployeeId(employeeData.duplicateEmployeeId);
      await addEmployeeWizardPage.assertDuplicateEmployeeIdValidation();
      await addEmployeeWizardPage.replaceEmployeeId(employeeData.employeeId);
      await addEmployeeWizardPage.assertDuplicateEmployeeIdValidationCleared();
      await addEmployeeWizardPage.continueToPersonalAndContactStep();
    });

    await test.step('Advance through step 2 and validate step 3 required fields', async () => {
      await addEmployeeWizardPage.continueToJobStep();
      await addEmployeeWizardPage.continueFromJobExpectingRequiredMessages();
    });

    await test.step('Complete the Job step and verify Account and review summary', async () => {
      await addEmployeeWizardPage.enterJoinedDate(employeeData.joinedDate);
      await addEmployeeWizardPage.selectJobTitle(employeeData.jobTitle);
      await addEmployeeWizardPage.selectEmploymentStatus(employeeData.employmentStatus);
      await addEmployeeWizardPage.continueToAccountReviewStepAndAssertSummary(
        fullName,
        employeeData.employeeId,
        employeeData.jobTitle,
      );
    });

    await test.step('Save the employee and verify the Personal Details page', async () => {
      await addEmployeeWizardPage.saveAndAssertPersonalDetailsPage(fullName);
    });

    await test.step('Search the employee by Employee Id from the Employee List', async () => {
      await pimEmployeePage.openEmployeeListFromPersonalDetails();
      await pimEmployeePage.searchByEmployeeId(employeeData.employeeId);
      await pimEmployeePage.assertSingleRecordResult(
        employeeData.employeeId,
        fullName,
        employeeData.jobTitle,
        employeeData.employmentStatus,
      );
    });

    await test.step('Delete the employee and verify no records remain', async () => {
      await pimEmployeePage.openDeleteConfirmationForEmployee(employeeData.employeeId, fullName);
      await pimEmployeePage.assertDeleteDialog();
      await pimEmployeePage.confirmDeletionByHolding();
      await pimEmployeePage.assertZeroRecordsAfterSearch();
    });
  });
});
