process.env.NEXT_TELEMETRY_DISABLED = '1';

import nextra from 'nextra';

// Set up Nextra with its configuration
const withNextra = nextra({
  defaultShowCopyCode: true,
});

// Export the final Next.js config with Nextra included
export default withNextra({
  // `next dev` writes no AGENTS.md beside the app: the one at the root of the repository is for all of it
  agentRules: false,
  // Two root layouts: an unknown URL has no layout of its own to render its 404 in
  experimental: { globalNotFound: true, agentUpgrade: false },
  webpack: (config) => {
    config.resolve.fallback = { fs: false, net: false, tls: false };
    return config;
  },
});
