import type { Metadata } from 'next';
import { API_URL, getImageUrl } from '@/config';
import { categoryData } from '@/data/categoryData';
import { categoryMappings } from '@/data/categoryMappings';
import { packagesData } from '@/data/packages';
import TourCategoryPage, { TourPackage } from '@/components/TourCategoryPage';
import TourDetailView from '@/components/TourDetail/TourDetailView';
import { redirect } from 'next/navigation';
import parse from 'html-react-parser';
import { parseSeoMeta } from '@/utils/parseSeoMeta';
import { fetchApi } from '@/utils/apiFetch';

interface PageProps {
    params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
    const { slug } = await params;
    
    // Check if it's a category
    if (categoryData[slug]) {
        const data = categoryData[slug];
        return {
            title: data.seoTitle || data.title,
            description: data.seoMeta || data.subtitle,
            keywords: data.seoKeys,
        };
    }
    
    // Check API for Package data
    const p = await fetchApi(`/packages/slug/${slug}`);

    if (p) {
        // Parse the other_meta field (arbitrary HTML meta tags)
        const parsedOtherMeta = p.other_meta ? parseSeoMeta(p.other_meta) : {};

        // Determine canonical: explicit field first, then from other_meta
        const canonicalUrl = p.canonical || parsedOtherMeta.alternates?.canonical || undefined;

        return {
            title: p.seo_title || `${p.title} | WEGOMAP`,
            description: p.seo_description || p.description?.substring(0, 160),
            keywords: p.seo_keys || 'kerala, travel, package, holiday',
            openGraph: {
                title: p.seo_title || p.title,
                description: p.seo_description || p.description,
                images: [p.image].filter(Boolean),
                ...((parsedOtherMeta.openGraph as any) || {}),
            },
            alternates: canonicalUrl ? { canonical: canonicalUrl } : undefined,
            other: parsedOtherMeta.other,
        };
    }

    return {
        title: 'Tour Packages | WEGOMAP',
    };
}

export default async function DynamicPackagePage({ params }: PageProps) {
    const { slug } = await params;

    let shouldRedirect = false;

    if (!shouldRedirect) {
        try {
            const catRes = await fetch(`${API_URL}/categories/slug/${slug}`, { next: { revalidate: 60 } });
            const catJson = await catRes.json();
            if (catJson.success && catJson.data) {
                shouldRedirect = true;
            }
        } catch (e) {}
    }

    if (shouldRedirect) {
        redirect(`/${slug}`);
    }

    let packageData = null;
    try {
        const pkgRes = await fetch(`${API_URL}/packages/slug/${slug}`, { next: { revalidate: 60 } });
        const pkgJson = await pkgRes.json();
        if (pkgJson.success && pkgJson.data) {
            packageData = pkgJson.data;
        }
    } catch (e) {}

    // 2. Otherwise it's a tour detail
    return (
        <>
            {packageData?.other_meta && parse(packageData.other_meta)}
            <TourDetailView id={slug} />
        </>
    );
}
