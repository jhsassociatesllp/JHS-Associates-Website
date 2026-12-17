/** Questions shown on the homepage; the search tags are generated from the same text. */

interface FAQItem {
  q: string;
  a: string;
}

interface FAQCategory {
  label: string;
  items: FAQItem[];
}

export const FAQS: FAQCategory[] = [
  {
    label: "About JHS",
    items: [
      {
        q: "What is JHS?",
        a: "JHS & Associates LLP is a firm of Chartered Accountants with its head office in Mumbai. We provide a comprehensive suite of services including Assurance, Taxation, Consulting, Corporate Finance, Outsourcing, and Regulatory Advisory to clients in sectors ranging from financial services and manufacturing to healthcare and NGOs.",
      },
      {
        q: "How long has JHS been in practice?",
        a: "JHS has been in practice since 1981, more than 45 years, serving clients across India's evolving regulatory and business landscape.",
      },
      {
        q: "How many offices does JHS have across India?",
        a: "JHS has 14 offices in India: Andheri, Mazgaon and Masjid Bunder in Mumbai, Kalyan, Ahmedabad, Vadodara, Rajkot, Surat, Vapi, Delhi, Hyderabad, Bengaluru, Kolkata and Chennai.",
      },
      {
        q: "What industries does JHS serve?",
        a: "We serve a broad spectrum of industries including Banking & Financial Services, Manufacturing, Real Estate, Healthcare, Retail, Construction, Media & Technology, NGOs, Logistics, Oil & Gas, and more. Our work takes account of each sector's regulations.",
      },
    ],
  },
  {
    label: "Our Services",
    items: [
      {
        q: "What core services does JHS offer?",
        a: "Our core service lines include IT Assurance, Tax & GST Advisory, Financial Reporting, Risk & Governance, Outsourcing (Accounting, Payroll & Compliance), Single Window Assistance, SOC Attestation, Corporate Finance, and Compliance Learning. Each service line has its own team.",
      },
      {
        q: "Do you provide services to international clients or businesses with cross-border operations?",
        a: "Yes. JHS assists multinational corporations and businesses with cross-border operations through international tax structuring, transfer pricing advisory, foreign exchange compliance (FEMA), and assistance with setting up business entities in India.",
      },
      {
        q: "What is Single Window Assistance?",
        a: "Single Window Assistance is a unified, end-to-end service designed to help businesses — particularly those entering or expanding within India — manage all regulatory, compliance, and operational setup requirements through one dedicated point of contact. It covers entity formation, registrations, licences, tax enrolments, and ongoing compliance management.",
      },
      {
        q: "Does JHS offer Risk & Governance advisory?",
        a: "Yes. Our Risk & Governance practice helps organisations identify, assess, and mitigate enterprise risks while establishing robust internal controls and corporate governance frameworks. We conduct internal audits, risk assessments, board-level governance reviews, and compliance audits tailored to regulatory requirements.",
      },
    ],
  },
  {
    label: "Working with JHS",
    items: [
      {
        q: "How can I engage JHS for professional services?",
        a: "You can reach out to us through the Contact page on our website, or send a proposal enquiry using the enquiry form. No account is needed. Our team will review your requirements and connect you with the right practice lead to discuss scope, timelines, and fee arrangements.",
      },
      {
        q: "How do I send a proposal enquiry?",
        a: "Use the 'Proposal Enquiry' button on the homepage or open the enquiry page. Complete the form with details about your organisation, the services required, and any relevant deadlines. Our team typically acknowledges receipt within one business day and follows up to discuss your requirements in detail.",
      },
      {
        q: "Does JHS offer internship or career opportunities?",
        a: "Yes. JHS actively recruits Chartered Accountants, CA Articleship trainees, and professionals across finance, tax, audit, and consulting. Visit the Careers page to explore current openings and submit your application, or use the 'Join Our Team' button on the homepage.",
      },
      {
        q: "Will my information remain confidential?",
        a: "Yes. All information shared with JHS — whether during engagement discussions or in the course of delivering services — is treated as confidential in accordance with the professional standards of the Institute of Chartered Accountants of India (ICAI).",
      },
    ],
  },
  {
    label: "Compliance & Regulatory",
    items: [
      {
        q: "How does JHS stay updated with regulatory and legislative changes?",
        a: "Our knowledge team monitors changes across SEBI, RBI, MCA, ICAI, Income Tax, GST, and other regulatory bodies. We publish alerts, in-depth articles, white papers, and regulatory briefings through our Insights platform for general information.",
      },
      {
        q: "What is the DPDP Act and how can JHS help?",
        a: "The Digital Personal Data Protection (DPDP) Act, 2023, along with the DPDP Rules, 2025, introduces mandatory obligations for Data Fiduciaries around consent management, data security, and breach notification. JHS can assist with DPDP gap assessments, privacy framework implementation, third-party processor due diligence, and board-level reporting under Rule 6.",
      },
      {
        q: "Can JHS assist with SEBI and RBI regulatory compliance?",
        a: "Yes. We provide regulatory compliance support for entities regulated by SEBI (such as mutual funds, portfolio managers, brokers, and investment advisers) and RBI (such as banks, NBFCs, and co-operative banks). Our services include compliance audits, regulatory filings, FEMA advisory, and assistance in responding to regulatory queries.",
      },
      {
        q: "Does JHS assist with GST compliance and disputes?",
        a: "Yes. Our Tax & GST Advisory team offers GST compliance services including registration, return filing, input tax credit reconciliation, GST audits, and representation before tax authorities in case of disputes, assessments, or appeals. We also advise on GST structuring for complex business transactions.",
      },
    ],
  },
];
