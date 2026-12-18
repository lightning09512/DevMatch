import type { Metadata } from 'next';

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  try {
    const res = await fetch(`${API_BASE_URL}/companies/${id}`, {
      next: { revalidate: 60 },
    });
    if (res.ok) {
      const company = (await res.json()) as { name?: string };
      if (company.name) {
        return {
          title: `${company.name} | DevMatch`,
        };
      }
    }
  } catch {
    // Fallback to default title
  }
  return { title: 'Thông tin công ty | DevMatch' };
}

export default function CompanyDetailLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
