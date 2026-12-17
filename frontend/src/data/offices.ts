/**
 * The firm's 14 offices. The contact page, office pages, search tags and sitemap all read this list,
 * so each office has one name and one address everywhere.
 */
export interface Office {
  id: string
  /** Name shown to visitors */
  name: string
  city: string
  state: string
  address: string
  postalCode: string
  email: string
  /** The page describing this office */
  path: string
  lat?: number
  lng?: number
}

export const OFFICE_LIST: Office[] = [
  { id: 'andheri', name: 'Andheri (East) Head Office', city: 'Mumbai', state: 'Maharashtra', address: 'Unit No. B-406 to 410, 4th floor, Navkar Chambers, Marol Naka Metro Station, Andheri (East). Maharashtra – 400059', postalCode: '400059', email: 'connect@jhsassociates.in', path: '/city/mumbai', lat: 19.1073677, lng: 72.8804167 },
  { id: 'mazgaon', name: 'Mazgaon', city: 'Mumbai', state: 'Maharashtra', address: 'Shop No. 11A, 345, New Sai Niketan CHS Ltd. Dr Mascarenhas Road, Mazgaon, Mumbai – 400010', postalCode: '400010', email: 'mazgaon@jhsassociates.in', path: '/city/mazgaon' },
  { id: 'masjid-bunder', name: 'Masjid Bunder', city: 'Mumbai', state: 'Maharashtra', address: 'Unit No.402, 4th floor, Nav Vyapar Bhavan, 49 P.D’mello Road, MB, Maharashtra - 400009', postalCode: '400009', email: 'masjidbunder@jhsassociates.in', path: '/city/masjid-bunder' },
  { id: 'kalyan', name: 'Kalyan', city: 'Kalyan', state: 'Maharashtra', address: 'Unit No 11-12,Regency Avenue, Murbad Road Kalyan (West). Maharashtra - 421301', postalCode: '421301', email: 'kalyan@jhsassociates.in', path: '/city/kalyan' },
  { id: 'ahmedabad', name: 'Ahmedabad', city: 'Ahmedabad', state: 'Gujarat', address: 'Level 10, 1016–21, Swati Clover, Shilaj Circle, Sardar Patel Ring Road, Thaltej, Ahmedabad, Gujarat – 380054', postalCode: '380054', email: 'ahmedabad@jhsassociates.in', path: '/city/ahmedabad' },
  { id: 'vadodara', name: 'Vadodara', city: 'Vadodara', state: 'Gujarat', address: '4th floor, Lila Chambers, Notus Pride,Vadodara. Gujarat-390023', postalCode: '390023', email: 'vadodara@jhsassociates.in', path: '/city/gujarat' },
  { id: 'rajkot', name: 'Rajkot', city: 'Rajkot', state: 'Gujarat', address: 'B 303, Kings Heights, Vidya Kunj Society, Main Road, Near Amin Marg, Rajkot, Gujarat - 360001', postalCode: '360001', email: 'rajkot@jhsassociates.in', path: '/city/rajkot' },
  { id: 'surat', name: 'Surat', city: 'Surat', state: 'Gujarat', address: '504, 5th Floor, Shubh square. Opp Venus Hospital, Lal Darwaja, Gotalawadi Road,Gujarat  – 395003', postalCode: '395003', email: 'surat@jhsassociates.in', path: '/city/surat' },
  { id: 'vapi', name: 'Vapi', city: 'Vapi', state: 'Gujarat', address: 'Unit No.101, Saga Casa, Daulat Nagar, Vapi. Gujarat - 396215', postalCode: '396215', email: 'vapi@jhsassociates.in', path: '/city/vapi' },
  { id: 'delhi', name: 'Delhi', city: 'Delhi', state: 'Delhi', address: 'Unit No.306, DLF Centre, Savitri Cinema Complex, Delhi - 110048', postalCode: '110048', email: 'nikhel.kochhar@jhsassociates.in', path: '/city/delhi' },
  { id: 'hyderabad', name: 'Hyderabad', city: 'Hyderabad', state: 'Telangana', address: '6-3-788/36 & 37/A, "Badhe House", First Floor, Ameerpet, Durganagar, Hyderabad, Telangana - 500016', postalCode: '500016', email: 'hyderabad@jhsassociates.in', path: '/city/hyderabad' },
  { id: 'bengaluru', name: 'Bengaluru', city: 'Bengaluru', state: 'Karnataka', address: '3rd Floor, Aria, No. 541 AECS Layout Main Road, Above Costa Coffee, Bangalore – 560 037', postalCode: '560037', email: 'narayana.malla@jhsassociates.in', path: '/city/bengaluru' },
  { id: 'kolkata', name: 'Kolkata', city: 'Kolkata', state: 'West Bengal', address: 'Unit No.402, 4th floor, Vardhan Complex, 25A Camac Street, Kolkata. West Bengal - 700016', postalCode: '700016', email: 'sharad.mohata@jhsassociates.in', path: '/city/kolkata' },
  { id: 'chennai', name: 'Chennai', city: 'Chennai', state: 'Tamil Nadu', address: 'No: 43/65, South West Boag Road,T-Nagar, Chennai – 600017', postalCode: '600017', email: 'chandrasekaran@jhsassociates.in', path: '/city/chennai' },
]

export const officeById = (id: string): Office => OFFICE_LIST.find((o) => o.id === id) ?? OFFICE_LIST[0]
