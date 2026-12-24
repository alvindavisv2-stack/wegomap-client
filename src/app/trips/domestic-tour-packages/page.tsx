import type { Metadata } from 'next';
import StaticLandingPage from '@/components/StaticLandingPage';
import { categoryData } from '@/data/categoryData';
import { API_URL, getImageUrl } from '@/config';

export const metadata: Metadata = {
    title: 'Best-Selling Domestic Tour Packages | WEGOMAP',
    description: 'Book handpicked domestic tour packages across India with WEGOMAP. Custom itineraries, no cost EMI and 24x7 support.',
    // Ad landing page: the main /domestic-tour-packages category page is the one that should rank
    robots: { index: false, follow: false },
};

const SLUG = 'domestic-tour-packages';
const staticData: any = categoryData[SLUG] || {};

// Fixed text for this landing page (it does not follow the category description set in the admin)
// Opens in WhatsApp from the sticky mobile button
// Destination cards: fixed photos saved in public/assets/images/destinations (nothing is fetched for them)
const DESTINATIONS = [
    { name: 'Goa', image: '/assets/images/destinations/goa.jpg', href: '/trips/goa-tour-packages', tag: 'Beach holidays', enquiryName: 'Goa Tour Packages' },
    { name: 'Rajasthan', image: '/assets/images/destinations/rajasthan.jpg', href: '/trips/rajasthan-tour-packages', tag: 'Heritage & culture', enquiryName: 'Rajasthan Tour Packages' },
    { name: 'Manali', image: '/assets/images/destinations/manali.jpg', href: '/trips/manali-tour-packages', tag: 'Hill station', enquiryName: 'Manali Tour Packages' },
    { name: 'Kashmir', image: '/assets/images/destinations/kashmir.jpg', href: '/trips/kashmir-holiday-packages', tag: 'Mountains & lakes', enquiryName: 'Kashmir Holiday Packages' },
];

const WHATSAPP_MESSAGE = 'Hi, I just visited your website. I am interested in domestic tour packages';


// The logo and the WhatsApp number come from the admin Site Options ("WhatsApp" field). There is no default number: if none is set
// in the admin, the cards simply have no WhatsApp button.
async function getSiteOptions(): Promise<{ logo: string; whatsappNumber: string; phoneNumber: string }> {
    let logo = '/assets/images/logo.png';
    let whatsappNumber = '';
    let phoneNumber = '';
    try {
        const res = await fetch(`${API_URL}/options`, { next: { revalidate: 60 } });
        const json = await res.json();
        const logoOpt = json?.data?.find((o: any) => o.key === 'site_logo');
        if (logoOpt?.value) logo = getImageUrl(logoOpt.value);
        const waOpt = json?.data?.find((o: any) => o.key === 'whatsapp');
        const digits = waOpt?.value ? String(waOpt.value).replace(/\D/g, '') : '';
        if (digits) whatsappNumber = digits;
        // Call number: the floating buttons setting first, then the general phone option (same as the mobile bottom bar)
        let phoneVal = '';
        const fbOpt = json?.data?.find((o: any) => o.key === 'floating_buttons');
        if (fbOpt?.value) {
            try { phoneVal = JSON.parse(fbOpt.value).phone_number || ''; } catch { /* ignore */ }
        }
        if (!phoneVal) phoneVal = json?.data?.find((o: any) => o.key === 'phone1')?.value || '';
        phoneNumber = String(phoneVal).replace(/[^\d+]/g, '');
    } catch {
        // keep the defaults
    }
    return { logo, whatsappNumber, phoneNumber };
}

// The page itself is static; only the banner image and subtitle come from the /domestic-tour-packages category
async function getCategory() {
    let category: any = null;
    try {
        const catRes = await fetch(`${API_URL}/categories/slug/${SLUG}`, { next: { revalidate: 60 } });
        const catJson = await catRes.json();
        if (catJson.success && catJson.data) category = catJson.data;
    } catch {}
    return { category};
}

export default async function DomesticTourPackagesLandingPage() {
    const [{ logo, whatsappNumber, phoneNumber }, { category}] = await Promise.all([getSiteOptions(), getCategory()]);

    return (
        <StaticLandingPage
            staticLanding
            hideBanner
            logo={logo}
            whatsappNumber={whatsappNumber || undefined}
            phoneNumber={phoneNumber || undefined}
            whatsappMessage={WHATSAPP_MESSAGE}
            title={'Best-Selling Domestic Tour Packages'}
            preTitle="Popular India Holiday Packages"
            subtitle={category?.subtitle || staticData.subtitle || ''}
            bannerImage={category?.bannerImage || staticData.bannerImage || '/uploads/categories/default.jpg'}
            destinations={DESTINATIONS}
            destinationsHeading="Popular Domestic Destinations"
        />
    );
}
