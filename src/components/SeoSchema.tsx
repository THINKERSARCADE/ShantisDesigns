import React, { useEffect } from 'react';
import { Product, Article, Category, Project } from '../types';
import { NavPage } from './Header';
import {
  BASE_URL,
  THINKERS_ARCADE_URL,
  COUNTY_SOLAR_PAGES,
  CATEGORY_EDITORIAL_GUIDES,
  KENYA_SOLAR_FAQS,
  buildOptimalTitle,
  buildOptimalDescription,
  getBaseOrganizationGraph,
} from '../seo/serverSeo';

interface SeoSchemaProps {
  products: Product[];
  articles: Article[];
  projects?: Project[];
  categories?: Category[];
  currentPage?: NavPage;
  activeProduct?: Product | null;
  activeArticle?: Article | null;
  activeProject?: Project | null;
  selectedCategorySlug?: string | null;
  selectedCountyId?: string | null;
}

export const SeoSchema: React.FC<SeoSchemaProps> = ({
  products,
  articles,
  projects = [],
  categories = [],
  currentPage = 'home',
  activeProduct = null,
  activeArticle = null,
  activeProject = null,
  selectedCategorySlug = null,
  selectedCountyId = null,
}) => {
  useEffect(() => {
    const baseUrl = BASE_URL;
    const countiesList =
      'Nairobi, Ruiru, Embakasi, Kiambu, Mombasa, Kisumu, Meru, Nakuru, Isiolo, Machakos, Eldoret, Nyeri, Kilifi & all 47 Kenyan counties';

    let pageTitle = 'Shantis Designs | Solar Solutions & Installation Kenya';
    let pageDesc =
      'EPRA Cat CV & V1 licensed solar contractor in Kenya. Shop Tier-1 solar panels, hybrid inverters, LithiumValley batteries, EcoFlow backups & borehole pumps.';
    let pageKeywords =
      'solar panels price in Kenya, hybrid solar inverters Kenya, LithiumValley LiFePO4 battery Kenya, Doyin solar borehole water pumps, EPRA Category CV V1 contractor Kenya, Shantis Designs Solar Solutions';
    let canonicalUrl = `${baseUrl}/`;
    let ogImage = `${baseUrl}/wp-content/uploads/2025/12/PV36PRO-4-6-01-1.jpg`;
    let ogType = 'website';
    let robotsDirective =
      'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';

    const breadcrumbItems: Array<{ name: string; url: string }> = [
      { name: 'Home', url: `${baseUrl}/` },
    ];

    if (currentPage === 'product' && activeProduct) {
      const priceVal = Number(activeProduct.sale_price || activeProduct.price || 0);
      pageTitle = buildOptimalTitle(activeProduct.name, 'Shantis Designs');
      const rawShort = (activeProduct.shortDescription || activeProduct.description || '').replace(
        /\s+/g,
        ' '
      );
      pageDesc = buildOptimalDescription(
        `Buy ${activeProduct.name} in Kenya at KES ${priceVal.toLocaleString()}. ${rawShort}`,
        `Buy genuine ${activeProduct.name} (SKU: ${activeProduct.sku}) at KES ${priceVal.toLocaleString()} in Kenya. Official warranty & nationwide delivery by Shantis Designs.`
      );
      pageKeywords = [
        ...(activeProduct.seo_keywords || []),
        `${activeProduct.name} price in Kenya`,
        `Buy ${activeProduct.name} Nairobi Kenya`,
        activeProduct.category_name || 'Solar Equipment Kenya',
      ].join(', ');
      canonicalUrl = `${baseUrl}/product/${activeProduct.slug}/`;
      ogImage = activeProduct.image_url
        ? activeProduct.image_url.startsWith('http')
          ? activeProduct.image_url
          : `${baseUrl}${activeProduct.image_url}`
        : ogImage;
      ogType = 'product';
      breadcrumbItems.push({ name: 'Shop', url: `${baseUrl}/shop/` });
      const matchedCat = categories.find(
        (c) =>
          c.id === activeProduct.category_id ||
          c.name.toLowerCase() === (activeProduct.category_name || '').toLowerCase()
      );
      if (matchedCat) {
        breadcrumbItems.push({
          name: matchedCat.name,
          url: `${baseUrl}/product-category/${matchedCat.slug}/`,
        });
      }
      breadcrumbItems.push({ name: activeProduct.name, url: canonicalUrl });
    } else if (currentPage === 'shop' && selectedCategorySlug) {
      const cat = categories.find((c) => c.slug.toLowerCase() === selectedCategorySlug.toLowerCase());
      const catName =
        cat?.name ||
        selectedCategorySlug.replace(/-/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase());
      const editorial = CATEGORY_EDITORIAL_GUIDES[selectedCategorySlug.toLowerCase()];
      pageTitle = editorial?.title || buildOptimalTitle(`${catName} in Kenya`, 'Shantis Designs');
      pageDesc =
        editorial?.description ||
        buildOptimalDescription(
          cat?.description || '',
          `Shop genuine ${catName} in Kenya with official warranty and countrywide delivery from EPRA Category CV & V1 supplier Shantis Designs.`
        );
      pageKeywords = `${catName} price in Kenya, Buy ${catName} Nairobi Mombasa Kisumu Meru Nakuru, Shantis Designs Solar Solutions`;
      canonicalUrl = `${baseUrl}/product-category/${cat?.slug || selectedCategorySlug}/`;
      if (cat?.image_url) {
        ogImage = cat.image_url.startsWith('http') ? cat.image_url : `${baseUrl}${cat.image_url}`;
      }
      breadcrumbItems.push({ name: 'Shop', url: `${baseUrl}/shop/` });
      breadcrumbItems.push({ name: catName, url: canonicalUrl });
    } else if (currentPage === 'shop') {
      pageTitle = 'Solar Equipment Shop in Kenya | Shantis Designs';
      pageDesc =
        'Shop 170+ genuine solar panels, Growatt, Deye & Must hybrid inverters, LithiumValley LiFePO4 batteries, EcoFlow backups & Doyin borehole pumps in Kenya.';
      canonicalUrl = `${baseUrl}/shop/`;
      breadcrumbItems.push({ name: 'Shop', url: canonicalUrl });
    } else if (currentPage === 'projects' && activeProject) {
      pageTitle = buildOptimalTitle(
        `${activeProject.title} (${activeProject.location})`,
        'Shantis Designs'
      );
      pageDesc = buildOptimalDescription(
        activeProject.description,
        `${activeProject.title} in ${activeProject.location} (${activeProject.system_size}) installed by EPRA Category CV & V1 contractor Shantis Designs.`
      );
      canonicalUrl = `${baseUrl}/portfolio/${activeProject.slug}/`;
      if (activeProject.image_url) {
        ogImage = activeProject.image_url.startsWith('http')
          ? activeProject.image_url
          : `${baseUrl}${activeProject.image_url}`;
      }
      ogType = 'article';
      breadcrumbItems.push({ name: 'Projects', url: `${baseUrl}/projects/` });
      breadcrumbItems.push({ name: activeProject.title, url: canonicalUrl });
    } else if (currentPage === 'projects') {
      pageTitle = 'Solar Installation Projects in Kenya | Shantis Designs';
      pageDesc =
        'Explore verified solar installation case studies in Kenya: Kenyatta Road hybrid & water heating, Ruiru 16kWh solar carport, Embakasi Growatt & borehole pumps.';
      canonicalUrl = `${baseUrl}/projects/`;
      breadcrumbItems.push({ name: 'Projects', url: canonicalUrl });
    } else if (currentPage === 'about') {
      pageTitle = 'About Shantis Designs | EPRA Solar Contractor Kenya';
      pageDesc =
        'Shantis Designs Limited is an EPRA Cat CV & Vendor V1 and NCA licensed solar engineering and distribution company in Nairobi serving all 47 Kenyan counties.';
      canonicalUrl = `${baseUrl}/about/`;
      breadcrumbItems.push({ name: 'About Us', url: canonicalUrl });
    } else if (currentPage === 'contact') {
      pageTitle = 'Contact Shantis Designs | Nairobi Solar Showrooms';
      pageDesc =
        'Visit Shantis Designs at Royal King Building (Luthuli St) or Dev Towers (Biashara St), Nairobi. Call or WhatsApp +254 115 521 631 for quotes & delivery.';
      canonicalUrl = `${baseUrl}/contact-2/`;
      breadcrumbItems.push({ name: 'Contact Us', url: canonicalUrl });
    } else if (currentPage === 'order-tracking') {
      pageTitle = 'Order Tracking & Customer Portal | Shantis Designs';
      pageDesc =
        'Track your Shantis Designs solar equipment order and nationwide dispatch status across Kenya.';
      canonicalUrl = `${baseUrl}/order-tracking/`;
      robotsDirective = 'noindex, follow';
      breadcrumbItems.push({ name: 'Order Tracking', url: canonicalUrl });
    } else if (currentPage === 'insights' && activeArticle) {
      pageTitle = buildOptimalTitle(activeArticle.title, 'Shantis Designs');
      pageDesc = buildOptimalDescription(
        activeArticle.meta_description || activeArticle.excerpt || activeArticle.content,
        `${activeArticle.title} — Technical solar engineering guide by Shantis Designs Solar Solutions Kenya.`
      );
      canonicalUrl = `${baseUrl}/blog/${activeArticle.slug}/`;
      if (activeArticle.image_url) {
        ogImage = activeArticle.image_url.startsWith('http')
          ? activeArticle.image_url
          : `${baseUrl}${activeArticle.image_url}`;
      }
      ogType = 'article';
      breadcrumbItems.push({ name: 'Blog', url: `${baseUrl}/blog/` });
      breadcrumbItems.push({ name: activeArticle.title, url: canonicalUrl });
    } else if (currentPage === 'insights') {
      pageTitle = 'Kenya Solar Engineering Blog & Guides | Shantis Designs';
      pageDesc =
        'Read Kenyan solar engineering guides and case studies: Ruiru 5kWp solar carport, Embakasi Growatt hybrid backup, JA Solar N-Type panels & borehole pump sizing.';
      canonicalUrl = `${baseUrl}/blog/`;
      ogType = 'website';
      breadcrumbItems.push({ name: 'Blog', url: canonicalUrl });
    } else if (currentPage === 'kenya-seo') {
      const county =
        selectedCountyId && selectedCountyId !== 'all'
          ? COUNTY_SOLAR_PAGES[selectedCountyId.toLowerCase()]
          : null;
      if (county) {
        pageTitle = county.title;
        pageDesc = county.description;
        canonicalUrl = `${baseUrl}/${county.slug}/`;
        breadcrumbItems.push({
          name: 'Solar Installation Kenya',
          url: `${baseUrl}/solar-installation-kenya/`,
        });
        breadcrumbItems.push({ name: county.name, url: canonicalUrl });
      } else {
        pageTitle = 'Solar Installation Services in Kenya | Shantis Designs';
        pageDesc =
          'EPRA Cat CV & V1 licensed solar installation in Kenya. Residential hybrid backups, commercial solar plants, carports, water heaters & borehole pumps.';
        canonicalUrl = `${baseUrl}/solar-installation-kenya/`;
        breadcrumbItems.push({ name: 'Solar Installation Services in Kenya', url: canonicalUrl });
      }
    } else if (currentPage === 'terms') {
      pageTitle = 'Terms & Conditions of Sale | Shantis Designs Kenya';
      pageDesc =
        'Official Terms and Conditions of sale, EPRA Cat CV & V1 warranty coverage, M-Pesa payment verification and countrywide delivery by Shantis Designs Limited.';
      canonicalUrl = `${baseUrl}/terms-and-conditions/`;
      breadcrumbItems.push({ name: 'Terms & Conditions', url: canonicalUrl });
    } else if (currentPage === 'privacy') {
      pageTitle = 'Privacy Policy & Data Protection | Shantis Designs';
      pageDesc =
        'Kenya Data Protection Act (2019) compliant Privacy Policy explaining how Shantis Designs Limited protects customer order, M-Pesa and inquiry data.';
      canonicalUrl = `${baseUrl}/privacy-policy/`;
      breadcrumbItems.push({ name: 'Privacy Policy', url: canonicalUrl });
    }

    if (typeof window !== 'undefined' && window.location.search.includes('s=')) {
      robotsDirective = 'noindex, follow';
    }

    document.title = pageTitle;

    const setMetaTag = (attr: 'name' | 'property', key: string, content: string) => {
      let el = document.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attr, key);
        document.head.appendChild(el);
      }
      el.setAttribute('content', content);
    };

    setMetaTag('name', 'description', pageDesc);
    setMetaTag('name', 'keywords', pageKeywords);
    setMetaTag('name', 'robots', robotsDirective);
    setMetaTag('name', 'author', 'Shantis Designs Limited');
    setMetaTag('name', 'developer', 'Thinkers Arcade (www.thinkersarcade.co.ke)');
    setMetaTag('name', 'designer', `Thinkers Arcade - ${THINKERS_ARCADE_URL}`);
    setMetaTag('name', 'geo.region', 'KE');
    setMetaTag('name', 'geo.placename', countiesList);
    setMetaTag('name', 'geo.position', '-1.2841;36.8285');
    setMetaTag('name', 'ICBM', '-1.2841, 36.8285');

    setMetaTag('property', 'og:type', ogType);
    setMetaTag('property', 'og:site_name', 'Shantis Designs Solar Solutions');
    setMetaTag('property', 'og:title', pageTitle);
    setMetaTag('property', 'og:description', pageDesc);
    setMetaTag('property', 'og:url', canonicalUrl);
    setMetaTag('property', 'og:image', ogImage);
    setMetaTag('property', 'og:image:secure_url', ogImage);
    setMetaTag('property', 'og:image:alt', pageTitle);
    setMetaTag('property', 'og:locale', 'en_KE');

    if (currentPage === 'product' && activeProduct) {
      setMetaTag(
        'property',
        'product:price:amount',
        String(activeProduct.sale_price || activeProduct.price)
      );
      setMetaTag('property', 'product:price:currency', 'KES');
    }

    setMetaTag('name', 'twitter:card', 'summary_large_image');
    setMetaTag('name', 'twitter:title', pageTitle);
    setMetaTag('name', 'twitter:description', pageDesc);
    setMetaTag('name', 'twitter:image', ogImage);
    setMetaTag('name', 'twitter:image:alt', pageTitle);

    let canonicalLink = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!canonicalLink) {
      canonicalLink = document.createElement('link');
      canonicalLink.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.setAttribute('href', canonicalUrl);

    const graphNodes: Record<string, unknown>[] = [
      ...getBaseOrganizationGraph(ogImage),
      {
        '@type': 'BreadcrumbList',
        itemListElement: breadcrumbItems.map((item, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          name: item.name,
          item: item.url,
        })),
      },
    ];

    if (currentPage === 'product' && activeProduct) {
      const brandName =
        activeProduct.specs?.['Brand / Manufacturer'] ||
        activeProduct.specs?.['Brand'] ||
        (activeProduct.name.toLowerCase().includes('horay')
          ? 'Horay Solar'
          : activeProduct.name.toLowerCase().includes('ja solar')
          ? 'JA Solar'
          : activeProduct.name.toLowerCase().includes('doyin')
          ? 'Doyin'
          : activeProduct.name.toLowerCase().includes('ecoflow')
          ? 'EcoFlow'
          : activeProduct.name.toLowerCase().includes('lithium valley') ||
            activeProduct.name.toLowerCase().includes('lithiumvalley')
          ? 'Lithium Valley'
          : activeProduct.name.toLowerCase().includes('deye')
          ? 'Deye'
          : activeProduct.name.toLowerCase().includes('growatt')
          ? 'Growatt'
          : activeProduct.name.toLowerCase().includes('must')
          ? 'Must'
          : activeProduct.name.toLowerCase().includes('alltop')
          ? 'ALLTOP'
          : 'Shantis Solar');

      graphNodes.push({
        '@type': 'Product',
        '@id': `${canonicalUrl}#product`,
        name: activeProduct.name,
        sku: activeProduct.sku,
        mpn: activeProduct.sku,
        image: [ogImage],
        description: activeProduct.description || activeProduct.shortDescription,
        category: activeProduct.category_name,
        brand: {
          '@type': 'Brand',
          name: brandName,
        },
        offers: {
          '@type': 'Offer',
          url: canonicalUrl,
          priceCurrency: 'KES',
          price: activeProduct.sale_price || activeProduct.price,
          availability:
            activeProduct.stock_status === 'outofstock'
              ? 'https://schema.org/OutOfStock'
              : 'https://schema.org/InStock',
          itemCondition: 'https://schema.org/NewCondition',
          seller: {
            '@id': `${baseUrl}/#organization`,
          },
        },
      });
    }

    if (currentPage === 'insights') {
      const targetArticles = activeArticle ? [activeArticle] : articles.slice(0, 6);
      targetArticles.forEach((art) => {
        const artImg = art.image_url
          ? art.image_url.startsWith('http')
            ? art.image_url
            : `${baseUrl}${art.image_url}`
          : ogImage;
        graphNodes.push({
          '@type': 'BlogPosting',
          '@id': `${baseUrl}/blog/${art.slug}/#article`,
          headline: art.title,
          description: art.meta_description || art.excerpt,
          image: [artImg],
          datePublished: art.published_at || '2026-11-02',
          author: {
            '@type': 'Organization',
            name: art.author || 'Shantis Designs Solar Solutions',
          },
          publisher: { '@id': `${baseUrl}/#organization` },
          mainEntityOfPage: `${baseUrl}/blog/${art.slug}/`,
        });
      });
    }

    if (currentPage === 'projects') {
      const targetProjects = activeProject ? [activeProject] : projects.slice(0, 17);
      graphNodes.push({
        '@type': 'ItemList',
        name: 'Shantis Designs Solar Installation Portfolio in Kenya',
        itemListElement: targetProjects.map((pr, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          url: `${baseUrl}/portfolio/${pr.slug}/`,
          name: `${pr.title} (${pr.location})`,
        })),
      });
    }

    if (currentPage === 'kenya-seo') {
      graphNodes.push({
        '@type': 'Service',
        '@id': `${canonicalUrl}#service`,
        name: pageTitle,
        serviceType: 'Residential, Commercial, Carport & Borehole Solar PV Installation',
        provider: { '@id': `${baseUrl}/#organization` },
        areaServed: { '@type': 'Country', name: 'Kenya' },
        description: pageDesc,
      });
    }

    if (currentPage === 'home' || currentPage === 'kenya-seo') {
      graphNodes.push({
        '@type': 'FAQPage',
        '@id': `${canonicalUrl}#faq`,
        mainEntity: KENYA_SOLAR_FAQS.map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: {
            '@type': 'Answer',
            text: f.a,
          },
        })),
      });
    }

    const ldJsonPayload = {
      '@context': 'https://schema.org',
      '@graph': graphNodes,
    };

    let scriptTag = document.getElementById('shantis-ld-json') as HTMLScriptElement | null;
    if (!scriptTag) {
      scriptTag = document.createElement('script');
      scriptTag.id = 'shantis-ld-json';
      scriptTag.type = 'application/ld+json';
      document.head.appendChild(scriptTag);
    }
    scriptTag.text = JSON.stringify(ldJsonPayload);
  }, [
    products,
    articles,
    projects,
    categories,
    currentPage,
    activeProduct,
    activeArticle,
    activeProject,
    selectedCategorySlug,
    selectedCountyId,
  ]);

  return null;
};
