/**
 * Profile pages of partners and advisers (/about/leadership/<slug>).
 * A profile belongs to the person on the Leadership page whose name is `siteName`;
 * the page shows their role, city and photo from the Leadership data and the text below.
 */

export interface ProfileSection { title: string; text?: string; items?: string[] }
export interface ProfileExpertise { title: string; text: string; focus?: string[] }

export interface PartnerProfile {
  slug: string
  /** Name as listed on the Leadership page */
  siteName: string
  firstName: string
  designation: string
  area?: string
  statement?: string
  experience?: string
  qualifications: string[]
  about: string[]
  sections: ProfileSection[]
  expertise?: ProfileExpertise[]
  sectors?: string[]
  department?: { name: string; specialisms: string[] }
  /** Portrait supplied with the profile; `blend` is for pictures on a white background */
  photo?: { src: string; blend: boolean }
}

export const PARTNER_PROFILES: PartnerProfile[] = [
  {
    "slug": "huzeifa-unwala",
    "siteName": "Huzeifa Unwala",
    "firstName": "Huzeifa",
    "designation": "Senior Partner & Founder",
    "experience": "25 years",
    "qualifications": [
      "FCA",
      "CISA",
      "Implementation of ISO 27001 (BSI)",
      "NISM (DP)",
      "NISM (Stock Brokers)"
    ],
    "about": [
      "Huzeifa is a transformational leader in the GRC practice. He has over 25 years of track record in advising clients on handling complex business problems and delivering customized solutions to clients. He is career specialist in Risk Assurance.",
      "Huzeifa currently leads a multi-skilled team of 400+ people and is involved adding value to clients across sectors in India and Globally. Erstwhile, he was a Partner & National Head of Risk Advisory Services practice of BDO in India. In his role at BDO he was responsible for various leadership initiatives that included re-structuring the practice model, scaling the practice size and talent management.",
      "Huzeifa has also worked as a Practice Director, Business Risk Services at Grant Thornton in India. Huzeifa has played leadership roles in his career mentoring large teams, serving global clients and developing practice innovations.",
      "Huzeifa is on the Board of a Community Trust and on several Advisory Boards assisting businesses in scaling up and performance measurement. He is also a Trustee Director with a multi-national company assisting them in Voluntary Liquidation procedures."
    ],
    "sections": [
      {
        "title": "Skills",
        "items": [
          "Risk-Based Internal Auditing",
          "Forensic Accounting",
          "Enterprise Risk Management Implementation",
          "Internal Financial Controls Implementation",
          "IT Assurance, including SOC attestations"
        ]
      },
      {
        "title": "Sectors Served",
        "items": [
          "Financial Services & Banking",
          "Manufacturing",
          "Media & Entertainment",
          "Health Care",
          "Not for Profit"
        ]
      },
      {
        "title": "Thought Leadership",
        "text": "Huzeifa has made several notable contributions to professional bodies like IIA, ICAI, BCAS, ISACA, C & AG, and other professional forums. He is an author and speaker and has contributed to various professional seminars, events, and industry forums."
      }
    ],
    "photo": {
      "src": "/Uploads/partner-profiles/huzeifa-unwala.webp",
      "blend": true
    }
  },
  {
    "slug": "nikhel-kochhar",
    "siteName": "Nikhel Kochhar",
    "firstName": "Nikhel",
    "designation": "Senior Partner, Delhi Office",
    "area": "Internal Audit, Risk Management, Training & Corporate Governance",
    "experience": "35 years",
    "qualifications": [
      "FCA",
      "CIA (IIA Florida, USA)"
    ],
    "about": [
      "Nikhel is a Senior Partner with JHS & Associates and was earlier Managing Partner at N. Kochhar & Co. (1990-2018) which merged with JHS & Associates in 2018.",
      "On the board of companies in India & the US, he has Chaired the Audit Committee, Risk Management Committee & Shareholder Grievances Committees of a Listed Company.",
      "Appointed as Chief Advisor at IIA India from 2018-2023. In IIA India he has held positions of COO & Chair Advocacy of IIA India (2014-18) as well as President of IIA Delhi (2014-16). Served as member of the Global Executive Leaders Team (GELT) in IIA Global. Member of the Executive Committee of the Doon School Old Boys' Society (1996-2000 & 2010-13). Also, a member of the Indian Public Schools Society (IPSS) where he was on the Selection Committee for the Board Members of The Doon School. He has been nominated as a special invitee to the Internal Audit Standards Board of the ICAI.",
      "Nikhel has over 35 years of professional expertise in Organizational Systems & Processes, Risk Management, Corporate Governance, Internal Controls & Audit and Training for ICAI, IIA & Corporate Clients."
    ],
    "sections": [
      {
        "title": "Industry Expertise",
        "items": [
          "Advertising",
          "Automotive",
          "Auto Components",
          "Aviation",
          "Banking",
          "Chemicals",
          "Education",
          "Engineering",
          "Healthcare",
          "Infrastructure",
          "IT",
          "Glass",
          "Leather",
          "Machine Tools",
          "Media",
          "NGO",
          "NBFC",
          "Pharmaceuticals",
          "Software",
          "Steel"
        ]
      }
    ],
    "photo": {
      "src": "/Uploads/partner-profiles/nikhel-kochhar.webp",
      "blend": true
    }
  },
  {
    "slug": "tasnim-tankiwala",
    "siteName": "Tasnim Tankiwala",
    "firstName": "Tasnim",
    "designation": "Partner",
    "area": "Statutory Audit, GAAP Advisory & IBC Services",
    "experience": "24+ years",
    "qualifications": [
      "FCA",
      "DISA",
      "DIRM",
      "Resolution Professional (IBBI)"
    ],
    "about": [
      "Tasnim has over 24 years of post-qualification experience in accounting, audit and consulting services. She is involved in all phases of auditing and advisory services offered by the firm.",
      "She specialises in handling statutory, tax, group reporting, internal & special audits of local & international clients across various industries, including manufacturing, trading, services, Insurance & reinsurance broking, asset management companies, ITeS, non-profit entities, optics, etc.",
      "Tasnim's IBC services include insolvency resolution, liquidation, advisory, compliance, stakeholder management & financial assessment and valuation.",
      "Has knowledge of audit in various ERP environment like SAP, Oracle, Accpack, Focus I, etc. She is Diploma in Information System (DISA) and Diploma in Insurance and Risk Management (DIRM) qualified, holding 3 Rank and 2 Rank respectively. She is a qualified Insolvency Resolution Professional from Insolvency and Bankruptcy Board of India.",
      "She has robust knowledge of Indian GAAP including Ind AS, IFRS and US GAAP. She also has robust knowledge of Companies Act, 2013, various direct and indirect tax laws and labour laws.",
      "She is a regular contributor for various attest relations publications done by the firm and is also involved in internal research on various subjects and is responsible for keeping the attest team updated with various developments and changes in the professional sphere."
    ],
    "sections": [],
    "photo": {
      "src": "/Uploads/partner-profiles/tasnim-tankiwala.webp",
      "blend": false
    }
  },
  {
    "slug": "dhanlaxmi-nair",
    "siteName": "Dhanlaxmi Nair",
    "firstName": "Dhanlaxmi",
    "designation": "Partner",
    "area": "Internal Audits, Concurrent Audits, Statutory Audits, HR Audit, Accounting & Finance, Taxation",
    "experience": "22+ years",
    "qualifications": [
      "FCA",
      "CMA",
      "M.Com",
      "NISM VI (Certification)",
      "CSR & Impact Assessment (Certification-ICAI)"
    ],
    "about": [
      "Dhanlaxmi Nair, Partner, brings 22+ years of experience across Banking, PSU, and Corporate sectors. She specializes in internal and concurrent audits, SOP development, and financial process improvement, delivering strong governance and compliance-driven solutions."
    ],
    "sections": [
      {
        "title": "Sector Experience",
        "items": [
          "Service Sector: Concurrent Audits of Banks, Statutory Audit of Banks, Internal Audit, Custody Audit, IFC Testing, and HR Audit of Pvt Ltd Companies, NBFC, PSU",
          "Manufacturing Sector: Accounting of Chemical Company.",
          "Retail Sector: Accounting, SOP creation",
          "Real estate / Construction: Accounting, Tax Audits."
        ]
      },
      {
        "title": "Major Projects",
        "items": [
          "Concurrent and Internal Audits – Banks",
          "SOP review & preparation, Operational and Accounting & Financial Process – Banks & Companies",
          "Change in method of Accounting – PSU",
          "KYC / AML audit – NBFC"
        ]
      }
    ],
    "photo": {
      "src": "/Uploads/partner-profiles/dhanlaxmi-nair.webp",
      "blend": false
    }
  },
  {
    "slug": "jamal-chatriwala",
    "siteName": "Jamal Ashraf Chatriwala",
    "firstName": "Jamal",
    "designation": "Partner",
    "area": "Risk Advisory and IPO Certification",
    "experience": "28 years",
    "qualifications": [
      "ACA",
      "Certified Process Maturity Assessor"
    ],
    "about": [
      "Jamal Ashraf Chatriwala has over 28 years of experience in risk advisory, internal audit, IFC Audit, Concurrent Audit, enterprise risk management, and IPO certification.",
      "He holds an Associate Chartered Accountant (ACA) qualification from the Institute of Chartered Accountants of India and a Bachelor of Commerce (B.Com) degree from Mumbai University.",
      "Throughout his career, he has demonstrated expertise in various domains, including internal audit, enterprise risk management, IPO independent auditor certification, SOP documentation, and process maturity assessment.",
      "He has led numerous projects in the insurance domain, IRDA compliance, BFSI operations, and process benchmarking across India, the UK, Singapore, and the USA.",
      "His skills in process excellence, business process re-engineering, and Six Sigma methodologies have contributed to significant improvements in process efficiency and customer satisfaction."
    ],
    "sections": [
      {
        "title": "Key Skills",
        "items": [
          "Internal Audit, Concurrent Audit, IFC Audit, and Forensic Audit",
          "Enterprise Risk Management & ERM Training",
          "IPO Independent Auditor Certification",
          "SOP Documentation",
          "Financial Services including Insurance Domain, Banking, Manufacturing Industry Experience",
          "BFSI Operations",
          "Process Excellence & Business Process Re-engineering",
          "Certified Business Excellence Assessor",
          "Six Sigma Master Black Belt Trained"
        ]
      }
    ],
    "photo": {
      "src": "/Uploads/partner-profiles/jamal-chatriwala.webp",
      "blend": true
    }
  },
  {
    "slug": "taher-papermintwala",
    "siteName": "Taher Pepermintwala",
    "firstName": "Taher",
    "designation": "Engagement Partner",
    "experience": "25 years",
    "qualifications": [
      "Chartered Accountant, ICAI",
      "CISA",
      "Dip IFRS, ACCA U.K",
      "Certification Course in Forensic Audit (GFSU)"
    ],
    "about": [
      "Taher has more than 25 years of professional experience in the areas of Statutory Audits, Internal Audit, Risk Advisory and IT Systems Audits. His work experience includes Internal Audits, Risk Assessment, System Audits, Indirect Taxation Compliance review ,Internal Financial Control Testing and preparation of SOP and Risk Control Matrix."
    ],
    "sections": [
      {
        "title": "Skills",
        "text": "Taher's expertise has been in working on projects relating to Statutory Audit, Information Technology audits, and Internal Audits."
      },
      {
        "title": "Sectors Served",
        "items": [
          "Financial Services & Banking",
          "Manufacturing",
          "Media & Entertainment",
          "Health Care",
          "Not for Profit"
        ]
      }
    ],
    "photo": {
      "src": "/Uploads/partner-profiles/taher-papermintwala.webp",
      "blend": true
    }
  },
  {
    "slug": "sahil-shah",
    "siteName": "Sahil Shah",
    "firstName": "Sahil",
    "designation": "Engagement Partner",
    "experience": "9+ years",
    "qualifications": [
      "ACA",
      "B.Com"
    ],
    "about": [
      "Sahil has over 9 years of post qualification experience in handling risk advisory, Internal audit and IFC implementation.",
      "He has worked with internal audit consulting firm CNK & Associates and Mazars India.",
      "He is working with JHS & Associates since January 2018."
    ],
    "sections": [
      {
        "title": "Experience",
        "items": [
          "Internal Audit of multiple clientele like Hive Carbon Zero Developers Pvt Ltd, HDB Financials, Kotak Mahindra Bank Limited, Kotak Mahindra Prime Limited, Kotak Asset Management Company Pvt Ltd, Nippon Life India Asset Management Ltd Tata Starbucks Pvt Ltd, Tata Sons Ltd, Tata Industries Ltd, Tata Services Ltd, Associated Company Ltd, HDFC Ltd, Association of Mutual Funds in India, Reliance Capital Ltd, Reliance Home Finance Limited, Reliance Commercial Finance Ltd, Nalco Champion Dai-Ichi India Private Limited and Mary Kom Regional Boxing Foundation.",
          "Vendor Audits for NBFC & Banks as per RBI Guidelines",
          "Internal Audits and Internal Financial Control Implementation for various Asset Management Companies, NBFCs, Portfolio Management Services etc,",
          "Preparation of SOPs for a Quick Restaurant Service, Section 8 Companies and Manufacturing Companies"
        ]
      },
      {
        "title": "Skills",
        "text": "Sahil's expertise has been in working on projects relating to internal audits, Vendor audits, IFC design, and operating effectiveness testing, designing risk risk-based internal audit framework, and process map documentation. He has worked extensively on engagements across diverse sectors including NBFC, MF-AMC, MF-Trustee, banking, healthcare, real estate, etc."
      },
      {
        "title": "Sectors Served",
        "items": [
          "Financial Services & Banking",
          "Manufacturing",
          "Media & Entertainment",
          "Health Care",
          "Not for Profit"
        ]
      }
    ],
    "photo": {
      "src": "/Uploads/partner-profiles/sahil-shah.webp",
      "blend": true
    }
  },
  {
    "slug": "samad-dhanani",
    "siteName": "Samad Dhanani",
    "firstName": "Samad",
    "designation": "Partner",
    "area": "Statutory Audit, GAAP Advisory & CFO Services",
    "experience": "10+ years",
    "qualifications": [
      "FCA",
      "CS",
      "M Com",
      "Associateship – Insurance Institute of India"
    ],
    "about": [
      "Samad brings over 10 years of comprehensive experience in Assurance, having worked across industries such as Banks, NBFC, Insurance & Reinsurance, Media & Entertainment, Manufacturing, Power, Infrastructure, and IT. His expertise encompasses statutory audit, GAAP advisory and implementation, governance risk and compliance, CFO services, accounting & compliance and vendor payment validation.",
      "Samad has excelled in various dynamic roles, including statutory auditor, audit support & the design & testing of financial controls. He has successfully managed both structured & unstructured assignments, including audit and certification, preparation & review of consolidated financial statements, GAAP conversion, business process consulting, control reviews, accounting manual preparation, SAP and Oracle (NetSuite) system implementation, and audit support. Additionally, Samad has excelled in Outsourced Accounting & Compliance, Vendor Payment Validation & financial consolidation services. His CFO services are comprehensive, encompassing accounting, compliance, and vendor payment validation, ensuring a holistic approach to financial management & operational efficiency.",
      "Samad's approach is client-centric, working closely with clients to tailor reviews to their specific needs. He oversees accounts and finance while ensuring compliance with taxation and applicable laws, consistently delivering value through his multifaceted expertise.",
      "His in-depth business knowledge and diverse industry background enable him to provide exceptional service to clients, driving value and fostering compliance within organizations."
    ],
    "sections": [],
    "photo": {
      "src": "/Uploads/partner-profiles/samad-dhanani.webp",
      "blend": true
    }
  },
  {
    "slug": "amitkumar-more",
    "siteName": "Amit More",
    "firstName": "Amitkumar",
    "designation": "Advisory Board Member",
    "statement": "A Cybersecurity Leader driving strategic transformation across cyber resilience, governance, risk, compliance and digital trust, enabling organisations to build secure, agile and future-ready ecosystems.",
    "qualifications": [],
    "about": [
      "A Cybersecurity Leader driving strategic transformation across cyber resilience, governance, risk, compliance and digital trust. Amitkumar focuses on enabling organisations to build secure, agile and future-ready digital ecosystems.",
      "His areas of focus span cybersecurity business leadership, offensive and defensive security, governance and regulatory compliance, AI security and data privacy."
    ],
    "sections": [],
    "expertise": [
      {
        "title": "Cybersecurity Strategy & Business Leadership",
        "text": "Strategic expertise in developing and driving cybersecurity business initiatives, solution positioning, go-to-market strategies and enterprise security capabilities.",
        "focus": [
          "SIEM",
          "Security Operations Centre (SOC)",
          "Application Security",
          "Vulnerability Assessment & Penetration Testing (VAPT)",
          "Threat Intelligence",
          "Brand Protection",
          "Dark Web Monitoring"
        ]
      },
      {
        "title": "Offensive & Defensive Security",
        "text": "Understanding of proactive and reactive cybersecurity capabilities.",
        "focus": [
          "Vulnerability Assessment & Penetration Testing (VAPT)",
          "Red Teaming",
          "Application Security",
          "Security Operations Centre (SOC)",
          "Managed Detection & Response (MDR)",
          "Threat Intelligence",
          "Incident Response"
        ]
      },
      {
        "title": "Governance, Risk & Compliance (GRC)",
        "text": "Expertise in cybersecurity governance, enterprise risk management, information security frameworks, regulatory compliance, security audits, ISO 27001 and organisational cyber resilience."
      },
      {
        "title": "AI Security & Emerging Technologies",
        "text": "Focus on AI-driven cybersecurity, security automation, intelligent threat detection, AI governance and emerging technology risks to enable future-ready security strategies."
      },
      {
        "title": "Data Privacy & Regulatory Compliance",
        "text": "Knowledge of data protection and privacy frameworks, including India's Digital Personal Data Protection (DPDP) Act and GDPR.",
        "focus": [
          "Privacy governance",
          "Data protection practices",
          "Regulatory alignment",
          "Compliance readiness"
        ]
      },
      {
        "title": "Digital Risk & Cyber Resilience",
        "text": "Strategic focus on identifying, assessing and mitigating evolving digital risks, strengthening organisational resilience, protecting digital assets and building trusted digital ecosystems."
      }
    ],
    "sectors": [
      "BFSI",
      "NBFC",
      "Insurance",
      "IT",
      "Telecom",
      "Retail",
      "Pharmaceuticals"
    ],
    "department": {
      "name": "Cybersecurity & Digital Risk",
      "specialisms": [
        "Offensive Security",
        "Cyber Defence",
        "Governance, Risk & Compliance",
        "AI Security",
        "Data Privacy"
      ]
    }
  },
  {
    "slug": "dipika-bisawa",
    "siteName": "Dipika Bisawa",
    "firstName": "Dipika",
    "designation": "Director",
    "experience": "13+ years",
    "qualifications": [
      "ACS",
      "B.Com"
    ],
    "about": [
      "Qualified Company Secretary with 13+ years of experience in corporate governance, compliance, and risk management.",
      "Held key roles at reputed organizations including Bank of New York (BNY), Nomura, and Religare Macquarie Wealth Management.",
      "Joined JHS Consulting in April 2025, focusing on corporate training and advisory."
    ],
    "sections": [
      {
        "title": "Skills",
        "items": [
          "Training Design & Delivery: Specialized in creating engaging, outcome-focused training programs across compliance, finance, leadership, soft skills, and team effectiveness.",
          "Regulatory Knowledge: Deep understanding of regulatory frameworks including AML, Insider Trading, and SEBI LODR / Companies Act compliance",
          "Communication & Engagement: Strong facilitator with the ability to simplify complex topics and connect with diverse audiences"
        ]
      },
      {
        "title": "Select Experience",
        "items": [
          "Dipika has spearheaded the development and implementation of comprehensive compliance policies and procedures, including Insider Trading, Financial Crime/AML, and other regulatory requirements, to strengthen organizational governance and risk management.",
          "She has also delivered training sessions to employees on internal policies, ensuring a culture of compliance and awareness.",
          "Conducted Quality Checks (QC) on over 25 internal processes, providing senior management with insightful dashboards to inform strategic decisions",
          "Coordinated with regulatory bodies, auditors, and internal teams to ensure seamless compliance and audit processes",
          "Prepared and presented Management Information (MI) reports, highlighting anomalies and process gaps to senior management for prompt action",
          "Successfully automated manual procedures, resulting in significant time savings and process efficiencies"
        ]
      }
    ],
    "photo": {
      "src": "/Uploads/partner-profiles/dipika-bisawa.webp",
      "blend": true
    }
  },
  {
    "slug": "huzefa-mala",
    "siteName": "Huzefa Mala",
    "firstName": "Huzefa",
    "designation": "Partner",
    "area": "Income Tax, Tax Compliances, Tax Advisory, Tax Appeals, Tax Planning, Accounting and Tax Compliance Outsourcing Services, Financial & Tax Due Diligence",
    "experience": "20+ years",
    "qualifications": [
      "FCA (ICAI)",
      "M.Com.",
      "N.E.T.",
      "CA (UK)"
    ],
    "about": [
      "Huzefa is a Chartered Accountant with over 20 years of experience in tax advisory and audits under Income Tax, tax litigation (assessments, appeals and survey matters), financial and tax due diligence, domestic and overseas outsourcing services, and startups and business process automation.",
      "His areas of specialisation include representation, litigation, tax refunds and due diligence matters. He has a keen interest in developing finance and tax outsourcing services in the USA, UK, Canada and GCC countries, and has recently started working extensively on AI to help businesses automate.",
      "He leads a tax outsourcing services vertical that manages one of the global petroleum companies operating in India, with over 280 fuel stations.",
      "Huzefa is NET qualified and a lecturer at Sydenham College of Commerce & Economics and Bharati Vidya Bhavans College. He has also taught taxation at many CA coaching institutions. Outside work, he loves to run marathons and travel across the globe."
    ],
    "sections": [
      {
        "title": "Skills",
        "items": [
          "Tax Advisory & Compliance",
          "Litigation & Representations",
          "Tax & GST Audits",
          "Corporate & Business Advisory",
          "Tax Outsourcing & Process Optimization"
        ]
      },
      {
        "title": "Select Sectors Served",
        "items": [
          "Manufacturing",
          "Retail",
          "E-Commerce",
          "Health Care",
          "Fuel & Energy",
          "Real Estate"
        ]
      },
      {
        "title": "Professional Roles",
        "items": [
          "Founder Convenor of Byculla CPE Study Circle for FY 2016-17 and 2017-18",
          "Nominated Member to Internal Audit Committee of WIRC of ICAI for the year 2017-18",
          "Nominated Member to Indirect Taxes & GST Committee of WIRC of ICAI for the year 2021-22",
          "Speaker and Mentor to students pursuing professional courses, including the Chartered Accountancy course"
        ]
      },
      {
        "title": "Experience",
        "items": [
          "Director, JHS Consulting Pvt. Ltd. (October 2025 - Present)",
          "Partner, JHS & Associates LLP (December 2019 - October 2025)",
          "Senior Partner, MOK & Associates (August 2016 - December 2019)",
          "Proprietor, H. M. Mala & Associates, Chartered Accountants (2015 - 2016)",
          "Assistant Professor, Sydenham College (2014 - 2015)",
          "Assistant Professor, Bhartiya Vidya Bhavans College, Chowpatty, Mumbai (April 2013 - March 2014)"
        ]
      }
    ],
    "photo": {
      "src": "/Uploads/partner-profiles/huzefa-mala.webp",
      "blend": false
    }
  },
  {
    "slug": "g-chandrasekaran",
    "siteName": "G Chandrasekaran",
    "firstName": "Chandrasekaran",
    "designation": "Partner, Chennai",
    "experience": "25+ years",
    "qualifications": [
      "Chartered Accountant, ICAI",
      "Diploma in Information Systems Audit in ICAI",
      "Diploma in Systems Management - NIIT"
    ],
    "about": [
      "CA G. Chandrasekaran has Bachelor's degree in Corporate Secretaryship and Fellow member in the Institute of Chartered Accountants of India, Completed Diploma in Systems Management in National Institute of Information Technology and Diploma in Information Systems Audit in ICAI.",
      "He has Post Qualification experience of more than 25 years in the field of Statutory Audits, Tax Audits, Direct Tax Consultancy, Management Consultancy, Internal Audits & Systems Study and Project Financing. CA G. Chandrasekaran has been associated with RSM International and has handled statutory audit of listed corporates. His mission for the firm is to provide businesses, entrepreneurs and individuals with the highest quality accounting, auditing, tax planning and business advisory services delivered in a timely, efficient and innovative manner with the assistance of a professional team that clearly enjoys working together to exceed their client's needs."
    ],
    "sections": [
      {
        "title": "Areas of Expertise",
        "items": [
          "Statutory Audits and Internal Audit of Manufacturing, Retail, IT/ITES, Logistics and Service Sector.",
          "Internal Audits of Automobile and Logistics Industry",
          "Tax Audits, Transfer price Audits of Manufacturing, Retail, IT/ITES, Logistics and Service Sector."
        ]
      }
    ],
    "photo": {
      "src": "/Uploads/partner-profiles/g-chandrasekaran.webp",
      "blend": true
    }
  },
  {
    "slug": "pranal-p",
    "siteName": "Pranal P",
    "firstName": "Pranal",
    "designation": "Partner, Chennai",
    "experience": "13+ years",
    "qualifications": [
      "Chartered Accountant, ICAI"
    ],
    "about": [
      "CA Pranal has an all-round experience of more than 13 years in the field of Statutory Audits, Internal Audits, Goods and Service Tax, Income Tax, and Management Consultancy.",
      "Presently, he is heading the GST Division in the Chennai Branch of the Firm. With his ambitious attitude and practical experience, he plays a strategic role by providing professional services, aiming towards maximising profitability and timely compliance for his clients and partnering in meeting the vision of the firm. CA Pranal has been associated with Ernst & Young and had advised clients on the implication from tax and regulatory perspective."
    ],
    "sections": [
      {
        "title": "Areas of Expertise",
        "items": [
          "Statutory Audits and Internal Audits of Manufacturing, Retail, IT/ITES, Logistics and Service Sector.",
          "Internal Audits of Manufacturing and Logistics",
          "GST Compliance & Advisory Services - Ensuring timely compliance with GST laws.",
          "Advising on tax-saving strategies and GST implications for business transactions.",
          "GST Audit, Appeal & Assessment - Representing clients during GST audits by tax authorities and handling GST notices, disputes, and appeals.",
          "GST Training & Support - Educating clients on GST updates and changes in tax laws."
        ]
      }
    ],
    "photo": {
      "src": "/Uploads/partner-profiles/pranal-p.webp",
      "blend": true
    }
  },
  {
    "slug": "tripti-mohta",
    "siteName": "Tripti Mohta",
    "firstName": "Tripti",
    "designation": "Partner",
    "experience": "15 years",
    "qualifications": [
      "Chartered Accountant"
    ],
    "about": [
      "CA Tripti Mohta is a seasoned Chartered Accountant with 15 years of professional experience in practice, offering comprehensive expertise across audit, taxation, accounting and business advisory services.",
      "Her professional experience spans a wide range of industries, with particular specialization in Goods and Services Tax (GST) and the e-commerce sector. She possesses in-depth knowledge of the evolving GST framework, including GST compliance, advisory, tax planning, litigation support, regulatory matters and complex indirect tax issues.",
      "She has extensive experience in advising e-commerce businesses on their unique taxation and compliance requirements, including marketplace transactions, online sales, invoicing, input tax credit, reconciliations and GST implications of digital business models.",
      "Her areas of professional expertise include statutory and internal audits, direct and indirect taxation, financial reporting, accounting, regulatory compliance and business structuring. She combines strong technical knowledge with a practical, solution-oriented approach to help businesses navigate complex regulatory environments and achieve sustainable growth.",
      "As a Partner at JHS & Associates LLP, she is committed to delivering value-driven professional services, building long-term client relationships and providing strategic financial and tax advisory solutions tailored to the evolving needs of businesses."
    ],
    "sections": []
  },
  {
    "slug": "jhankhna-patel",
    "siteName": "Jhankhna Patel",
    "firstName": "Jhankhna",
    "designation": "Partner, Ahmedabad",
    "area": "Accounting, Tax, GST, Statutory & Internal Audit",
    "qualifications": [
      "FCA",
      "DISA",
      "CPA Australia",
      "Institute of Chartered Accountants of India – Chartered Accountant",
      "Professional Certificate Program in Business Analysis – Purdue University (April 2023 - July 2023)",
      "PG BA - CBAP® – International Institute of Business Analysis (IIBA)",
      "Bachelor of Commerce – R. J. Tibrewal Commerce College (2006 - 2008)"
    ],
    "about": [
      "Jhankhna is a Chartered Accountant and a Partner at JHS & Associates LLP. As a CPA Australia member, she upholds the highest standards of professionalism and ethics in her work.",
      "She works with companies that are scaling or preparing to scale, helping businesses get clarity on their financials, structure their growth plans, and become truly investor-ready, not just on paper, but in how they present and position themselves.",
      "A key part of her work is bridging the gap between good businesses and the right capital, ensuring both sides are aligned before they move forward."
    ],
    "sections": [
      {
        "title": "Her Work Includes",
        "items": [
          "Financial analysis and growth strategy",
          "Business structuring and expansion planning",
          "Investment readiness and fundraising support",
          "Connecting businesses with the right investors"
        ]
      },
      {
        "title": "Top Skills",
        "items": [
          "Fundraising",
          "Management Consulting",
          "Consulting"
        ]
      },
      {
        "title": "Experience",
        "items": [
          "Partner, JHS & Associates LLP, Ahmedabad (July 2026 - Present)",
          "Chartered Accountant, JPPS and Associates (May 2014 - September 2026)"
        ]
      }
    ]
  },
  {
    "slug": "dhaval-thakkar",
    "siteName": "Dhaval Thakkar",
    "firstName": "Dhaval",
    "designation": "Outsourcing Partner & Head - Centre of Excellence",
    "area": "Data Analysis, Process Automation, Business Valuations, Financial Projections, ERP & SOP Implementation, and Techno-Startup Consultation",
    "experience": "15 years",
    "qualifications": [
      "Bachelor of Commerce",
      "Fellow Chartered Accountants (FCA)"
    ],
    "about": [
      "Dhaval Thakkar has a decade-long professional career in the industry. He is a professional Chartered Accountant with a proactive, results-oriented approach to his work. Before starting his professional practice, he was working with Crowe Horwath in UAE and Reliance Infrastructure Limited (ADA Group). Dhaval Thakkar excels in problem solving skills and has a proven ability to deliver solutions to the highest standard as he is committed to the apex levels of professional and personal excellence."
    ],
    "sections": [
      {
        "title": "Centre of Excellence Set-Up Experience",
        "items": [
          "Tax Preparation and Planning",
          "Bookkeeping & Financial Accounting",
          "SEC Compliance",
          "CXO Support Incl. Data Analytics",
          "Audit Support and Financial Reporting",
          "Advisory Services"
        ]
      },
      {
        "title": "Major Projects",
        "text": "Executed Nasdaq listed compliance including 10Q & 10K Filing, Data Analytics for the listed entities and chain of stores, etc."
      },
      {
        "title": "IT & Technology Project Exposure",
        "text": "Leveraging advanced tools like CAAT–IDEA, SQL, Excel-VBA, RPA, and BI Tools to enhance audit and data analysis processes. Through our Centre of Excellence (COE) model, we provide value-added services by integrating product and sector expertise."
      },
      {
        "title": "Technology Level Understanding",
        "items": [
          "Data Analytics",
          "Robotic Process Automation (RPA)",
          "SharePoint",
          "PowerBI",
          "PowerQuery",
          "SQL",
          "Python"
        ]
      }
    ],
    "photo": {
      "src": "/Uploads/partner-profiles/dhaval-thakkar.webp",
      "blend": true
    }
  },
  {
    "slug": "nidhi-kotecha",
    "siteName": "Nidhi Kotecha",
    "firstName": "Nidhi",
    "designation": "Partner, Ahmedabad",
    "area": "Outsourced Finance Services, CFO Advisory & SEC Compliance",
    "qualifications": [
      "ACA",
      "Institute of Chartered Accountants of India – Chartered Accountant",
      "Bachelor of Commerce – University of Mumbai (2007 - 2010)"
    ],
    "about": [
      "Nidhi is a Chartered Accountant (India) and US CPA candidate with experience in cross-border taxation, accounting, and financial reporting. She is a member of PrimeGlobal and works closely with CPA firms, businesses, NRIs, and expatriates to simplify complex tax, accounting, and compliance requirements.",
      "Her experience spans U.S. individual and business taxation, bookkeeping and tax preparation support for CPA firms, outsourced accounting services, CFO advisory, SEC reporting, and regulatory compliance. She supports clients in navigating multi-jurisdictional tax and financial matters while helping them establish efficient processes that drive growth and support long-term business objectives.",
      "She believes effective advisory extends beyond compliance — it is about reducing complexity, managing risk, and helping clients make informed financial decisions with confidence while creating long-term value."
    ],
    "sections": [
      {
        "title": "Areas of Focus",
        "items": [
          "U.S. Taxation for Businesses, Individuals, NRIs & Expats",
          "Cross-border Tax & Compliance Matters",
          "Bookkeeping & Tax Preparation Support for CPA Firms",
          "CFO & Outsourced Finance Services",
          "SEC Reporting & Compliance (10-K & 10-Q Filings)",
          "Global Tax and Financial Reporting Requirements"
        ]
      },
      {
        "title": "Top Skills",
        "items": [
          "US Tax",
          "U.S. SEC Filings",
          "U.S. GAAP Reporting"
        ]
      },
      {
        "title": "Experience",
        "items": [
          "Partner, JHS & Associates LLP (June 2026 - Present)",
          "Associate Partner, JHS & Associates LLP, Ahmedabad (January 2021 - May 2026)",
          "Chartered Accountant, Shah Karia & Associates, Ahmedabad (March 2020 - December 2020)"
        ]
      }
    ]
  },
  {
    "slug": "milin-parekh",
    "siteName": "Milin Parekh",
    "firstName": "Milin",
    "designation": "Partner",
    "area": "Statutory Audit, System Audit",
    "experience": "13 years",
    "qualifications": [
      "FCA (ICAI)",
      "M.Com",
      "Cert. Concurrent Auditor",
      "Cert. AICA L1"
    ],
    "about": [
      "Milin Parekh has post qualification 13 years of experience in audit and assurance and corporate advisory. He is involved in Statutory Audit, Internal Audit and System Audit of corporate clients including Listed Company and Pvt. Ltd. Company. He has also implemented SAP for various clients including few listed company having turnover more than 400 Cr."
    ],
    "sections": [
      {
        "title": "Areas of Expertise",
        "items": [
          "Internal Audit",
          "Concurrent Audit of Banks",
          "Statutory Audit of small, medium and large Organization, Traders and MSME",
          "Tax Audit of small, medium and large Organization, Traders and MSME",
          "System Implementation of SAP (Hanna), Business One and R/3, IDS, Tally ERP (All functional Module), ST- ERP, MS Navision, Quick Books, ERP TCS iON",
          "GST Compliance Audit",
          "Implementation of Costing for various clients",
          "Due Diligence for Merger and Acquisitions",
          "Revenue Leakage Audit"
        ]
      }
    ],
    "photo": {
      "src": "/Uploads/partner-profiles/milin-parekh.webp",
      "blend": false
    }
  },
  {
    "slug": "mehul-shah",
    "siteName": "Mehul Shah",
    "firstName": "Mehul",
    "designation": "Partner",
    "area": "Auditing and consulting",
    "experience": "16 years",
    "qualifications": [
      "B.Com",
      "FCA"
    ],
    "about": [
      "CA Mehul Shah a highly accomplished Chartered Accountant with over 16 years of hands-on experience in the field of auditing, offering comprehensive expertise across statutory audits, internal audits, tax audits, GST audits, and systems reviews. Known for delivering risk-based audit strategies, process improvements and strong internal control frameworks for clients. He is also work experience in Assessment and Appeals before Commissioner of Income Tax and CIT (Appeals)."
    ],
    "sections": [
      {
        "title": "Sector Experience",
        "text": "Providing comprehensive Audit, Assurance, and Advisory services across various sectors, covering Statutory Audit, Tax Audit, Internal Audit, GST Audit, and Special Purpose Audits for all categories of assessee including Corporates, Firms, LLPs, Trusts, and Individuals. Expert in evaluating internal controls, ensuring regulatory compliance, identifying financial irregularities, and delivering actionable insights to enhance operational efficiency and governance."
      },
      {
        "title": "Major Projects",
        "text": "Statutory Audit of Manufacturing entities, Retail Chain etc. Tax Audit & Advisory for a Real Estate Developer, GST Audit for Trading Company, Consulting & Tax Litigation for IT Services Firm."
      }
    ],
    "photo": {
      "src": "/Uploads/partner-profiles/mehul-shah.webp",
      "blend": true
    }
  },
  {
    "slug": "raj-shah",
    "siteName": "Raj Shah",
    "firstName": "Raj",
    "designation": "Partner",
    "area": "Litigation",
    "experience": "5 years",
    "qualifications": [
      "ACA",
      "LLB",
      "B.Com."
    ],
    "about": [
      "Gained two years of extensive training in the field of litigation, assisting advocates in handling complex GST matters in both the High Court and the Supreme Court. With a dedicated focus on taxation litigation, he has developed expertise in handling cases related to Direct Taxes and GST. Raj Shah is proficient in representing clients before a variety of forums, including Tax authorities, Tribunals and Appellate Forums."
    ],
    "sections": [
      {
        "title": "Key Expertise",
        "items": [
          "Representation of clients before the GST department and appellate forums in matters relating to classification disputes, input tax credit (ITC) denials, refund claims, and anti-profiteering investigations.",
          "Well-versed with procedures under GST and Income Tax for scrutiny assessments; adept at preparing structured replies to notices, drafting submissions, and attending personal hearings.",
          "Advising on tax planning, impact analysis of legislative changes, and risk mitigation strategies under the GST regime."
        ]
      }
    ],
    "photo": {
      "src": "/Uploads/partner-profiles/raj-shah.webp",
      "blend": true
    }
  },
  {
    "slug": "alpesh-vaniya",
    "siteName": "Alpesh Vaniya",
    "firstName": "Alpesh",
    "designation": "Partner, Ahmedabad",
    "qualifications": [
      "Chartered Accountant – Institute of Chartered Accountants of India (Accounting and Finance)",
      "Bachelor of Commerce, Accounting – Maharaja Sayajirao University of Baroda, Vadodara (June 2022)"
    ],
    "about": [
      "Alpesh is a Partner at JHS & Associates LLP, based in Ahmedabad. His top skills are internal audits, tax preparation and IT audit."
    ],
    "sections": [
      {
        "title": "Top Skills",
        "items": [
          "Internal Audits",
          "Tax Preparation",
          "IT Audit"
        ]
      },
      {
        "title": "Experience",
        "items": [
          "Partner, JHS & Associates LLP (April 2024 - Present)",
          "Chartered Accountant, Dhaval D Thakkar & Co., Ahmedabad (May 2022 - February 2023)",
          "Account and finance manager, BoxBite, Ahmedabad (May 2022 - February 2023)",
          "Accountant, Shyam Group (December 2016 - May 2022)"
        ]
      }
    ]
  },
  {
    "slug": "disha-shah",
    "siteName": "Disha Shah",
    "firstName": "Disha",
    "designation": "Partner, GRIC",
    "area": "Internal Audit & Governance, ERM",
    "qualifications": [
      "CA – Institute of Chartered Accountants of India (2008 - 2012)"
    ],
    "about": [
      "Disha is Partner, GRIC at JHS & Associates LLP. She works with business owners and boards on governance, internal audit, internal controls and risk. Before JHS, she was at EY.",
      "She hosts the JHS Classic Leadership Series, now relaunched as a podcast: conversations with leaders on risk, judgment and the decisions that don't fit on a dashboard."
    ],
    "sections": [
      {
        "title": "Top Skills",
        "items": [
          "Tax",
          "Accounting",
          "Financial Reporting"
        ]
      },
      {
        "title": "Experience",
        "items": [
          "Partner, JHS & Associates LLP, Mumbai (July 2024 - Present)",
          "Partner, A S O S & Co. Chartered Accountants, Mumbai (May 2019 - Present)",
          "Manager, Mazars Business Advisors Private Limited (March 2018 - April 2019)",
          "Manager, Rent Alpha Private Limited (July 2017 - February 2018)",
          "Consultant, Ernst & Young LLP, Mumbai (February 2016 - March 2017)",
          "Qualified Executive - Internal Audit & Advisory, CNK & Associates LLP, Mumbai (August 2013 - January 2016)"
        ]
      }
    ]
  },
  {
    "slug": "geethika-ghanta",
    "siteName": "Geethika Ghanta",
    "firstName": "Geethika",
    "designation": "Associate Partner",
    "experience": "7+ years",
    "qualifications": [
      "CA, Chartered Accountancy – Institute of Chartered Accountants of India (2011 - 2017)"
    ],
    "about": [
      "Geethika is a Chartered Accountant based in Hyderabad, with over 7 years of finance experience in financial planning and analysis (FP&A), audit and compliance, across industries including recruitment, IT, pharma, healthcare and construction.",
      "She is Managing Director at NextGen Hire Services Private Limited and Partner at GPN & Company Chartered Accountants. Earlier, she served as AVP – FP&A and Digital Transformation, leading finance transformation projects, improving reporting cycles and enhancing business visibility through automation and process optimisation.",
      "Her expertise includes preparing IGAAP-compliant financial statements, general ledger maintenance, month-end and year-end closures, statutory, internal and tax audits, and developing SOPs and internal control systems. She has led and mentored finance teams."
    ],
    "sections": [
      {
        "title": "Top Skills",
        "items": [
          "Business Ownership",
          "Start-up Leadership",
          "Corporate Finance"
        ]
      },
      {
        "title": "Experience",
        "items": [
          "Managing Director, NextGen Hire Services Private Limited, Hyderabad (October 2025 - Present)",
          "Partner, GPN & Company Chartered Accountants, Hyderabad (June 2024 - Present)",
          "Financial Consultant & ERP Advisor, Everlogic Business Solutions Pvt Ltd, Hyderabad (September 2024 - October 2025)",
          "Associate Vice President, Brane Group, Hyderabad (April 2024 - September 2024)",
          "Finance Solution Leader, Brane Group, Hyderabad (April 2021 - March 2024)",
          "Associate solution leader, Brane Group (April 2020 - April 2021)",
          "Manager, Pary and co chartered accountants, Hyderabad (November 2017 - April 2020)",
          "Article Assistant, MVS & CO, Hyderabad (August 2013 - October 2016)"
        ]
      }
    ]
  },
  {
    "slug": "huzefa-kaka",
    "siteName": "Huzefa Kaka",
    "firstName": "Huzefa",
    "designation": "Executive Director",
    "area": "Risk Management, Internal Audit, Concurrent Audit, Consulting",
    "experience": "20+ years",
    "qualifications": [
      "Diploma in Management",
      "AI Tools Workshop (Certification)",
      "Certification in Mutual Fund, Business, Management, Marketing, and Related Support Services – National Institute of Securities Markets (NISM) (August 2025 - August 2028)",
      "CDSL training batch, Depository Participant (2015 - 2019)",
      "B.Com, Financial Accounts, Direct, Indirect Taxation, Economics, Management Accounts, Costing & Auditing – Burhani College of Commerce & Arts (1991 - 1996)"
    ],
    "about": [
      "Huzefa is Executive Director at JHS Consulting Private Limited and Director at JHS & Associates LLP, based in Mumbai. He has over 20 years of experience in risk management, internal audit, concurrent audit and consulting, with experience in fixed assets management solutions and in internal and concurrent audit assignments across industries.",
      "He has worked extensively on both the implementation and consulting of projects in financial business process reviews, internal audits, concurrent (V-CIP) KYC/AML audits, SoP creation and review, SEBI mandated internal audits, governance, risk and compliance review, and management audits of brokerage houses.",
      "He received accolades from the senior most management of a large private bank for identifying gaps in their loan books. He has been recognised for his volunteer work and guides youngsters in education and finding employment."
    ],
    "sections": [
      {
        "title": "Areas of Work",
        "items": [
          "Financial business process reviews",
          "Internal audits",
          "Concurrent (V-CIP) KYC/AML audits",
          "SoP creation and review",
          "SEBI mandated internal audits",
          "Governance, Risk & compliance review",
          "Management audits of brokerage houses"
        ]
      },
      {
        "title": "Sectors Worked",
        "items": [
          "Healthcare",
          "Construction",
          "Real Estate",
          "BFSI",
          "NGO",
          "Education"
        ]
      },
      {
        "title": "Major Projects",
        "items": [
          "Internal audit & pre-audit of Construction & real estate companies",
          "SEBI mandated Internal audits for Custodian, DDP, Brokers & DP, GRC review, etc.",
          "Internal & Concurrent Audits for Banks",
          "Review and Creation of Standard Operating Procedures and manuals",
          "Payroll reviews",
          "Fixed Assets Management Solutions & Multi location services"
        ]
      },
      {
        "title": "Clients Worked",
        "items": [
          "Supreme Infrastructure",
          "HDFC Bank",
          "HDFC Securities",
          "TATA Securities",
          "Kotak Mahindra Bank",
          "Edelweiss",
          "Reliance Capital",
          "Fortis",
          "Price Aly Khan Hospital",
          "Manipal Ankur",
          "Swades Foundation",
          "ICICI Emerging India Fund",
          "Indira Gandhi IDR (subsidiary of RBI)"
        ]
      },
      {
        "title": "Languages",
        "items": [
          "Hindi",
          "Gujarati (Professional Working)",
          "English (Professional Working)"
        ]
      },
      {
        "title": "Publications",
        "items": [
          "Basics of Stock Market"
        ]
      },
      {
        "title": "Experience",
        "items": [
          "Executive Director, JHS Consulting Pvt Ltd",
          "Director, JHS & Associates LLP, Mumbai (May 2020 - Present)",
          "Associate Director, JHS & Associates LLP, Mumbai (April 2018 - May 2020)",
          "Principal, JHS & Associates LLP (February 2012 - May 2020)",
          "Team Lead - Audits & Compliances, Rajeev & Rajesh Chartered Accountants (April 2022 - June 2025)",
          "Executive Director, WEchartered Consultancy Pvt. Ltd. (February 2025 - April 2025)",
          "Assistant Manager, NMAH & Associates LLP (April 2012 - September 2015)",
          "Senior Consultant, Verita Management Advisors Pvt. Ltd (February 2012 - July 2015)",
          "Assistant Manager, Haribhakti & Co. (November 2007 - February 2012)"
        ]
      }
    ]
  },
  {
    "slug": "jagdish-solanki",
    "siteName": "Jagdish Solanki",
    "firstName": "Jagdish",
    "designation": "Partner, Bengaluru",
    "qualifications": [],
    "about": [
      "Jagdish is a Partner at JHS & Associates LLP, based in Bengaluru. Before JHS, he held tax and internal audit roles at Lifestyle International, Cadila Pharmaceuticals, Tata Global Beverages, Gujarat Gas and Tata Chemicals."
    ],
    "sections": [
      {
        "title": "Top Skills",
        "items": [
          "MIS",
          "Gas",
          "Pipelines"
        ]
      },
      {
        "title": "Experience",
        "items": [
          "Partner, JHS & Associates LLP, Bengaluru (August 2021 - Present)",
          "Assistant Vice President - Group Tax, Lifestyle International Pvt Ltd, Bengaluru (April 2015 - June 2022)",
          "Head of Tax, Cadila Pharmaceuticals Limited (October 2014 - August 2015)",
          "Senior Manager - Taxation, Tata Global Beverages, Bengaluru (January 2013 - October 2014)",
          "Tax Manager, Gujarat Gas Limited, Ahmedabad (January 2005 - December 2012)",
          "Assistant Manager Internal Audit, Tata Chemicals, Mithapur (January 2003 - December 2004)"
        ]
      }
    ]
  },
  {
    "slug": "kalpesh-parmar",
    "siteName": "Kalpesh Parmar",
    "firstName": "Kalpesh",
    "designation": "Senior Partner, Vadodara",
    "experience": "27+ years",
    "qualifications": [
      "Chartered Accountant – Institute of Chartered Accountants of India (June 1993 - January 1997)"
    ],
    "about": [
      "Kalpesh has over 27 years of expertise in advising on complex taxation matters, including international taxation and exchange control regulations, across various industries. He specialises in structuring transactions and entities, providing virtual CFO services, and guiding foreign companies in establishing and operating in India.",
      "As the leader of the Gujarat region, he has managed intricate acquisitions, transfer pricing, and family dispute arrangements. He has a proven track record of successfully arguing tax litigations on unprecedented issues, showcasing deep understanding of financial and regulatory aspects.",
      "A practising professional with over 27 years of experience in strategic planning, client relationship management, team mentorship, risk and compliance, internal audit and building a culture of innovation and excellence."
    ],
    "sections": [
      {
        "title": "Top Skills",
        "items": [
          "International Tax",
          "Tax Litigation",
          "Leadership"
        ]
      },
      {
        "title": "Experience",
        "items": [
          "Senior Partner, JHS & Associates LLP, Vadodara (June 2008 - Present)",
          "Partner, J.R.S. Patel & Co., Vadodara (June 1995 - October 2021)"
        ]
      }
    ]
  },
  {
    "slug": "narayana-rao-malla",
    "siteName": "Narayana Rao Malla",
    "firstName": "Narayana",
    "designation": "Partner, Bengaluru",
    "qualifications": [
      "Chartered Accountant – Institute of Chartered Accountants of India (1999 - 2004)",
      "Executive Programme in Leadership Management, Organizational Leadership – Indian Institute of Management, Calcutta (June 2017 - March 2018)",
      "AI Tools Workshop (Certification)",
      "Government Degree College, Ichapuram (1996 - 1999)"
    ],
    "about": [
      "Narayana is a Partner at JHS & Associates LLP, based in Bengaluru. He has a demonstrated history of working in the retail industry, including as General Manager, Group Accounts and Controls at Lifestyle International Pvt Ltd.",
      "He is skilled in retail, internal controls, accounting, management information systems (MIS), financial reporting and business analysis, and is a Chartered Accountant from the Institute of Chartered Accountants of India."
    ],
    "sections": [
      {
        "title": "Top Skills",
        "items": [
          "Fraud Prevention",
          "Internal Audits",
          "Financial Management"
        ]
      },
      {
        "title": "Experience",
        "items": [
          "Partner, JHS & Associates LLP, Bengaluru (August 2021 - Present)",
          "General Manager Group Accounts and Controls, Lifestyle International Pvt Ltd (January 2009 - July 2021)",
          "Manager Commercial, Reliance Footprint Limited (February 2007 - January 2009)",
          "Oracle Application Consultant, Lifestyle International Pvt Ltd (March 2005 - February 2007)"
        ]
      }
    ]
  },
  {
    "slug": "parth-shah",
    "siteName": "Parth Shah",
    "firstName": "Parth",
    "designation": "Partner, Ahmedabad",
    "area": "Internal Audits, Virtual CFO, Consulting, Book Keeping, Tax Advisory",
    "experience": "10+ years",
    "qualifications": [
      "Chartered Accountant – Institute of Chartered Accountants of India",
      "Bachelor of Commerce – H. L. College of Commerce (March 2008 - March 2011)"
    ],
    "about": [
      "Parth is a Chartered Accountant with over a decade of professional experience in internal audits, direct and indirect tax, financial statements and operations management.",
      "His career includes leadership roles in accounts and audit within the manufacturing sector, coupled with strategic financial services that span ESG reporting, risk management and tax resolution. These experiences equip him to deliver tailored solutions that drive operational efficiency and financial control."
    ],
    "sections": [
      {
        "title": "Top Skills",
        "items": [
          "Internal Audits",
          "Project Finance",
          "Operations Management"
        ]
      },
      {
        "title": "Experience",
        "items": [
          "Partner, JHS & Associates LLP, Ahmedabad (June 2026 - Present)",
          "Partner, JPPS And Associates (April 2019 - Present)"
        ]
      }
    ]
  },
  {
    "slug": "raj-dabburi",
    "siteName": "Raj Dabburi",
    "firstName": "Raj",
    "designation": "Partner and Head of Corporate Finance & Strategic CFO Services",
    "area": "Corporate Finance, Fund Raising, Strategic CFO & Advisory, Transaction Advisory & PPP",
    "experience": "25+ years",
    "qualifications": [
      "Chartered Accountant – Institute of Chartered Accountants of India",
      "General Management Program (GMP) – Harvard Business School (2016)",
      "Leadership Program, Maximising Your Leadership Potential – Harvard Business School Executive Education (2014)"
    ],
    "about": [
      "Raj has over 25 years of experience across India and international markets with Citibank, HSBC, KPMG, Aurobindo, AKDN and Government. He has led and advised on 200+ transactions and strategic initiatives aggregating over US$7 billion, from mobilising capital and structuring complex deals to establishing institutions, investment platforms and large-scale infrastructure initiatives.",
      "At JHS, he founded and leads an AI-enabled Corporate Finance & Strategic CFO practice that combines domain expertise with digital and AI tools to enhance research, analysis, financial modelling, transaction execution and strategic decision support. The vertical serves startups, MSMEs, large corporates and not-for-profit institutions, with active mandates spanning fund raising, strategic CFO services, business planning, growth strategy, transaction advisory and institutional partnerships."
    ],
    "sections": [
      {
        "title": "Areas of Work",
        "items": [
          "Corporate Finance & Fund Raising: structuring and closing capital raises, transactions and strategic partnerships",
          "Strategic CFO & Advisory: serving as a CFO-level partner to organisations navigating growth, transformation and institutional complexity",
          "Transaction Advisory & PPP: infrastructure finance, PPP structuring, project preparation and investment mobilisation across government, DFIs and private sector stakeholders"
        ]
      },
      {
        "title": "Key Areas of Focus at JHS",
        "items": [
          "Debt and Equity Fund Raising",
          "Project Finance and Structured Transactions",
          "Strategic CFO and Finance Transformation Services",
          "Business Planning and Growth Strategy",
          "IPO and Capital Market Readiness Support",
          "Founder and Promoter Transition Support",
          "Board, Governance and Stakeholder Advisory"
        ]
      },
      {
        "title": "Top Skills",
        "items": [
          "CFO",
          "Regulatory Compliance",
          "Auditing"
        ]
      },
      {
        "title": "Experience",
        "items": [
          "Partner and Head of Corporate Finance & Strategic CFO services, JHS Consulting Pvt Ltd (August 2025 - Present)",
          "Founder, DCF Advisory (September 2025 - Present)",
          "Strategic CFO, Aga Khan Agency for Habitat India (November 2025 - Present)",
          "Partner, Transaction Advisory, Cities Forum (November 2025 - June 2026)",
          "Chief Financial Officer - Projects, India, Aga Khan Development Network (January 2023 - August 2025)",
          "VP and Head - Corporate Finance, Treasury and Strategy, Aurobindo Realty & Infrastructure Private Limited (May 2021 - December 2022)",
          "Vice President and Chief Investment Officer, Andhra Pradesh Urban Infrastructure Asset Management Ltd and Andhra Pradesh Urban Development Fund (December 2016 - April 2021)",
          "Co Founder, EduSmile (October 2015 - December 2016)",
          "Chief Executive Officer, ARMMAN (February 2016 - September 2016)",
          "VP and Head of Corporate Finance and Debt Syndication, Karvy Financial Services Limited (February 2014 - October 2015)",
          "Director and Head of Corporate Finance and Debt Advisory, KPMG, Bahrain & Qatar (January 2009 - February 2014)",
          "Associate Vice President, HSS, HSCI, HSBC (October 2007 - January 2009)",
          "Manager, Structured Corporate Finance, Corporate & Investment Banking, Citibank (November 2004 - October 2007)",
          "Senior Analyst, Business Analytics, Dun & Bradstreet (August 2002 - November 2004)"
        ]
      }
    ]
  },
  {
    "slug": "saurabh-shah",
    "siteName": "Saurabh Shah",
    "firstName": "Saurabh",
    "designation": "Partner, Vadodara",
    "qualifications": [],
    "about": [
      "Saurabh is a Partner at JHS & Associates LLP, based in Vadodara, Gujarat."
    ],
    "sections": []
  },
  {
    "slug": "sharad-mohata",
    "siteName": "Sharad Mohata",
    "firstName": "Sharad",
    "designation": "Senior Partner, Kolkata",
    "experience": "27+ years",
    "qualifications": [
      "Chartered Accountant – Institute of Chartered Accountants of India (Accountancy and Taxation)"
    ],
    "about": [
      "Sharad is a practising Chartered Accountant with over 27 years of experience in the field of audits, assurances, taxation, accountancy and business strategic planning."
    ],
    "sections": [
      {
        "title": "Top Skills",
        "items": [
          "Business Development",
          "Accounting",
          "Taxation"
        ]
      },
      {
        "title": "Experience",
        "items": [
          "Senior Partner, JHS & Associates LLP (April 2019 - Present)"
        ]
      }
    ]
  },
  {
    "slug": "shreena-panara",
    "siteName": "Shreena Panara",
    "firstName": "Shreena",
    "designation": "Partner",
    "qualifications": [
      "Chartered Accountant – Institute of Chartered Accountants of India (2015 - 2020)",
      "Bachelor of Commerce – Saurashtra University (2015 - 2018)"
    ],
    "about": [
      "Shreena is a Chartered Accountant based in Rajkot, Gujarat, with a Bachelor of Commerce from Saurashtra University. Her experience is in accounting, taxation, auditing and finance."
    ],
    "sections": [
      {
        "title": "Top Skills",
        "items": [
          "Accounting",
          "Indirect Taxation",
          "Taxation"
        ]
      },
      {
        "title": "Experience",
        "items": [
          "Chartered Accountant, H T A and Associates, Rajkot (July 2022 - Present)",
          "Chartered Accountant, Ghanshyam Engineering Company, Rajkot (February 2021 - December 2022)",
          "Article Assistant, R. Harsoda and Associates, Rajkot (February 2017 - February 2020)"
        ]
      }
    ]
  },
  {
    "slug": "tausif-shaikh",
    "siteName": "Tausif Shaikh",
    "firstName": "Tausif",
    "designation": "Partner, Mumbai",
    "qualifications": [
      "CA – Institute of Chartered Accountants of India (Taxation)",
      "Artificial Intelligence for CA (AICA) - Level 1"
    ],
    "about": [
      "Tausif is a Partner at JHS & Associates LLP, based in Mumbai."
    ],
    "sections": [
      {
        "title": "Top Skills",
        "items": [
          "Microsoft Office",
          "Microsoft Excel",
          "Customer Service"
        ]
      },
      {
        "title": "Experience",
        "items": [
          "Partner, JHS & Associates LLP (April 2021 - Present)",
          "Managing Partner, Self employed, Mumbai Metropolitan Region (February 2018 - August 2021)",
          "Audit Assistant, V J Kulkarni & Associates (October 2016 - December 2017)"
        ]
      }
    ]
  },
  {
    "slug": "viranch-modi",
    "siteName": "Viranch Modi",
    "firstName": "Viranch",
    "designation": "Partner, Vadodara",
    "qualifications": [
      "Chartered Accountant – Institute of Chartered Accountants of India (Taxation)"
    ],
    "about": [
      "Viranch is a Partner at JHS & Associates LLP, based in Vadodara, Gujarat. He has been with JHS & Associates LLP since July 2006."
    ],
    "sections": [
      {
        "title": "Top Skills",
        "items": [
          "Direct Tax",
          "Indirect Tax",
          "Auditing",
          "Indian Taxation"
        ]
      }
    ]
  },
  {
    "slug": "virendra-nayyar",
    "siteName": "Virendra Nayyar",
    "firstName": "Virendra",
    "designation": "Partner, Vadodara",
    "qualifications": [],
    "about": [
      "Virendra is a Chartered Accountant at JHS & Associates LLP, based in Vadodara, Gujarat."
    ],
    "sections": []
  }
]

const norm = (s: string): string => s.trim().toLowerCase().replace(/\s+/g, ' ')

export const profileByName = (name: string): PartnerProfile | undefined =>
  PARTNER_PROFILES.find((p) => norm(p.siteName) === norm(name))

export const profileBySlug = (slug: string): PartnerProfile | undefined =>
  PARTNER_PROFILES.find((p) => p.slug === slug)

/** Advisory Board Members: their pages and tags never call them partners */
export const ADVISER_SLUGS = new Set(['amitkumar-more', 'dipika-bisawa', 'huzefa-kaka', 'huzefa-mala', 'raj-dabburi'])

/** Associate Partners: named as such in the page description */
export const ASSOCIATE_PARTNER_SLUGS = new Set(['geethika-ghanta'])

export const profilePath = (p: PartnerProfile): string => `/about/leadership/${p.slug}`
