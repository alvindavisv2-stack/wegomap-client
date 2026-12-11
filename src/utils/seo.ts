import { Metadata } from 'next';
import { fetchApi } from './apiFetch';
import { parseSeoMeta } from './parseSeoMeta';

export async function generatePageMetadata(slug: string, fallbackTitle: string): Promise<Metadata> {
    // Fetched independently, so one failing request does not lose the other's data
    const [pages, options] = await Promise.all([fetchApi(`/pages?slug=${slug}`), fetchApi('/options')]);

    const globalKeywords: string | undefined = options?.find((o: any) => o.key === 'site_keywords')?.value || undefined;
    const page = pages?.find((p: any) => p.slug === slug);
    if (page) {
        // Parse any arbitrary seo_meta HTML tags (custom meta, link, scripts)
        const parsedMeta = page.seo_meta ? parseSeoMeta(page.seo_meta) : {};

        return {
            title: page.seo_title || page.title || fallbackTitle,
            description: page.seo_description || undefined,
            keywords: page.seo_keys || globalKeywords,
            alternates: page.seo_canonical
                ? { canonical: page.seo_canonical }
                : parsedMeta.alternates,
            other: parsedMeta.other,
            openGraph: parsedMeta.openGraph as any,
        };
    }

    return {
        title: `${fallbackTitle} | WEGOMAP`,
    };
}
