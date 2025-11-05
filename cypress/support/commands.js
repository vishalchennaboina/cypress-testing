Cypress.Commands.add('supabaseLogin', () => {
  const email = Cypress.env('email');
  const password = Cypress.env('password');
  const cookieName = Cypress.env('supabaseCookieName');

  const SUPABASE_URL = 'https://ezcyznlzueasjqkbegyr.supabase.co';
  const SUPABASE_API = `${SUPABASE_URL}/auth/v1/token?grant_type=password`;

  // 🧩 Step 1 — Basic validation
  if (!email || !password) {
    throw new Error('⚠️ Missing email or password in environment variables. Check your .env file.');
  }

  cy.log(`🔐 Logging in to Supabase as ${email}`);

  // 🧩 Step 2 — Login via Supabase REST API
  cy.request({
    method: 'POST',
    url: SUPABASE_API,
    headers: {
      apikey:
        'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImV6Y3l6bmx6dWVhc2pxa2JlZ3lyIiwicm9sZSI6ImFub24iLCJpYXQiOjE2ODQ3Mjc5NjAsImV4cCI6MjAwMDMwMzk2MH0.kbNOfVuZDFjqWo9-c30BaS2biTT3g06Z6KdpBqfIbpY',
      'Content-Type': 'application/json',
    },
    body: { email, password },
    failOnStatusCode: false,
  }).then((response) => {
    // 🧩 Step 3 — Validate successful login
    if (response.status !== 200 || !response.body.access_token) {
      cy.log('⚠️ Supabase login failed:', JSON.stringify(response.body));
      throw new Error(`❌ Supabase authentication failed — Status: ${response.status}`);
    }

    const accessToken = response.body.access_token;
    const refreshToken = response.body.refresh_token;
    const user = response.body.user;

    cy.log('✅ Supabase login successful — session token received.');

    // 🧠 Step 4 — Construct Supabase session cookie
    const sessionData = {
      currentSession: {
        access_token: accessToken,
        refresh_token: refreshToken,
        user,
      },
      expires_at: Math.floor(Date.now() / 1000) + 3600, // epoch seconds
    };

    // 🥠 Step 5 — Set cookie for correct domain
    cy.setCookie(cookieName, JSON.stringify(sessionData), {
      domain: 'certificates.webmobi.com',
      secure: true,
      sameSite: 'None',
      httpOnly: false, // important for frontend visibility
      path: '/',
    });

    cy.log(`🍪 Supabase auth cookie '${cookieName}' set successfully.`);

    // ✅ Step 6 — Verify cookie was applied
    cy.getCookie(cookieName).should('exist').then((cookie) => {
      cy.log(`🔎 Cookie verified for domain: ${cookie.domain}`);
    });

    // 🧩 Step 7 — Confirm dashboard access after login
    cy.visit('/dashboard', { failOnStatusCode: false });
    cy.url({ timeout: 20000 }).should('include', '/dashboard');
  });
});
