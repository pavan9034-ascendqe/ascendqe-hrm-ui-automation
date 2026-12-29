import { expect, test } from '@playwright/test';
import { LoginPage } from '../../modules/auth/login-page';
import { AddEmployeePage } from '../../modules/pim/add-employee-page';
import { EmployeePersonalDetailsPage } from '../../modules/pim/employee-personal-details-page';
import { PimPage } from '../../modules/pim/pim-page';

test.describe('PIM - Update personal details and add emergency contact', () => {
  test('ASC-UI-002 - Admin updates personal details, adds emergency contact, and deletes the employee', async ({ page }) => {
    const adminUsername = process.env.ADMIN_USERNAME;
    const adminPassword = process.env.ADMIN_PASSWORD;

    if (!adminUsername || !adminPassword) {
      throw new Error('Set ADMIN_USERNAME and ADMIN_PASSWORD in the environment before running this test.');
    }

    const employee = {
      firstName: 'Priya',
      lastName: 'Nair',
      id: 'AQE3002',
      joinedDate: '2026-12-01',
      jobTitle: 'Consultant',
      employmentStatus: 'Enable',
      maritalStatus: 'Married',
    };
    const emergencyContact = {
      name: 'Suresh Nair',
      relationship: 'Father',
      mobile: '9845012345',
    };
    const fullName = `${employee.firstName} ${employee.lastName}`;

    const loginPage = new LoginPage(page);
    const pimPage = new PimPage(page);
    const addEmployeePage = new AddEmployeePage(page);
    const personalDetailsPage = new EmployeePersonalDetailsPage(page);

    let employeeCreated = false;
    let testError: Error | undefined;

    try {
      await test.step('Log in as an Admin user and open the PIM employee list', async () => {
        await loginPage.goto();
        await loginPage.login(adminUsername, adminPassword);
        await pimPage.openFromDashboard();
      });

      await test.step('Ensure the employee precondition is clean and open the Add Employee wizard', async () => {
        await pimPage.deleteEmployeeIfPresent(employee.id);
        await pimPage.openAddEmployee();
        await addEmployeePage.assertBasicsStep();
      });

      await test.step('Create the employee through the Add Employee wizard', async () => {
        await addEmployeePage.enterFirstName(employee.firstName);
        await addEmployeePage.enterLastName(employee.lastName);
        await addEmployeePage.enterEmployeeId(employee.id);
        await addEmployeePage.continueToPersonalAndContact();
        await addEmployeePage.continueToJob();
        await addEmployeePage.enterJoinedDate(employee.joinedDate);
        await addEmployeePage.selectJobTitle(employee.jobTitle);
        await addEmployeePage.selectEmploymentStatus(employee.employmentStatus);
        await addEmployeePage.continueToAccountAndReview();
        await addEmployeePage.assertReviewSummary(fullName, employee.id);
        await addEmployeePage.save();
        employeeCreated = true;
        await personalDetailsPage.assertPersonalDetailsPage(fullName);
      });

      await test.step('Update marital status and confirm the personal details save', async () => {
        await personalDetailsPage.selectMaritalStatus(employee.maritalStatus);
        await personalDetailsPage.savePersonalDetails();
      });

      await test.step('Add an emergency contact with a mobile number and verify it appears in the list', async () => {
        await personalDetailsPage.openEmergencyContacts();
        await personalDetailsPage.assertNoEmergencyContacts();
        await personalDetailsPage.clickAddEmergencyContact();
        await personalDetailsPage.assertEmergencyContactFormVisible();
        await personalDetailsPage.enterEmergencyContactName(emergencyContact.name);
        await personalDetailsPage.enterEmergencyContactRelationship(emergencyContact.relationship);
        await personalDetailsPage.enterEmergencyContactMobile(emergencyContact.mobile);
        await personalDetailsPage.saveEmergencyContact();
        await personalDetailsPage.assertEmergencyContactInList(
          emergencyContact.name,
          emergencyContact.relationship,
          emergencyContact.mobile,
        );
      });

      await test.step('Find the employee in Employee List and delete it with hold to delete', async () => {
        await pimPage.openEmployeeList();
        await pimPage.searchByEmployeeId(employee.id);
        await pimPage.assertSingleRecordForEmployee(employee.id, fullName);
        await pimPage.openDeleteDialogForEmployee(employee.id);
        await pimPage.confirmDeleteByHold();
        await pimPage.assertToastMessage('Successfully Deleted');
        await pimPage.assertNoEmployeeFound();
        employeeCreated = false;
      });
    } catch (error) {
      testError = error instanceof Error ? error : new Error(String(error));
      throw error;
    } finally {
      if (employeeCreated) {
        try {
          await pimPage.deleteEmployeeIfPresent(employee.id);
        } catch (cleanupError) {
          test.info().attach(`cleanup-${employee.id}`, {
            body: Buffer.from(String(cleanupError)),
            contentType: 'text/plain',
          });
        }
      }
    }

    await expect(page).toHaveURL(/\/web\/index\.php\/pim\/viewEmployeeList/);
  });
});
