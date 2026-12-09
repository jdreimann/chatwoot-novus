// Pendo (Novus) web SDK helpers. The install snippet lives in
// app/views/layouts/vueapp.html.erb and defines window.pendo.

// Credentials that Chatwoot sends in the query string of auth links:
// Google and SAML sign-in, impersonation, password reset, and email confirmation.
const AUTH_QUERY_KEYS = [
  'sso_auth_token',
  'reset_password_token',
  'confirmation_token',
];

// Integration OAuth callbacks land on these settings pages with a `code` param.
// `code` is a generic name, so it is only stripped on these pages.
const INTEGRATION_CALLBACK_PATH =
  /\/settings\/integrations\/(slack|linear|notion)\/?$/;

export const initializePendo = () => {
  window.pendo.initialize({
    visitor: { id: '' },
    location: {
      transforms: [
        {
          attr: 'search',
          action: 'ExcludeKeys',
          data: (search, url) =>
            INTEGRATION_CALLBACK_PATH.test(url?.pathname || '')
              ? [...AUTH_QUERY_KEYS, 'code']
              : AUTH_QUERY_KEYS,
        },
      ],
    },
  });
};

export const identifyPendoVisitor = (user, account) => {
  const accountUser = user.accounts.find(({ id }) => id === account.id) || {};
  const customAttributes = account.custom_attributes || {};

  window.pendo.identify({
    visitor: {
      id: user.id,
      email: user.email,
      full_name: user.name,
      displayName: user.display_name,
      accountId: user.account_id,
      role: accountUser.role,
      customRoleId: accountUser.custom_role_id,
      availability: accountUser.availability,
      autoOffline: accountUser.auto_offline,
      inviterId: user.inviter_id,
      provider: user.provider,
      type: user.type,
      confirmed: user.confirmed,
      createdAt: user.created_at,
      activeAt: accountUser.active_at,
    },
    account: {
      id: account.id,
      name: account.name,
      status: account.status,
      locale: account.locale,
      domain: account.domain,
      createdAt: account.created_at,
      features: Object.keys(account.features || {}),
      planName: customAttributes.plan_name,
      subscribedQuantity: customAttributes.subscribed_quantity,
      subscriptionStatus: customAttributes.subscription_status,
      subscriptionEndsOn: customAttributes.subscription_ends_on,
      billingCurrency: customAttributes.billing_currency,
      industry: customAttributes.industry,
      companySize: customAttributes.company_size,
      referralSource: customAttributes.referral_source,
      timezone: customAttributes.timezone,
      website: customAttributes.website,
      onboardingStep: customAttributes.onboarding_step,
    },
  });
};

// The install snippet does not stub clearSession, so it only exists once the
// agent script has loaded.
export const clearPendoSession = () => {
  window.pendo.clearSession?.();
};
