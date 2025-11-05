it('should register attendee successfully', () => {
  cy.supabaseLogin();

  cy.visit('/dashboard/events/attendee', { timeout: 20000 });
  cy.url().should('include', '/dashboard/events/attendee');
  cy.wait(2000);

  cy.get('input[name="name"], input[id*="name"]').first().type('Test Attendee');
  cy.get('input[name="email"], input[id*="email"]').first().type('test.attendee@example.com');
  cy.get('button, [role="button"]').contains(/register|submit|save/i).click({ force: true });

  cy.intercept('POST', '/api/attendees/create', {
    statusCode: 201,
    body: { success: true, message: 'Attendee registered successfully (mocked)' },
  }).as('mockRegisterAttendee');

  cy.wait('@mockRegisterAttendee');
  cy.contains(/attendee registered successfully|success/i, { timeout: 10000 }).should('be.visible');

  cy.log('✅ Attendee registered successfully!');
});
