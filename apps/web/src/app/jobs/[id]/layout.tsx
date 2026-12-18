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
    const res = await fetch(`${API_BASE_URL}/jobs/${id}`, {
      next: { revalidate: 60 },
    });
    if (res.ok) {
      const job = (await res.json()) as {
        title?: string;
        company?: { name?: string };
      };
      if (job.title) {
        return {
          title: job.company?.name
            ? `${job.title} - ${job.company.name} | DevMatch`
            : `${job.title} | DevMatch`,
        };
      }
    }
  } catch {
    // Fallback to default title
  }
  return { title: 'Chi tiết công việc | DevMatch' };
}

export default function JobDetailLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
