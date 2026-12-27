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
    "experience": "20 years",
    "qualifications": [
      "FCA (ICAI)",
      "M.Com.",
      "N.E.T.",
      "CA (UK)"
    ],
    "about": [
      "Huzefa is a seasoned tax professional with over 20 years of extensive experience in direct and indirect taxation. He provides strategic tax advisory and compliance solutions to diverse business organizations and corporate entities, leveraging his deep expertise in the evolving tax ecosystem.",
      "His core competencies include Tax and GST Audits, litigation support, representation before tax authorities, and facilitating tax refunds. He leads the Tax Outsourcing Services vertical, managing end-to-end tax compliance for a global petroleum company overseeing over 300 fuel stations across India.",
      "Beyond his professional expertise, Huzefa is an avid endurance athlete, regularly participating in marathons, trekking, and swimming. He is also the Founder and ex-convenor of the Byculla CPE Study Circle contributing actively to professional learning and knowledge-sharing initiatives."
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
        "title": "Thought Leadership",
        "items": [
          "Huzefa has made several notable contributions to professional bodies and ICAI.",
          "He is a dynamic speaker and has conducted various training sessions at various events and industry forums under Income tax & GST.",
          "He has strong inter-personal & representation skills."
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
  }
]

const norm = (s: string): string => s.trim().toLowerCase().replace(/\s+/g, ' ')

export const profileByName = (name: string): PartnerProfile | undefined =>
  PARTNER_PROFILES.find((p) => norm(p.siteName) === norm(name))

export const profileBySlug = (slug: string): PartnerProfile | undefined =>
  PARTNER_PROFILES.find((p) => p.slug === slug)

/** Advisory Board Members: their pages and tags never call them partners */
export const ADVISER_SLUGS = new Set(['amitkumar-more', 'dipika-bisawa', 'huzefa-mala'])

export const profilePath = (p: PartnerProfile): string => `/about/leadership/${p.slug}`
