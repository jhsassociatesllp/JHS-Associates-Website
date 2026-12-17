/**
 * Firm particulars and published facts. Every page reads them from here, so one edit changes the whole site.
 * Keep them identical to the firm's ICAI records.
 */

/** The registered office exactly as the legal pages state it. The footer and the legal pages all read it from here. */
export const FIRM_ADDRESS = 'C - 701, Mary Ellen, Ceasars Cross Road, Amboli, Andheri (W), Mumbai – 400058'

/** The office address shown in the footer's Contact block (the Andheri (East) head office). */
export const FIRM_CONTACT_ADDRESS = 'B Wing, 4th Floor, Navkar Chambers, Marol Naka Metro Station, Andheri (East), Mumbai – 400059'

export const FIRM_NAME ='JHS & Associates LLP'
export const FIRM_DESIGNATION = 'Chartered Accountants'
/** ICAI Firm Registration Number and LLP Identification Number, as stated in the Terms & Conditions page. */
export const FIRM_FRN = '133288W/W100099'
export const FIRM_LLPIN = 'AAE-6757'
export const FIRM_ESTABLISHED = 1981

/** The one positioning line used across the site: factual, no superlatives. */
export const FIRM_LINE = `${FIRM_NAME}, ${FIRM_DESIGNATION} – audit, tax and advisory services.`

export const CONTACT_EMAIL = 'connect@jhsassociates.in'
export const CONTACT_PHONE = '+91 8097095057'

/** Headline numbers. Change them here only. */
export const FIRM_FACTS = {
  years: '45+',
  clients: '1,000+',
  offices: '14',
  team: '700+',
}

export const SOCIAL_LINKS = {
  facebook: 'https://www.facebook.com/JHSAssociatesLLP',
  // To be replaced with the LinkedIn Company Page address once Marketing confirms it.
  linkedin: 'https://www.linkedin.com/in/jhsllp',
  instagram: 'https://www.instagram.com/jhsassociates_llp/',
  youtube: 'https://www.youtube.com/@JHS_India',
}
