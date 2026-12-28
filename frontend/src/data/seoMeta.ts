/** Title and description of every page. The build also writes them into each page's HTML
 *  (scripts/prerender-seo.mjs), so they are there before any script runs. */

export const SITE_NAME = 'JHS'
export const SITE_URL = 'https://jhsassociates.in'
export const DEFAULT_OG_IMAGE = `${SITE_URL}/Uploads/logo.webp`

import { PARTNER_PROFILES, ADVISER_SLUGS, ASSOCIATE_PARTNER_SLUGS } from './partnerProfiles'

export interface RouteMeta {
  title: string
  description: string
  /** Picture used when the page is shared; the logo when not set */
  image?: string
}

export const DEFAULT_META: RouteMeta = {
  title: 'JHS & Associates LLP | Chartered Accountants',
  description: 'JHS & Associates LLP, Chartered Accountants, established 1981. Audit, taxation, consulting, corporate finance and outsourcing from 14 offices in India.',
}

/** One entry per partner profile page (/about/leadership/<name>) */
const PROFILE_SEO: Record<string, RouteMeta> = Object.fromEntries(
  PARTNER_PROFILES.map((p) => {
    const role = ADVISER_SLUGS.has(p.slug) ? 'Advisory Board Member' : ASSOCIATE_PARTNER_SLUGS.has(p.slug) ? 'Associate Partner' : 'Partner'
    const description = p.area
      ? `${p.siteName}, ${role} at JHS & Associates LLP, Chartered Accountants. ${p.area}.`
      : `${p.siteName}, ${role} at JHS & Associates LLP, Chartered Accountants: qualifications, experience and areas of work.`
    return [
      `/about/leadership/${p.slug}`,
      {
        title: `${p.siteName} | ${role} | JHS & Associates`,
        description: description.length > 158 ? `${description.slice(0, 155).replace(/[ ,;:.]+\S*$/, '')}...` : description,
        ...(p.photo ? { image: `${SITE_URL}${p.photo.src}` } : {}),
      },
    ]
  }),
)

export const SEO_META: Record<string, RouteMeta> = {
  '/': { title: 'JHS & Associates LLP | Chartered Accountants in India', description: 'JHS & Associates LLP, Chartered Accountants, established 1981. Audit, taxation, consulting, corporate finance and outsourcing from 14 offices in India.' },

  // Spotlight
  '/ai-automation': { title: 'AI and Automation in Audit and Advisory Work | JHS', description: 'How JHS & Associates LLP uses automation and AI-assisted tools in audit, tax and advisory work, with review by qualified professionals.' },
  '/alumni': { title: 'JHS Alumni: Stay in Touch with the Firm | JHS & Associates', description: 'A contact form for former team members of JHS & Associates LLP, Chartered Accountants, to stay in touch with the firm.' },
  '/solutions': { title: 'Professional Service Solutions in India | JHS & Associates', description: 'Solutions from JHS & Associates LLP that bring together audit, tax, advisory and technology services.' },

  // Cities
  '/city/mumbai': { title: 'Chartered Accountants in Mumbai: Andheri Office | JHS', description: 'JHS & Associates LLP head office in Andheri (East), Mumbai: audit, tax and advisory services, address and contact details.' },
  '/city/mazgaon': { title: 'Chartered Accountants in Mazgaon, Mumbai | JHS & Associates', description: 'JHS & Associates LLP office in Mazgaon, Mumbai 400010: address, email, telephone and the services offered by the firm.' },
  '/city/masjid-bunder': { title: 'Chartered Accountants in Masjid Bunder, Mumbai | JHS', description: 'JHS & Associates LLP office at P. D\'Mello Road, Masjid Bunder, Mumbai 400009: address, contact details and services.' },
  '/city/kalyan': { title: 'Chartered Accountants in Kalyan (West) | JHS & Associates', description: 'JHS & Associates LLP office on Murbad Road, Kalyan (West) 421301: address, email, telephone and services.' },
  '/city/delhi': { title: 'Chartered Accountants in Delhi NCR: Office | JHS LLP', description: 'JHS & Associates LLP Delhi office at DLF Centre, Savitri Cinema Complex: audit, tax and advisory services and contact details.' },
  '/city/bengaluru': { title: 'Chartered Accountants in Bengaluru: Office | JHS LLP', description: 'JHS & Associates LLP Bengaluru office at AECS Layout: audit, tax and advisory services, address and contact details.' },
  '/city/gujarat': { title: 'Chartered Accountants in Gujarat and Vadodara | JHS', description: 'JHS & Associates LLP offices in Ahmedabad, Vadodara, Rajkot, Surat and Vapi: services, partners and contact details.' },
  '/city/ahmedabad': { title: 'Chartered Accountants in Ahmedabad: Office | JHS LLP', description: 'JHS & Associates LLP office at Swati Clover, Shilaj Circle, Ahmedabad 380054: address, contact details and services.' },
  '/city/rajkot': { title: 'Chartered Accountants in Rajkot: Office | JHS & Associates', description: 'JHS & Associates LLP office at Kings Heights, near Amin Marg, Rajkot 360001: address, contact details and services.' },
  '/city/surat': { title: 'Chartered Accountants in Surat: Office | JHS & Associates', description: 'JHS & Associates LLP office at Shubh Square, Lal Darwaja, Surat 395003: address, contact details and services.' },
  '/city/vapi': { title: 'Chartered Accountants in Vapi: Office | JHS & Associates LLP', description: 'JHS & Associates LLP office at Saga Casa, Daulat Nagar, Vapi 396215: address, contact details and services.' },
  '/city/hyderabad': { title: 'Chartered Accountants in Hyderabad: Office | JHS LLP', description: 'JHS & Associates LLP Hyderabad office at Ameerpet: audit, tax and advisory services, address and contact details.' },
  '/city/kolkata': { title: 'Chartered Accountants in Kolkata: Office | JHS & Associates', description: 'JHS & Associates LLP Kolkata office at Camac Street: audit, tax and advisory services, address and contact details.' },
  '/city/chennai': { title: 'Chartered Accountants in Chennai: Office | JHS & Associates', description: 'JHS & Associates LLP Chennai office at T. Nagar: audit, tax and advisory services, address and contact details.' },

  // Services
  '/services/outsourcing': { title: 'Accounting and Process Outsourcing Services | JHS LLP', description: 'Accounting, payroll, compliance and process outsourcing services from JHS & Associates LLP, Chartered Accountants.' },
  '/services/consulting': { title: 'Business and Management Consulting Services | JHS LLP', description: 'Business, risk and management consulting services from JHS & Associates LLP, Chartered Accountants, across India.' },
  '/services/taxation': { title: 'Taxation Services: Direct Tax and GST | JHS & Associates LLP', description: 'Direct tax, GST, transfer pricing, compliance and litigation support from JHS & Associates LLP, Chartered Accountants.' },
  '/services/assurance': { title: 'Audit and Assurance Services in India | JHS & Associates LLP', description: 'Statutory audit, internal audit and assurance services from JHS & Associates LLP, Chartered Accountants.' },
  '/services/it-assurance': { title: 'IT Assurance, IT Audit and Cyber Reviews | JHS & Associates', description: 'IT audit, information security and technology assurance services from JHS & Associates LLP, Chartered Accountants.' },
  '/services/single-window-assistance': { title: 'Single Window Assistance for Businesses | JHS & Associates', description: 'Registrations, licences, tax enrolments and ongoing compliance through one point of contact at JHS & Associates LLP.' },
  '/services/soc-attestation': { title: 'SOC 1 and SOC 2 Attestation Services | JHS & Associates LLP', description: 'SOC 1 and SOC 2 readiness and reporting services from JHS & Associates LLP, Chartered Accountants.' },
  '/services/corporate-finance': { title: 'Corporate Finance Advisory Services | JHS & Associates LLP', description: 'Capital raising, mergers and acquisitions, valuation and corporate finance advisory from JHS & Associates LLP.' },
  '/services/startups-msmes': { title: 'Services for Start-ups and MSMEs in India | JHS & Associates', description: 'Accounting, compliance, governance and secretarial services for start-ups and MSMEs from JHS & Associates LLP.', image: `${SITE_URL}/Uploads/Startup-Hero-Bg.webp` },
  '/services/compliance-learning': { title: 'Compliance Training and Learning Programmes | JHS LLP', description: 'Compliance training and learning programmes from JHS & Associates LLP, Chartered Accountants.' },
  '/services/learning-development': { title: 'Learning and Development Programmes | JHS & Associates LLP', description: 'Learning and development programmes in finance, audit and compliance from JHS & Associates LLP.' },

  // Financial services
  '/sectors/financial-services/banking': { title: 'Audit and Advisory for the Banking Sector | JHS & Associates', description: 'Audit, risk and advisory services for banks from JHS & Associates LLP, Chartered Accountants.' },
  '/sectors/financial-services/mutual-funds': { title: 'Audit and Advisory for Mutual Funds | JHS & Associates LLP', description: 'Audit and advisory services for mutual funds and asset management companies from JHS & Associates LLP.' },
  '/sectors/financial-services/broking': { title: 'Audit and Advisory for Stock Broking Firms | JHS LLP', description: 'Audit, compliance and advisory services for brokers and capital market intermediaries from JHS & Associates LLP.' },
  '/sectors/financial-services/family-oriented-businesses': { title: 'Advisory for Family-Owned Businesses | JHS & Associates LLP', description: 'Accounting, governance, succession and tax advisory services for family-owned businesses from JHS & Associates LLP.' },
  '/sectors/financial-services/insurance': { title: 'Audit and Advisory for the Insurance Sector | JHS LLP', description: 'Audit, compliance and advisory services for insurers and intermediaries from JHS & Associates LLP.' },
  '/sectors/financial-services/digital-currency': { title: 'Advisory for Virtual Digital Asset Businesses | JHS', description: 'Accounting, tax and compliance advisory for digital currency and virtual digital asset businesses from JHS & Associates LLP.' },
  '/sectors/financial-services/nbfc': { title: 'Audit and Advisory Services for NBFCs | JHS & Associates LLP', description: 'Audit, RBI compliance and advisory services for non-banking financial companies from JHS & Associates LLP.' },
  '/sectors/financial-services/portfolio-management': { title: 'Advisory for Portfolio Management Services | JHS LLP', description: 'Audit, compliance and advisory services for portfolio management service providers from JHS & Associates LLP.' },
  '/sectors/financial-services/venture-capital': { title: 'Audit and Advisory for Venture Capital Funds | JHS', description: 'Audit, tax and advisory services for venture capital funds and their investee companies from JHS & Associates LLP.' },

  // Consumer
  '/sectors/consumer/housing': { title: 'Audit and Advisory for the Housing Sector | JHS & Associates', description: 'Audit and advisory services for housing and housing finance businesses from JHS & Associates LLP.' },
  '/sectors/consumer/gems-jewellery': { title: 'Audit and Advisory for Gems and Jewellery | JHS & Associates', description: 'Audit, tax and advisory services for the gems and jewellery industry from JHS & Associates LLP.' },
  '/sectors/consumer/real-estate': { title: 'Audit and RERA Services for Real Estate | JHS & Associates', description: 'Audit, RERA compliance and advisory services for real estate developers from JHS & Associates LLP.' },
  '/sectors/consumer/retail': { title: 'Audit and Advisory for Retail Businesses | JHS & Associates', description: 'Audit, tax and advisory services for retail and consumer businesses from JHS & Associates LLP.' },
  '/sectors/consumer/oil-gas-industry': { title: 'Audit and Advisory for Oil and Gas Companies | JHS', description: 'Audit, risk and advisory services for oil and gas companies from JHS & Associates LLP.' },
  '/sectors/consumer/fmcg': { title: 'Audit and Advisory for FMCG Companies | JHS & Associates LLP', description: 'Audit, tax and advisory services for fast-moving consumer goods companies from JHS & Associates LLP.' },
  '/sectors/consumer/commodity': { title: 'Audit and Advisory for Commodity Businesses | JHS LLP', description: 'Audit and advisory services for commodity trading and processing businesses from JHS & Associates LLP.' },

  // Media and technology
  '/sectors/media-technology/media': { title: 'Audit and Advisory for Media Companies | JHS & Associates', description: 'Audit, tax and advisory services for media and entertainment companies from JHS & Associates LLP.' },
  '/sectors/media-technology/it-system-audit': { title: 'IT System Audit for Technology Businesses | JHS & Associates', description: 'IT systems audit services for technology-driven businesses from JHS & Associates LLP, Chartered Accountants.' },
  '/sectors/media-technology/it-tes': { title: 'Audit and Advisory for IT and ITeS Companies | JHS', description: 'Audit, tax and advisory services for IT and IT-enabled services companies from JHS & Associates LLP.' },

  // Other sectors
  '/sectors/other/healthcare': { title: 'Audit and Advisory for Healthcare Businesses | JHS', description: 'Audit and advisory services for hospitals and healthcare businesses from JHS & Associates LLP.' },
  '/sectors/other/construction': { title: 'Audit and Advisory for Construction Firms | JHS & Associates', description: 'Audit, tax and advisory services for construction and infrastructure companies from JHS & Associates LLP.' },
  '/sectors/other/ngo': { title: 'Audit and Compliance Services for NGOs | JHS & Associates', description: 'Audit, FCRA and other compliance services for NGOs and non-profit organisations from JHS & Associates LLP.' },
  '/sectors/other/manufacturing': { title: 'Audit and Advisory for Manufacturing | JHS & Associates LLP', description: 'Audit, tax and advisory services for manufacturing businesses from JHS & Associates LLP, Chartered Accountants.' },
  '/sectors/other/logistics': { title: 'Audit and Advisory for Logistics Companies | JHS LLP', description: 'Audit and advisory services for logistics and supply chain companies from JHS & Associates LLP.' },

  // Insights
  '/resources': { title: 'Knowledge Resources on Audit and Tax | JHS & Associates LLP', description: 'Guides, white papers and reference material on audit, tax and regulatory topics from JHS & Associates LLP.' },
  '/white-papers': { title: 'White Papers on Tax and Regulation | JHS & Associates LLP', description: 'White papers on tax, regulatory and business topics prepared by the team at JHS & Associates LLP.' },
  '/reg-watch': { title: 'Reg-Watch: SEBI, RBI, MCA and GST Circulars | JHS LLP', description: 'Circulars and notifications from SEBI, RBI, MCA, GST and other regulators, listed and summarised by JHS.', image: `${SITE_URL}/Uploads/RegWatch-Hero-Bg.webp` },
  '/regulatory': { title: 'Regulatory and Compliance Updates for India | JHS LLP', description: 'Regulatory and compliance updates for businesses in India, compiled by JHS & Associates LLP.' },
  '/articles': { title: 'Articles on Taxation, Audit and Business | JHS & Associates', description: 'Articles on taxation, audit, regulation and business topics from JHS & Associates LLP.' },
  '/case-studies': { title: 'Case Studies in Audit, Risk and Compliance | JHS LLP', description: 'Anonymised case notes on audit, risk, governance and compliance assignments, published for general information.' },
  '/thought-leadership': { title: 'Perspectives from Partners and Teams | JHS & Associates LLP', description: 'Perspectives on governance, regulation and business from the partners and teams of JHS & Associates LLP.' },
  '/newsletters': { title: 'Newsletters on Tax and Regulatory Changes | JHS & Associates', description: 'Periodic newsletters on tax, regulatory and business developments from JHS & Associates LLP.' },
  '/blog': { title: 'Blog on Tax, Audit and Business Topics | JHS & Associates', description: 'Posts on tax, audit, compliance and business topics from JHS & Associates LLP, Chartered Accountants.' },
  '/podcasts': { title: 'Podcasts on Business, Tax and Leadership | JHS & Associates', description: 'Podcast episodes on business, tax, leadership and advisory topics from JHS & Associates LLP.', image: `${SITE_URL}/Uploads/Podcast-Hero-Bg.webp` },
  '/excellencia': { title: 'JHS Knowledge Library: Professional Reading | JHS LLP', description: 'The JHS Knowledge Library: reading material on professional and regulatory topics from JHS & Associates LLP.' },
  '/events': { title: 'Seminars, Webinars and Firm Events | JHS & Associates LLP', description: 'Upcoming and past seminars, webinars and events of JHS & Associates LLP, Chartered Accountants.', image: `${SITE_URL}/Uploads/Events-Hero-Bg.webp` },

  // About
  '/about/our-story': { title: 'Our Story: Chartered Accountants since 1981 | JHS LLP', description: 'The history of JHS & Associates LLP, a firm of Chartered Accountants in practice since 1981.' },
  '/about/mission-vision': { title: 'Our Mission, Vision and Values | JHS & Associates LLP', description: 'The mission, vision and values that guide the work of JHS & Associates LLP, Chartered Accountants.' },
  '/about/leadership': { title: 'Leadership Team: Partners and Advisors | JHS & Associates', description: 'The Governance Council, partners and advisors of JHS & Associates LLP, with qualifications and practice areas.', image: `${SITE_URL}/Uploads/leadership-hero-clean.webp` },
  ...PROFILE_SEO,
  '/about/csr': { title: 'Corporate Social Responsibility at JHS & Associates', description: 'Community and social responsibility activities of JHS & Associates LLP, Chartered Accountants.' },
  '/about/careers': { title: 'Careers and CA Articleship Openings | JHS & Associates LLP', description: 'Open positions and CA articleship opportunities at JHS & Associates LLP, and how to apply.', image: `${SITE_URL}/Uploads/Career-Hero-Bg.webp` },
  '/about/our-offices': { title: 'Our 14 Offices Across India | JHS & Associates LLP', description: 'Addresses and contact details of the 14 offices of JHS & Associates LLP, Chartered Accountants, in India.' },

  // Contact and legal
  '/contact': { title: 'Contact JHS & Associates LLP: 14 Offices | JHS & Associates', description: 'Contact JHS & Associates LLP, Chartered Accountants. Send a message, choose a preferred office or call us.' },
  '/request-proposal': { title: 'Proposal Enquiry Form | JHS & Associates LLP, India', description: 'Send a proposal enquiry to JHS & Associates LLP with your requirements. No account is needed.', image: `${SITE_URL}/Uploads/proposal-hero.webp` },
  '/book-appointment': { title: 'Request an Appointment | JHS & Associates LLP, India', description: 'Request an appointment with JHS & Associates LLP, Chartered Accountants, at one of our offices or online.' },
  '/feedback': { title: 'Client Feedback Form | JHS & Associates LLP Mumbai', description: 'Share feedback about working with JHS & Associates LLP, Chartered Accountants.' },
  '/unsubscribe': { title: 'Email preferences | JHS', description: 'Manage the JHS new-insight emails you receive.' },
  '/rights-and-grievance': { title: 'Data Rights and Grievance Form | JHS & Associates LLP', description: 'Raise a personal data request or grievance with JHS & Associates LLP.' },
  '/my-account': { title: 'My account data | JHS', description: 'View and manage the data held in your JHS website account.' },
  '/referee-notice': { title: 'Notice to Referees | JHS & Associates LLP', description: 'How JHS & Associates LLP handles the details of people named as referees.' },
  '/sub-processors': { title: 'Our Processors | JHS', description: 'The companies that process personal data on behalf of JHS & Associates LLP.' },
  '/privacy-policy': { title: 'Website Privacy Policy | JHS & Associates LLP, India', description: 'The privacy policy of the JHS & Associates LLP website and how personal data is handled.' },
  '/terms-and-conditions': { title: 'Terms and Conditions of Website Use | JHS & Associates LLP', description: 'Terms and conditions for using the website of JHS & Associates LLP, Chartered Accountants.' },
  '/terms-of-business': { title: 'Terms of Business for Client Engagements | JHS & Associates', description: 'Terms of business that apply to engagements with JHS & Associates LLP, Chartered Accountants.' },
  '/posh-policy': { title: 'POSH Policy and Internal Committee | JHS & Associates LLP', description: 'The JHS Prevention of Sexual Harassment policy, Internal Committee and how to file a complaint.' },
  '/compliance-calendar-2026': { title: 'Annual Compliance Calendar 2026: Due Dates | JHS LLP LLP', description: 'Key statutory due dates for 2026 under GST, Income Tax, Company Law, FEMA, RBI, SEBI and Labour Codes.', image: `${SITE_URL}/Uploads/Compliance-Hero-Bg.webp` },

  // Standalone articles
  '/articles/boardrooms-in-transition': { title: 'Boardrooms in Transition: Governance Changes | JHS', description: 'How Indian boardrooms are changing with new governance and regulatory expectations.' },
  '/resources/data-governance-rule-6': { title: 'The Rule 6 Maze: DPDP Security Safeguards | JHS & Associates', description: 'A perspective on Rule 6 of the DPDP Rules for CEOs and chairpersons, and what it means for compliance.', image: `${SITE_URL}/Uploads/insight-data-governance.webp` },
  '/technology/investment-opportunities-india': { title: 'Investment Opportunities in India | JHS & Associates LLP', description: 'An overview of investment opportunities across sectors in India, for general information.' },
  '/sustainability/green-transition': { title: 'The Green Transition for Businesses | JHS Insights', description: 'How businesses are approaching the transition to more sustainable operations.' },
  '/digital/digital-twins': { title: 'Digital Twins in Business Operations | JHS & Associates LLP', description: 'How digital twin technology is changing business operations and decision-making.' },
  '/regulatory/sebi-draft-circular': { title: 'SEBI Draft Circular: What It Proposes | JHS & Associates LLP', description: 'A summary of a SEBI draft circular and its implications for market participants.' },
  '/regulatory/rbi-cooling-off-period': { title: 'RBI Cooling-Off Period Explained | JHS & Associates LLP', description: 'What the RBI cooling-off period requirement says and how it affects those it applies to.' },

  // Case studies
  '/case-studies/casp': { title: 'Compliance Assurance & Self Certification… | Case Study', description: 'Compliance Assurance & Self Certification Programme: an anonymised case note from JHS & Associates LLP, published for general information.' },
  '/case-studies/vendor-monitoring-audit': { title: 'Vendor Monitoring Audit | Case Study | JHS & Associates LLP', description: 'Vendor Monitoring Audit: an anonymised case note from JHS & Associates LLP, published for general information.' },
  '/case-studies/fixed-asset-management-healthcare': { title: 'Fixed Asset Management — Hospital & Healthcare | Case Study', description: 'Fixed Asset Management — Hospital & Healthcare: an anonymised case note from JHS & Associates LLP, published for general information.' },
  '/case-studies/ssae16-review': { title: 'SSAE 16 Review | Case Study | JHS & Associates LLP', description: 'SSAE 16 Review: an anonymised case note from JHS & Associates LLP, published for general information.' },
  '/case-studies/governance-of-risk-media': { title: 'Governance of Risk — Media & Technology Company | Case Study', description: 'Governance of Risk — Media & Technology Company: an anonymised case note from JHS & Associates LLP, published for general information.' },
  '/case-studies/revenue-assurance-program': { title: 'Revenue Assurance Program | Case Study | JHS & Associates', description: 'Revenue Assurance Program: an anonymised case note from JHS & Associates LLP, published for general information.' },
  '/case-studies/governance-review-pricing': { title: 'Governance Review — Pricing & Cost Review | Case Study | JHS', description: 'Governance Review — Pricing & Cost Review: an anonymised case note from JHS & Associates LLP, published for general information.' },
  '/case-studies/increasing-per-person-productivity': { title: 'Increasing Per Person Productivity | Case Study | JHS', description: 'Increasing Per Person Productivity: an anonymised case note from JHS & Associates LLP, published for general information.' },
  '/case-studies/payroll-audit-caat': { title: 'Payroll Audit Through CAAT | Case Study | JHS & Associates', description: 'Payroll Audit Through CAAT: an anonymised case note from JHS & Associates LLP, published for general information.' },
  '/case-studies/financial-stability-review': { title: 'Financial Stability Review | Case Study | JHS & Associates', description: 'Financial Stability Review: an anonymised case note from JHS & Associates LLP, published for general information.' },
  '/case-studies/centralised-concurrent-review': { title: 'Centralised Concurrent Review | Case Study | JHS', description: 'Centralised Concurrent Review: an anonymised case note from JHS & Associates LLP, published for general information.' },
  '/case-studies/regulatory-compliance-insurance': { title: 'Regulatory Compliance & Self Assessment Model… | Case Study', description: 'Regulatory Compliance & Self Assessment Model Implementation: an anonymised case note from JHS & Associates LLP, published for general information.' },
  '/case-studies/financial-modelling': { title: 'Financial Modelling | Case Study | JHS & Associates LLP', description: 'Financial Modelling: an anonymised case note from JHS & Associates LLP, published for general information.' },
  '/case-studies/internal-audit-infra': { title: 'Internal Audit — Infrastructure & Real Estate | Case Study', description: 'Internal Audit — Infrastructure & Real Estate: an anonymised case note from JHS & Associates LLP, published for general information.' },
  '/case-studies/business-excellence-esop': { title: 'Business Excellence — E-SOPs | Case Study | JHS & Associates', description: 'Business Excellence — E-SOPs: an anonymised case note from JHS & Associates LLP, published for general information.' },
  '/case-studies/sop-outsourcing-support': { title: 'SOP & Outsourcing Support | Case Study | JHS & Associates', description: 'SOP & Outsourcing Support: an anonymised case note from JHS & Associates LLP, published for general information.' },
  '/case-studies/governance-of-risk-broking': { title: 'Governance of Risk — Broking Company | Case Study | JHS', description: 'Governance of Risk — Broking Company: an anonymised case note from JHS & Associates LLP, published for general information.' },
  '/case-studies/ifc-framework-implementation': { title: 'IFC Framework Implementation | Case Study | JHS & Associates', description: 'IFC Framework Implementation: an anonymised case note from JHS & Associates LLP, published for general information.' },
  '/case-studies/process-efficiency-sop': { title: 'Process Efficiency Enhancement Through SOP | Case Study', description: 'Process Efficiency Enhancement Through SOP: an anonymised case note from JHS & Associates LLP, published for general information.' },
}
