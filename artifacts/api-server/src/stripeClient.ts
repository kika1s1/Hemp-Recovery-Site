import Stripe from 'stripe';
import { StripeSync } from 'stripe-replit-sync';

type StripeCredentials = {
  secretKey: string;
  webhookSecret?: string;
  mode: 'test' | 'live';
  source: 'environment' | 'replit';
};

function modeFromKey(secretKey: string): 'test' | 'live' {
  if (/REPLACE_WITH|YOUR_(TEST|LIVE)_SECRET/i.test(secretKey)) {
    throw new Error('Stripe secret key is still a placeholder.');
  }
  if (secretKey.startsWith('sk_test_')) return 'test';
  if (secretKey.startsWith('sk_live_')) return 'live';
  throw new Error('Stripe secret key must begin with sk_test_ or sk_live_.');
}

async function getStripeCredentials(): Promise<StripeCredentials> {
  const environmentKey = process.env.STRIPE_SECRET_KEY?.trim();
  if (environmentKey) {
    return {
      secretKey: environmentKey,
      webhookSecret: process.env.STRIPE_WEBHOOK_SECRET?.trim() || undefined,
      mode: modeFromKey(environmentKey),
      source: 'environment',
    };
  }

  const hostname = process.env.REPLIT_CONNECTORS_HOSTNAME;
  const xReplitToken = process.env.REPL_IDENTITY
    ? "repl " + process.env.REPL_IDENTITY
    : process.env.WEB_REPL_RENEWAL
      ? "depl " + process.env.WEB_REPL_RENEWAL
      : null;

  if (!hostname || !xReplitToken) {
    throw new Error(
      'Stripe is not configured. Set STRIPE_SECRET_KEY or connect Stripe through Replit Integrations.'
    );
  }

  const resp = await fetch(
    `https://${hostname}/api/v2/connection?include_secrets=true&connector_names=stripe`,
    {
      headers: { Accept: "application/json", X_REPLIT_TOKEN: xReplitToken },
      signal: AbortSignal.timeout(10_000),
    }
  );

  if (!resp.ok) {
    throw new Error(`Failed to fetch Stripe credentials: ${resp.status} ${resp.statusText}`);
  }

  const data = await resp.json() as { items?: { settings?: { secret?: string; webhook_secret?: string } }[] };
  const settings = data.items?.[0]?.settings;

  if (!settings?.secret) {
    throw new Error(
      'Stripe integration not connected or missing secret key. ' +
      'Connect Stripe via the Integrations tab first.'
    );
  }

  return {
    secretKey: settings.secret,
    webhookSecret: settings.webhook_secret,
    mode: modeFromKey(settings.secret),
    source: 'replit',
  };
}

export async function getStripeStatus() {
  try {
    const credentials = await getStripeCredentials();
    return { configured: true as const, mode: credentials.mode, source: credentials.source };
  } catch {
    return { configured: false as const, mode: null, source: null };
  }
}

export async function getStripeWebhookSecret() {
  const { webhookSecret } = await getStripeCredentials();
  if (!webhookSecret) throw new Error('Stripe webhook secret is not configured.');
  return webhookSecret;
}

export async function getUncachableStripeClient(): Promise<Stripe> {
  const { secretKey } = await getStripeCredentials();
  return new Stripe(secretKey);
}

export async function getStripeSync(): Promise<StripeSync> {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error('DATABASE_URL environment variable is required');
  }

  const { secretKey, webhookSecret } = await getStripeCredentials();
  return new StripeSync({
    poolConfig: { connectionString: databaseUrl },
    stripeSecretKey: secretKey,
    stripeWebhookSecret: webhookSecret ?? '',
  });
}
