import { test, expect } from '@playwright/test';
import { AddEmployeeWizardPage } from '../pages/AddEmployeeWizardPage';
import { LoginPage } from '../pages/LoginPage';
import { PersonalDetailsPage } from '../pages/PersonalDetailsPage';
import { PimEmployeeListPage } from '../pages/PimEmployeeListPage';

test.describe('PIM - Add Employee wizard, search and deletion', () => {
  test('ASC-UI-001 validates employee creation, search by Employee Id, and deletion', async ({ page }, testInfo) => {
    const employee = {
      firstName: 'Ravi',
      lastName: 'Kumar',
      duplicateEmployeeId: '0001',
      employeeId: 'AQE3001',
      joinedDate: '2026-12-01',
      jobTitle: 'Consultant',
      employmentStatus: 'Enable',
    };
    const fullName = `${employee.firstName} ${employee.lastName}`;
    const loginPage = new LoginPage(page);
    const employeeListPage = new PimEmployeeListPage(page);
    const addEmployeeWizardPage = new AddEmployeeWizardPage(page);
    const personalDetailsPage = new PersonalDetailsPage(page);
    let employeeCreated = false;
    let testError: unknown;

    try {
      await test.step('Log in as Admin and ensure the employee list is open', async () => {
        await loginPage.goto();
        await loginPage.loginAsAdmin();
        await employeeListPage.openFromDashboard();
        await employeeListPage.expectOpen();
      });

      await test.step('Remove any leftover employee record for AQE3001 before creation', async () => {
        await employeeListPage.deleteEmployeeIfPresent(employee.employeeId);
      });

      await test.step('Open the Add Employee wizard and validate basics step errors', async () => {
        await addEmployeeWizardPage.open();
        await addEmployeeWizardPage.expectBasicsStepOpenWithAutoFilledEmployeeId();
        await addEmployeeWizardPage.continue();
        await expect(addEmployeeWizardPage.requiredMessageForField('First Name')).toBeVisible();
        await expect(addEmployeeWizardPage.requiredMessageForField('Last Name')).toBeVisible();
      });

      await test.step('Enter employee basics and validate duplicate employee id handling', async () => {
        await addEmployeeWizardPage.fillFirstName(employee.firstName);
        await addEmployeeWizardPage.fillLastName(employee.lastName);
        await addEmployeeWizardPage.fillEmployeeId(employee.duplicateEmployeeId);
        await expect(addEmployeeWizardPage.duplicateEmployeeIdMessage()).toBeVisible();
        await addEmployeeWizardPage.fillEmployeeId(employee.employeeId);
        await expect(addEmployeeWizardPage.duplicateEmployeeIdMessage()).toHaveCount(0);
      });

      await test.step('Advance to job details and validate required fields', async () => {
        await addEmployeeWizardPage.continue();
        await addEmployeeWizardPage.expectStep2PersonalContactOpen();
        await addEmployeeWizardPage.continue();
        await addEmployeeWizardPage.expectStep3JobOpen();
        await addEmployeeWizardPage.continue();
        await expect(addEmployeeWizardPage.requiredMessageForField('Joined Date')).toBeVisible();
        await expect(addEmployeeWizardPage.requiredMessageForField('Job Title')).toBeVisible();
        await expect(addEmployeeWizardPage.requiredMessageForField('Employment Status')).toBeVisible();
      });

      await test.step('Enter job details and verify the account review summary', async () => {
        await addEmployeeWizardPage.fillJoinedDate(employee.joinedDate);
        await addEmployeeWizardPage.selectDropdownOption('Job Title', employee.jobTitle);
        await addEmployeeWizardPage.selectDropdownOption('Employment Status', employee.employmentStatus);
        await addEmployeeWizardPage.continue();
        await addEmployeeWizardPage.expectReviewDetails(fullName, employee.employeeId, employee.jobTitle);
      });

      await test.step('Save the employee and verify the personal details page opens', async () => {
        await addEmployeeWizardPage.save();
        employeeCreated = true;
        await personalDetailsPage.expectOpenForEmployee(fullName);
      });

      await test.step('Search the employee by Employee Id and verify the single result row', async () => {
        await employeeListPage.openFromPimTopBar();
        await employeeListPage.expectOpen();
        await employeeListPage.filterByEmployeeId(employee.employeeId);
        await employeeListPage.search();
        await employeeListPage.expectSingleRecord(
          employee.employeeId,
          fullName,
          employee.jobTitle,
          employee.employmentStatus,
        );
      });

      await test.step('Delete the employee and verify no records remain', async () => {
        await employeeListPage.openDeleteDialogForEmployee(employee.employeeId);
        await employeeListPage.expectDeleteDialog();
        await employeeListPage.holdToDelete();
        employeeCreated = false;
        await employeeListPage.search();
        await employeeListPage.expectNoRecordsAfterSearch();
      });
    } catch (error) {
      testError = error;
      throw error;
    } finally {
      if (employeeCreated) {
        try {
          await employeeListPage.openFromPimTopBar();
          await employeeListPage.expectOpen();
          await employeeListPage.deleteEmployeeIfPresent(employee.employeeId);
        } catch (cleanupError) {
          await testInfo.attach('cleanup-error', {
            body: `Cleanup failed for employee ${employee.employeeId}: ${String(cleanupError)}`,
            contentType: 'text/plain',
          });

          if (testError) {
            throw new AggregateError(
              [testError, cleanupError],
              `Test failed and cleanup also failed for employee ${employee.employeeId}`,
            );
          }
        }
      }
    }
  });
});
