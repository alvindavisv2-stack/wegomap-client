"use client";

import { useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Phone } from 'lucide-react';
import { getImageUrl } from '@/config';
import EnquireModal from './EnquireModal';
import DynamicPageBanner from './DynamicPageBanner';

export interface StaticLandingPageProps {
    title: string;
    subtitle: string;
    preTitle?: string;
    bannerImage: string;
    readMoreContent?: React.ReactNode;
    readMoreHeading?: string;
   
    /** Static ad landing page: logo-only header and no breadcrumb links */
    staticLanding?: boolean;
    logo?: string;
    /** Static landing page: number for the WhatsApp buttons (digits, with country code) */
    whatsappNumber?: string;
    /** Static landing page: call number and WhatsApp text for the sticky buttons on mobile */
    phoneNumber?: string;
    whatsappMessage?: string;
    /** Destination cards (photo + name + Enquire Now). Photos under /assets/ are used as they are, others are resolved with getImageUrl; href (optional) makes the photo open that page. */
    destinations?: { name: string; image: string; enquiryName?: string; href?: string; tag?: string }[];
    destinationsHeading?: string;
    /** Hide the banner / hero at the top of the page (the page title stays in the HTML as a hidden h1) */
    hideBanner?: boolean;
}

export default function StaticLandingPage({
    title,
    subtitle,
    preTitle,
    bannerImage,
    readMoreContent,
    readMoreHeading,
    staticLanding = false,
    logo = "/assets/images/logo.png",
    whatsappNumber,
    phoneNumber,
    whatsappMessage,
    destinations = [],
    destinationsHeading = 'Popular Destinations',
    hideBanner = false,
}: StaticLandingPageProps) {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedPackage, setSelectedPackage] = useState('');

    const handleQuickPlan = (pkgTitle: string) => {
        setSelectedPackage(pkgTitle);
        setIsModalOpen(true);
    };

    return (
        <div className={`tourCatPage${hideBanner ? ' lpNoBanner' : ''}`}>
            {staticLanding && (
                <header className="lpHeader">
                    <div className="lpHeaderInner homeContainer">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={logo} alt="WEGOMAP" className="lpHeaderLogo" />
                        <button type="button" className="lpHeaderBtn" onClick={() => handleQuickPlan(`Category: ${title}`)}>
                            Enquire Now
                        </button>
                    </div>
                </header>
            )}

            {/* ── Banner / Hero (hidden with the hideBanner prop) ── */}
            {hideBanner ? (
                <h1 className="sr-only">{title}</h1>
            ) : (
                <DynamicPageBanner
                    fallbackTitle={title}
                    fallbackSubtitle={subtitle}
                    fallbackPreTitle={preTitle}
                    fallbackImage={getImageUrl(bannerImage)}
                    breadcrumbs={[{ label: title }]}
                    variant="large"
                    centered={true}
                    showEnquire={true}
                    onEnquire={() => handleQuickPlan(`Category: ${title}`)}
                    hideBreadcrumbs={staticLanding}
                    whatsappNumber={staticLanding ? whatsappNumber : undefined}
                    whatsappMessage={staticLanding ? whatsappMessage : undefined}
                    skipApiFetch={staticLanding}
                />
            )}

            {/* ── Destination cards (optional): photo, name and an Enquire Now button, no links ── */}
            {destinations.length > 0 && (
                <section className="lpDestinations">
                    <div className="homeContainer">
                        <div className="lpDestinationsHead">
                            <h2 className="sliderTitle">{destinationsHeading}</h2>
                        </div>
                        <div className="lpDestGrid">
                            {destinations.map((d) => {
                                const photo = (
                                    <>
                                        <div className="lpDestImage">
                                            {/* eslint-disable-next-line @next/next/no-img-element */}
                                            <img src={d.image.startsWith("/assets/") ? d.image : getImageUrl(d.image)} alt={`${d.name} tour packages`} loading="lazy" />
                                        </div>
                                        <div className="lpDestInfo">
                                            <h3 className="lpDestName">{d.name}</h3>
                                            {d.tag && <span className="lpDestTag">{d.tag}</span>}
                                        </div>
                                    </>
                                );
                                return (
                                    <div key={d.name} className="lpDestCard">
                                        {d.href ? <Link href={d.href} aria-label={`${d.name} tour packages`}>{photo}</Link> : photo}
                                        <button
                                            type="button"
                                            className="lpDestBtn"
                                            aria-label={`Enquire about ${d.name}`}
                                            onClick={() => handleQuickPlan(d.enquiryName || d.name)}
                                        >
                                            Enquire <ArrowUpRight size={14} />
                                        </button>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </section>
            )}

            {/* ── Read More Content (optional) ── */}
            {readMoreContent && (
                <section className="tourCatReadMore">
                    <div className="tourCatContainer">
                        {readMoreHeading && (
                            <h2 className="tourCatReadMoreHeading">
                                <span className="tourCatHeadingHighlight">{readMoreHeading}</span>
                            </h2>
                        )}
                        <div className="tourCatReadMoreBody">
                            {typeof readMoreContent === 'string' ? (
                                <div className="richContent" dangerouslySetInnerHTML={{ __html: readMoreContent }} />
                            ) : (
                                readMoreContent
                            )}
                        </div>
                    </div>
                </section>
            )}

            {/* ── Footer CTA ── */}
            <section className="tourCatCTA">
                <div className="homeContainer">
                    <p className="tourCatCTALabel" style={{ color: '#FF6B35' }}>GREAT PLACES TO VISIT</p>
                    <h2 className="tourCatCTATitle">Planning your next trip?</h2>
                    <p className="tourCatCTASub">Talk to our experts and get a detailed plan for your next trip</p>
                    <div className="tourCatCTABtns">
                        <button
                            onClick={() => handleQuickPlan('General Inquiry')}
                            className="tourCatCTAEnquire"
                            style={{ backgroundColor: '#FF6B35' }}
                        >
                            Enquire Now
                        </button>
                        <a href="tel:+918590370566" className="tourCatCTACall">
                            📞 Talk With Us
                        </a>
                    </div>
                </div>
            </section>

            {/* ── Sticky Call + WhatsApp buttons (phones only, static landing page) ── */}
            {staticLanding && (phoneNumber || whatsappNumber) && (
                <div className="lpStickyBar">
                    {phoneNumber && (
                        <a href={`tel:${phoneNumber}`} className="lpStickyBtn call">
                            <Phone size={18} />
                            Call Now
                        </a>
                    )}
                    {whatsappNumber && (
                        <a
                            href={`https://wa.me/${whatsappNumber}${whatsappMessage ? `?text=${encodeURIComponent(whatsappMessage)}` : ''}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="lpStickyBtn whatsapp"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512" width="18" height="18" fill="currentColor" aria-hidden="true">
                                <path d="M380.9 97.1C339 55.1 283.2 32 223.9 32c-122.4 0-222 99.6-222 222 0 39.1 10.2 77.3 29.6 111L3 480l117.7-30.9c32.4 17.7 68.9 27 106.1 27h.1c122.3 0 224.1-99.6 224.1-222 0-59.3-25.2-115-67.1-157zm-157 341.6c-33.2 0-65.7-8.9-94-25.7l-6.7-4-69.8 18.3L72 359.2l-4.4-7c-18.5-29.4-28.2-63.3-28.2-98.2 0-101.7 82.8-184.5 184.6-184.5 49.3 0 95.6 19.2 130.4 54.1 34.8 34.9 56.2 81.2 56.1 130.5 0 101.8-84.9 184.6-186.6 184.6zm101.2-138.2c-5.5-2.8-32.8-16.2-37.9-18-5.1-1.9-8.8-2.8-12.5 2.8-3.7 5.6-14.3 18-17.6 21.8-3.2 3.7-6.5 4.2-12 1.4-32.6-16.3-54-29.1-75.5-66-5.7-9.8 5.7-9.1 16.3-30.3 1.8-3.7.9-6.9-.5-9.7-1.4-2.8-12.5-30.1-17.1-41.2-4.5-10.8-9.1-9.3-12.5-9.5-3.2-.2-6.9-.2-10.6-.2-3.7 0-9.7 1.4-14.8 6.9-5.1 5.6-19.4 19-19.4 46.3 0 27.3 19.9 53.7 22.6 57.4 2.8 3.7 39.1 59.7 94.8 83.8 35.2 15.2 49 16.5 66.6 13.9 10.7-1.6 32.8-13.4 37.4-26.4 4.6-13 4.6-24.1 3.2-26.4-1.3-2.5-5-3.9-10.5-6.6z"/>
                            </svg>
                            WhatsApp
                        </a>
                    )}
                </div>
            )}

            {/* Quick Plan Modal Popup */}
            <EnquireModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                packageName={selectedPackage}
            />
        </div>
    );
}
