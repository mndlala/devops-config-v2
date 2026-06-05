export enum EngineType {
  // Code
  SEMGREP = 'semgrep',
  SONARQUBE = 'sonarqube',
  PMD = 'pmd',
  ESLINT = 'eslint',
  // Secrets
  GITLEAKS = 'gitleaks',
  TRUFFLEHOG = 'trufflehog',
  DETECT_SECRETS = 'detect_secrets',
  // Dependencies
  SNYK = 'snyk',
  OWASP_DEPENDENCY_CHECK = 'owasp_dependency_check',
  TRIVY_FS = 'trivy_fs',
  // IaC
  CHECKOV = 'checkov',
  TFSEC = 'tfsec',
  KICS = 'kics',
  // Container
  TRIVY_IMAGE = 'trivy_image',
  GRYPE = 'grype',
  HADOLINT = 'hadolint',
  // Kubernetes
  KUBESEC = 'kubesec',
  POLARIS = 'polaris',
  // CI/CD
  ACTIONLINT = 'actionlint',
  // Cloud
  PROWLER = 'prowler',
  SCOUTSUITE = 'scoutsuite',
  IAMLIVE = 'iamlive',
}