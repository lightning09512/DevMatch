const COMPANY_LOGO_MAP: Record<string, string> = {
  // 7 công ty demo (logo AI)
  'CloudOps Infrastructure Vietnam': '/logos/cloudops.jpg',
  'Công ty Cổ phần Công nghệ TechViet': '/logos/techviet.jpg',
  'CyberShield Tech Vietnam': '/logos/cybershield.jpg',
  'FinCore Digital Solutions': '/logos/fincore.jpg',
  'MobileCraft Studio': '/logos/mobilecraft.jpg',
  'NexGen AI & Data Lab': '/logos/nexgen.jpg',
  'VinaData Analytics JSC': '/logos/vinadata.jpg',

  // 7 công ty IT thật tại Việt Nam
  'FPT Software': '/logos/fpt.png',
  'VNG Corporation': '/logos/vng.png',
  'MoMo (M_Service)': '/logos/momo.png',
  'Shopee Vietnam': '/logos/shopee.png',
  'KMS Technology': '/logos/kms.png',
  'NAB Innovation Centre Vietnam': '/logos/nab.png',
  'Grab Vietnam': '/logos/grab.png',
};

export function getCompanyLogo(companyName: string): string | null {
  return COMPANY_LOGO_MAP[companyName] ?? null;
}
