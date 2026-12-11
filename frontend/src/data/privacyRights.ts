/**
 * The rights and the response standard exactly as published in the Privacy Policy (sections 10 and 14).
 * The Policy page and the rights / grievance form both read them from here.
 * Legal text: change only with Legal's approval (the response sentence is also in
 * backend/app/controllers/rights_request.py).
 */
export const PRIVACY_RIGHTS = [
  { id: 'access', title: 'Right to access', text: 'Request a summary of the Personal Data We hold about You and the Processing activities undertaken in respect of it.' },
  { id: 'correction', title: 'Right to correction and completion', text: 'Request correction of inaccurate or misleading Personal Data, completion of incomplete Personal Data, and updating of Personal Data.' },
  { id: 'erasure', title: 'Right to erasure', text: 'Request erasure of Personal Data that is no longer necessary for the purpose for which it was collected, subject to Our legal, regulatory, and professional retention obligations described in Section 4.' },
  { id: 'grievance', title: 'Right to grievance redressal', text: 'Register a grievance regarding the handling of Your Personal Data with Our Grievance Officer (Section 14) before escalating the matter to the Data Protection Board of India. We will respond to Your grievance within ninety (90) days of receiving it.' },
  { id: 'nomination', title: 'Right to nominate', text: 'Nominate another individual to exercise Your rights under the DPDP Act in the event of Your death or incapacity, by writing to Us at the contact details in Section 14.' },
  { id: 'withdrawal', title: 'Right to withdraw consent', text: 'Where Processing is based on Your consent, withdraw such consent at any time, as easily as it was given (for example, by writing to Us at the contact details in Section 14 or by using the unsubscribe link or cookie preference tool, where available), without affecting the lawfulness of Processing carried out before withdrawal, and without affecting Our right to continue Processing to the extent permitted on another lawful basis (for example, a legal obligation).' },
] as const

export const RESPONSE_STANDARD = 'The Firm will acknowledge and respond to grievances within ninety (90) days of receipt, or within any shorter timeline prescribed under the DPDP Act and rules made thereunder.'

export const BOARD_COMPLAINT = 'If You remain dissatisfied with Our response, You may complain to the Data Protection Board of India in the manner prescribed under the DPDP Act and the rules made thereunder.'
