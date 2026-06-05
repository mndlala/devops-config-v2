export interface ScannerRecipe {
  packages: string[];
  npmPackages?: string[];
  setupCommands: string[];
}

export const PREDEFINED_SCANNER_RECIPES: Record<string, ScannerRecipe> = {
  // 1. Salesforce PMD Recipe
  'pmd:apex': {
    packages: ['openjdk-17-jdk-headless', 'curl', 'unzip'],
    npmPackages: ['@salesforce/cli'],
    setupCommands: [
      'curl -sSL https://github.com/pmd/pmd/releases/download/pmd_releases%2F7.1.0/pmd-dist-7.1.0-bin.zip -o /tmp/pmd.zip',
      'unzip -q /tmp/pmd.zip -d /opt && ln -s /opt/pmd-bin-7.1.0/bin/pmd /usr/local/bin/pmd',
      'rm /tmp/pmd.zip'
    ]
  },

  // 2. UFW Firewall Validator on Ubuntu/Debian base
  'ufw:ubuntu': {
    packages: ['curl', 'iptables', 'ufw'],
    npmPackages: [], // assuming your custom JS firewall checker package runs natively
    setupCommands: [
      'echo "Setting up custom UFW ruleset syntax parsers..."',
      // Add any specific setup steps your firewall engine needs here
    ]
  },

  // 3. Trivy Security Scanner Recipe
  'trivy:sec': {
    packages: ['curl', 'ca-certificates', 'gnupg'],
    setupCommands: [
      'curl -sfL https://raw.githubusercontent.com/aquasecurity/trivy/main/contrib/install.sh | sh -s -- -b /usr/local/bin v0.49.1'
    ]
  }
};