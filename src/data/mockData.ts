// Comprehensive mock data for AI Solution Architect Copilot
// Based on: "Enterprise Employee Performance & Workforce Management System (EPWMS)"

export interface Document {
  id: string
  name: string
  type: 'BRD' | 'HLRD' | 'FRD' | 'RFP' | 'SRS'
  uploadedAt: Date
  size: string
  status: 'processing' | 'completed' | 'failed'
  pages: number
  confidence: number
}

export interface Actor {
  id: string
  name: string
  description: string
  type: 'Primary' | 'Secondary' | 'External'
  icon: string
}

export interface BusinessModule {
  id: string
  name: string
  description: string
  priority: 'Critical' | 'High' | 'Medium' | 'Low'
  requirements: number
  status: string
}

export interface Requirement {
  id: string
  code: string
  title: string
  description: string
  priority: 'Critical' | 'High' | 'Medium' | 'Low'
  category: string
  module: string
  status: 'Extracted' | 'Validated' | 'Pending'
  type: 'Functional' | 'Non-Functional'
}

export interface APIEndpoint {
  id: string
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH'
  endpoint: string
  description: string
  module: string
  sampleRequest?: string
  sampleResponse: string
  statusCodes: { code: number; description: string }[]
  auth: boolean
}

export interface DBEntity {
  id: string
  name: string
  description: string
  fields: { name: string; type: string; pk?: boolean; fk?: string; nullable?: boolean; description: string }[]
}

export interface ArchitectureComponent {
  id: string
  name: string
  type: string
  technology: string
  description: string
  cloudService: string
  icon: string
  layer: string
  x: number
  y: number
}

export interface Recommendation {
  id: string
  title: string
  reason: string
  impact: 'Critical' | 'High' | 'Medium' | 'Low'
  priority: number
  category: string
  applied: boolean
}

export interface ValidationWarning {
  id: string
  title: string
  priority: 'Critical' | 'High' | 'Medium' | 'Low'
  description: string
  recommendedFix: string
  category: string
  resolved: boolean
}

export interface TechRecommendation {
  category: string
  technology: string
  confidence: number
  reason: string
  alternatives: string[]
}

export interface HealthMetric {
  name: string
  score: number
  maxScore: number
  recommendations: string[]
}

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
}

// ===== MOCK DATA =====

export const mockDocuments: Document[] = [
  { id: '1', name: 'EPWMS_Business_Requirements_v2.1.pdf', type: 'BRD', uploadedAt: new Date('2026-07-08T10:30:00'), size: '4.2 MB', status: 'completed', pages: 87, confidence: 94 },
  { id: '2', name: 'EPWMS_High_Level_Design.docx', type: 'HLRD', uploadedAt: new Date('2026-07-07T14:15:00'), size: '2.8 MB', status: 'completed', pages: 45, confidence: 91 },
  { id: '3', name: 'Workforce_Analytics_FRD.pdf', type: 'FRD', uploadedAt: new Date('2026-07-06T09:00:00'), size: '6.1 MB', status: 'completed', pages: 124, confidence: 88 },
  { id: '4', name: 'EPWMS_RFP_Response_Draft.docx', type: 'RFP', uploadedAt: new Date('2026-07-05T16:45:00'), size: '3.5 MB', status: 'completed', pages: 62, confidence: 92 },
  { id: '5', name: 'SRS_Employee_Portal_v1.0.pdf', type: 'SRS', uploadedAt: new Date('2026-07-04T11:20:00'), size: '5.7 MB', status: 'completed', pages: 98, confidence: 96 },
]

export const mockActors: Actor[] = [
  { id: 'A1', name: 'Employee', description: 'Regular employee accessing self-service portal for performance tracking, leave management, and personal development', type: 'Primary', icon: 'User' },
  { id: 'A2', name: 'Manager', description: 'Team lead or department manager responsible for approvals, reviews, and team oversight', type: 'Primary', icon: 'UserCog' },
  { id: 'A3', name: 'HR Administrator', description: 'Human resources personnel managing employee records, policies, compliance, and workforce analytics', type: 'Primary', icon: 'Shield' },
  { id: 'A4', name: 'Executive / C-Suite', description: 'Senior leadership requiring dashboards, KPIs, workforce analytics, and strategic reports', type: 'Primary', icon: 'Crown' },
  { id: 'A5', name: 'IT Administrator', description: 'System administrator managing platform configuration, integrations, and security', type: 'Secondary', icon: 'Settings' },
  { id: 'A6', name: 'Payroll System', description: 'External payroll processing system (ADP/Workday) for salary and compensation sync', type: 'External', icon: 'DollarSign' },
  { id: 'A7', name: 'SSO/Identity Provider', description: 'Corporate identity provider (Azure AD/Okta) for authentication and authorization', type: 'External', icon: 'Key' },
  { id: 'A8', name: 'Notification Gateway', description: 'Email, SMS, and push notification services (SendGrid, Twilio, Firebase)', type: 'External', icon: 'Bell' },
  { id: 'A9', name: 'Analytics Engine', description: 'Business intelligence platform for workforce analytics and predictive modeling', type: 'External', icon: 'BarChart3' },
  { id: 'A10', name: 'Recruitment Portal', description: 'External recruitment/ATS system for candidate pipeline integration', type: 'External', icon: 'Users' },
]

export const mockModules: BusinessModule[] = [
  { id: 'M1', name: 'Employee Self-Service Portal', description: 'Comprehensive self-service interface for employees to manage profiles, view payslips, submit requests, and track goals', priority: 'Critical', requirements: 24, status: 'Analyzed' },
  { id: 'M2', name: 'Performance Management', description: 'End-to-end performance review lifecycle including goal setting, continuous feedback, 360° reviews, and calibration', priority: 'Critical', requirements: 18, status: 'Analyzed' },
  { id: 'M3', name: 'Leave & Attendance Management', description: 'Leave request workflows, attendance tracking, shift management, and compliance reporting', priority: 'High', requirements: 15, status: 'Analyzed' },
  { id: 'M4', name: 'Workforce Analytics & Reporting', description: 'Real-time dashboards, predictive analytics, attrition modeling, and executive KPI reports', priority: 'High', requirements: 12, status: 'Analyzed' },
  { id: 'M5', name: 'Learning & Development', description: 'Training catalog, skill gap analysis, learning paths, certification tracking, and LMS integration', priority: 'Medium', requirements: 14, status: 'Analyzed' },
  { id: 'M6', name: 'Compensation & Benefits', description: 'Salary structures, bonus calculations, benefits enrollment, and total rewards statements', priority: 'High', requirements: 11, status: 'Analyzed' },
  { id: 'M7', name: 'Recruitment & Onboarding', description: 'Job requisitions, candidate evaluation, offer management, and automated onboarding workflows', priority: 'Medium', requirements: 16, status: 'Analyzed' },
  { id: 'M8', name: 'Compliance & Audit', description: 'Policy management, regulatory compliance tracking, audit trails, and GDPR/SOX compliance', priority: 'High', requirements: 9, status: 'Analyzed' },
  { id: 'M9', name: 'Organization Management', description: 'Org chart management, department hierarchy, role definitions, and succession planning', priority: 'Medium', requirements: 8, status: 'Analyzed' },
  { id: 'M10', name: 'Notification & Communication', description: 'Multi-channel notifications, announcements, team messaging, and escalation workflows', priority: 'Low', requirements: 7, status: 'Analyzed' },
]

export const mockRequirements: Requirement[] = [
  // Functional Requirements
  { id: 'R1', code: 'FR-001', title: 'Employee Profile Management', description: 'Employees shall be able to view and update their personal information, contact details, emergency contacts, and professional certifications through a self-service portal.', priority: 'Critical', category: 'Self-Service', module: 'Employee Self-Service Portal', status: 'Validated', type: 'Functional' },
  { id: 'R2', code: 'FR-002', title: 'Goal Setting & OKR Management', description: 'Managers and employees shall collaboratively define quarterly and annual goals with measurable key results, weightage, and alignment to organizational objectives.', priority: 'Critical', category: 'Performance', module: 'Performance Management', status: 'Validated', type: 'Functional' },
  { id: 'R3', code: 'FR-003', title: 'Multi-Level Leave Approval Workflow', description: 'The system shall support configurable multi-level leave approval workflows with automatic escalation, delegation, and SLA-based reminders.', priority: 'High', category: 'Leave Management', module: 'Leave & Attendance Management', status: 'Validated', type: 'Functional' },
  { id: 'R4', code: 'FR-004', title: 'Real-Time Workforce Dashboard', description: 'Executive dashboards shall display real-time workforce metrics including headcount, attrition rate, engagement scores, diversity indices, and departmental performance.', priority: 'High', category: 'Analytics', module: 'Workforce Analytics & Reporting', status: 'Validated', type: 'Functional' },
  { id: 'R5', code: 'FR-005', title: '360° Performance Reviews', description: 'The system shall support multi-rater feedback collection from peers, direct reports, managers, and self-assessment with anonymous submission options.', priority: 'Critical', category: 'Performance', module: 'Performance Management', status: 'Extracted', type: 'Functional' },
  { id: 'R6', code: 'FR-006', title: 'Skill Gap Analysis', description: 'The system shall automatically identify skill gaps based on role requirements, current competencies, and recommend targeted learning paths.', priority: 'Medium', category: 'Learning', module: 'Learning & Development', status: 'Extracted', type: 'Functional' },
  { id: 'R7', code: 'FR-007', title: 'Compensation Benchmarking', description: 'HR administrators shall compare employee compensation against market data, internal equity, and generate total rewards statements.', priority: 'High', category: 'Compensation', module: 'Compensation & Benefits', status: 'Validated', type: 'Functional' },
  { id: 'R8', code: 'FR-008', title: 'Automated Onboarding Workflow', description: 'New hire onboarding shall trigger automated workflows for document collection, equipment provisioning, account creation, and training assignment.', priority: 'Medium', category: 'Onboarding', module: 'Recruitment & Onboarding', status: 'Extracted', type: 'Functional' },
  { id: 'R9', code: 'FR-009', title: 'Audit Trail & Compliance Logging', description: 'All data modifications, access events, and approval actions shall be logged with immutable audit trails for SOX and GDPR compliance.', priority: 'Critical', category: 'Compliance', module: 'Compliance & Audit', status: 'Validated', type: 'Functional' },
  { id: 'R10', code: 'FR-010', title: 'Organization Chart Visualization', description: 'Dynamic organizational chart with drag-and-drop restructuring, reporting line management, and succession planning overlays.', priority: 'Medium', category: 'Organization', module: 'Organization Management', status: 'Extracted', type: 'Functional' },
  { id: 'R11', code: 'FR-011', title: 'Multi-Channel Notifications', description: 'The system shall deliver notifications via email, SMS, push notifications, and in-app alerts with user-configurable preferences.', priority: 'High', category: 'Communication', module: 'Notification & Communication', status: 'Validated', type: 'Functional' },
  { id: 'R12', code: 'FR-012', title: 'Timesheet & Attendance Tracking', description: 'Employees shall log work hours, breaks, and overtime. Integration with biometric systems and geo-fencing for remote workers.', priority: 'High', category: 'Attendance', module: 'Leave & Attendance Management', status: 'Validated', type: 'Functional' },
  { id: 'R13', code: 'FR-013', title: 'Learning Path Recommendations', description: 'AI-powered learning path recommendations based on career aspirations, performance data, skill assessments, and industry trends.', priority: 'Medium', category: 'Learning', module: 'Learning & Development', status: 'Extracted', type: 'Functional' },
  { id: 'R14', code: 'FR-014', title: 'Benefits Enrollment Portal', description: 'Annual open enrollment workflow with plan comparison, dependent management, life event changes, and cost calculators.', priority: 'High', category: 'Benefits', module: 'Compensation & Benefits', status: 'Validated', type: 'Functional' },
  { id: 'R15', code: 'FR-015', title: 'Candidate Pipeline Management', description: 'Track candidates through hiring stages with scorecards, interview scheduling, offer generation, and background check integration.', priority: 'Medium', category: 'Recruitment', module: 'Recruitment & Onboarding', status: 'Extracted', type: 'Functional' },
  // Non-Functional Requirements
  { id: 'R16', code: 'NFR-001', title: 'Response Time SLA', description: 'All API responses shall complete within 200ms for read operations and 500ms for write operations under normal load conditions.', priority: 'Critical', category: 'Performance', module: 'System-Wide', status: 'Validated', type: 'Non-Functional' },
  { id: 'R17', code: 'NFR-002', title: 'Concurrent User Capacity', description: 'The system shall support 10,000 concurrent users with less than 5% degradation in response time.', priority: 'Critical', category: 'Scalability', module: 'System-Wide', status: 'Validated', type: 'Non-Functional' },
  { id: 'R18', code: 'NFR-003', title: 'Data Encryption Standards', description: 'All data at rest shall use AES-256 encryption and data in transit shall use TLS 1.3. PII data requires field-level encryption.', priority: 'Critical', category: 'Security', module: 'System-Wide', status: 'Validated', type: 'Non-Functional' },
  { id: 'R19', code: 'NFR-004', title: 'System Availability', description: 'The platform shall maintain 99.95% uptime with automated failover, health checks, and zero-downtime deployments.', priority: 'Critical', category: 'Reliability', module: 'System-Wide', status: 'Validated', type: 'Non-Functional' },
  { id: 'R20', code: 'NFR-005', title: 'GDPR & Data Privacy Compliance', description: 'Full compliance with GDPR, CCPA, and SOX regulations including right to erasure, data portability, and consent management.', priority: 'Critical', category: 'Compliance', module: 'System-Wide', status: 'Validated', type: 'Non-Functional' },
  { id: 'R21', code: 'NFR-006', title: 'Horizontal Scalability', description: 'Microservices architecture enabling independent scaling of each service based on demand with container orchestration.', priority: 'High', category: 'Scalability', module: 'System-Wide', status: 'Extracted', type: 'Non-Functional' },
  { id: 'R22', code: 'NFR-007', title: 'Accessibility Standards', description: 'Full WCAG 2.1 AA compliance across all user interfaces with screen reader support, keyboard navigation, and high contrast modes.', priority: 'High', category: 'Accessibility', module: 'System-Wide', status: 'Extracted', type: 'Non-Functional' },
  { id: 'R23', code: 'NFR-008', title: 'Disaster Recovery', description: 'RPO of 1 hour and RTO of 4 hours with automated backup, cross-region replication, and documented recovery procedures.', priority: 'High', category: 'Reliability', module: 'System-Wide', status: 'Validated', type: 'Non-Functional' },
]

export const mockBusinessRules = [
  { id: 'BR1', rule: 'Leave balance cannot go negative unless approved by HR Director', module: 'Leave Management' },
  { id: 'BR2', rule: 'Performance review must be completed within 14 days of initiation', module: 'Performance' },
  { id: 'BR3', rule: 'Salary changes require dual authorization (Manager + HR)', module: 'Compensation' },
  { id: 'BR4', rule: 'Probation period employees cannot access benefits enrollment', module: 'Benefits' },
  { id: 'BR5', rule: 'Overtime exceeding 20 hours/month requires VP approval', module: 'Attendance' },
  { id: 'BR6', rule: 'All PII data must be masked in non-production environments', module: 'Compliance' },
  { id: 'BR7', rule: 'Employee termination triggers automatic access revocation within 1 hour', module: 'Security' },
  { id: 'BR8', rule: 'Annual goal setting must align with at least one organizational OKR', module: 'Performance' },
]

export const mockAssumptions = [
  { id: 'AS1', assumption: 'Organization has an existing Active Directory / Azure AD infrastructure for SSO', category: 'Infrastructure' },
  { id: 'AS2', assumption: 'Cloud deployment will use Microsoft Azure as the primary cloud provider', category: 'Infrastructure' },
  { id: 'AS3', assumption: 'English is the primary language; multi-language support is Phase 2', category: 'Scope' },
  { id: 'AS4', assumption: 'Existing payroll system (ADP) exposes REST APIs for integration', category: 'Integration' },
  { id: 'AS5', assumption: 'Organization has fewer than 50,000 employees at launch', category: 'Scale' },
  { id: 'AS6', assumption: 'Mobile app is out of scope for Phase 1; responsive web is sufficient', category: 'Scope' },
]

export const mockConstraints = [
  { id: 'CN1', constraint: 'Must comply with GDPR, CCPA, and SOX regulations', category: 'Regulatory' },
  { id: 'CN2', constraint: 'Budget limited to $2.5M for Phase 1 delivery', category: 'Budget' },
  { id: 'CN3', constraint: 'Go-live target: Q1 2027 (6-month delivery timeline)', category: 'Timeline' },
  { id: 'CN4', constraint: 'Must integrate with existing SAP SuccessFactors for historical data', category: 'Technical' },
  { id: 'CN5', constraint: 'All data must reside within US/EU data centers (data residency)', category: 'Compliance' },
]

export const mockExternalSystems = [
  { id: 'ES1', name: 'ADP Payroll', type: 'Payroll Processing', integration: 'REST API', direction: 'Bidirectional' },
  { id: 'ES2', name: 'Azure Active Directory', type: 'Identity Provider', integration: 'SAML 2.0 / OIDC', direction: 'Inbound' },
  { id: 'ES3', name: 'SAP SuccessFactors', type: 'Legacy HRMS', integration: 'OData API', direction: 'Inbound' },
  { id: 'ES4', name: 'SendGrid', type: 'Email Service', integration: 'REST API', direction: 'Outbound' },
  { id: 'ES5', name: 'Twilio', type: 'SMS Gateway', integration: 'REST API', direction: 'Outbound' },
  { id: 'ES6', name: 'Power BI', type: 'Business Intelligence', integration: 'Embedded SDK', direction: 'Outbound' },
  { id: 'ES7', name: 'DocuSign', type: 'Electronic Signatures', integration: 'REST API', direction: 'Bidirectional' },
  { id: 'ES8', name: 'Greenhouse', type: 'Applicant Tracking', integration: 'Webhook + REST', direction: 'Bidirectional' },
]

export const mockRisks = [
  { id: 'RK1', risk: 'Data migration from SAP SuccessFactors may have data quality issues', probability: 'High', impact: 'High', mitigation: 'Conduct data profiling and cleansing sprint in Week 2-3' },
  { id: 'RK2', risk: 'SSO integration complexity with multiple identity providers', probability: 'Medium', impact: 'High', mitigation: 'Prototype SSO integration in Sprint 1' },
  { id: 'RK3', risk: 'Performance degradation with 10K concurrent users', probability: 'Medium', impact: 'Critical', mitigation: 'Load testing with k6/Gatling from Sprint 4' },
  { id: 'RK4', risk: 'Scope creep from business stakeholders during UAT', probability: 'High', impact: 'Medium', mitigation: 'Strict change control board with documented CR process' },
  { id: 'RK5', risk: 'Third-party API rate limiting (ADP, SendGrid)', probability: 'Medium', impact: 'Medium', mitigation: 'Implement circuit breaker pattern and request queuing' },
]

export const mockAPIs: APIEndpoint[] = [
  {
    id: 'API1', method: 'POST', endpoint: '/api/v1/auth/login',
    description: 'Authenticate user with SSO token exchange and generate JWT session', module: 'Authentication',
    sampleRequest: '{\n  "ssoToken": "eyJhbGciOiJSUzI1NiIs...",\n  "provider": "azure-ad",\n  "tenantId": "org-12345"\n}',
    sampleResponse: '{\n  "accessToken": "eyJhbGciOiJIUzI1NiIs...",\n  "refreshToken": "dGhpcyBpcyBhIHJlZnJlc2...",\n  "expiresIn": 3600,\n  "user": {\n    "id": "emp-001",\n    "name": "Sarah Mitchell",\n    "role": "Manager",\n    "department": "Engineering"\n  }\n}',
    statusCodes: [{ code: 200, description: 'Login successful' }, { code: 401, description: 'Invalid SSO token' }, { code: 403, description: 'Account suspended' }], auth: false
  },
  {
    id: 'API2', method: 'GET', endpoint: '/api/v1/employees/{id}/profile',
    description: 'Retrieve complete employee profile with personal, professional, and organizational data', module: 'Employee',
    sampleResponse: '{\n  "id": "emp-001",\n  "firstName": "Sarah",\n  "lastName": "Mitchell",\n  "email": "sarah.mitchell@company.com",\n  "department": "Engineering",\n  "designation": "Senior Software Engineer",\n  "manager": {\n    "id": "emp-042",\n    "name": "David Chen"\n  },\n  "joinDate": "2023-03-15",\n  "location": "San Francisco, CA",\n  "skills": ["React", "Node.js", "AWS", "Python"]\n}',
    statusCodes: [{ code: 200, description: 'Profile retrieved' }, { code: 404, description: 'Employee not found' }, { code: 403, description: 'Access denied' }], auth: true
  },
  {
    id: 'API3', method: 'GET', endpoint: '/api/v1/dashboard/executive',
    description: 'Retrieve executive dashboard KPIs including headcount, attrition, engagement, and performance metrics', module: 'Analytics',
    sampleResponse: '{\n  "totalHeadcount": 4287,\n  "attritionRate": 12.4,\n  "engagementScore": 78.5,\n  "avgPerformanceRating": 3.8,\n  "openPositions": 142,\n  "timeToHire": 34,\n  "trainingCompletion": 87.2,\n  "diversityIndex": 0.72\n}',
    statusCodes: [{ code: 200, description: 'Dashboard data retrieved' }, { code: 403, description: 'Insufficient permissions' }], auth: true
  },
  {
    id: 'API4', method: 'POST', endpoint: '/api/v1/performance/reviews',
    description: 'Create a new performance review cycle with configurable parameters', module: 'Performance',
    sampleRequest: '{\n  "employeeId": "emp-001",\n  "reviewCycle": "Q2-2026",\n  "type": "360-degree",\n  "reviewers": ["emp-042", "emp-015", "emp-023"],\n  "dueDate": "2026-08-15",\n  "goals": ["GOAL-001", "GOAL-003"]\n}',
    sampleResponse: '{\n  "reviewId": "rev-2026-q2-001",\n  "status": "initiated",\n  "createdAt": "2026-07-09T10:30:00Z",\n  "notifications": {\n    "sent": 4,\n    "channels": ["email", "in-app"]\n  }\n}',
    statusCodes: [{ code: 201, description: 'Review created' }, { code: 400, description: 'Invalid review parameters' }, { code: 409, description: 'Active review exists' }], auth: true
  },
  {
    id: 'API5', method: 'PUT', endpoint: '/api/v1/leave/requests/{id}/approve',
    description: 'Approve or reject a leave request with optional comments and delegation', module: 'Leave Management',
    sampleRequest: '{\n  "action": "approve",\n  "comments": "Approved. Please ensure handover notes are shared.",\n  "delegateTo": "emp-034"\n}',
    sampleResponse: '{\n  "requestId": "leave-2026-0891",\n  "status": "approved",\n  "approvedBy": "emp-042",\n  "approvedAt": "2026-07-09T14:22:00Z",\n  "remainingBalance": 12\n}',
    statusCodes: [{ code: 200, description: 'Request processed' }, { code: 404, description: 'Request not found' }, { code: 403, description: 'Not authorized' }], auth: true
  },
  {
    id: 'API6', method: 'GET', endpoint: '/api/v1/analytics/workforce',
    description: 'Retrieve workforce analytics with filtering, grouping, and time-series data', module: 'Analytics',
    sampleResponse: '{\n  "period": "2026-Q2",\n  "departments": [\n    { "name": "Engineering", "headcount": 892, "attrition": 8.2, "engagement": 82 },\n    { "name": "Sales", "headcount": 456, "attrition": 15.1, "engagement": 74 },\n    { "name": "HR", "headcount": 128, "attrition": 5.4, "engagement": 88 }\n  ],\n  "trends": {\n    "hiringVelocity": "+12%",\n    "trainingROI": "$4.2M"\n  }\n}',
    statusCodes: [{ code: 200, description: 'Analytics retrieved' }, { code: 403, description: 'Insufficient role' }], auth: true
  },
  {
    id: 'API7', method: 'POST', endpoint: '/api/v1/onboarding/initiate',
    description: 'Initiate automated onboarding workflow for a new hire', module: 'Onboarding',
    sampleRequest: '{\n  "candidateId": "cand-0567",\n  "startDate": "2026-08-01",\n  "department": "Engineering",\n  "manager": "emp-042",\n  "equipment": ["laptop-macbook-pro", "monitor-4k", "headset"],\n  "accessGroups": ["engineering", "github", "jira"]\n}',
    sampleResponse: '{\n  "onboardingId": "onb-2026-0567",\n  "status": "initiated",\n  "tasks": 12,\n  "estimatedCompletion": "2026-08-05",\n  "workflowUrl": "/onboarding/onb-2026-0567"\n}',
    statusCodes: [{ code: 201, description: 'Onboarding initiated' }, { code: 400, description: 'Missing required fields' }], auth: true
  },
  {
    id: 'API8', method: 'DELETE', endpoint: '/api/v1/employees/{id}/offboard',
    description: 'Initiate employee offboarding with access revocation and exit workflow', module: 'Employee',
    sampleResponse: '{\n  "offboardingId": "off-2026-0234",\n  "status": "initiated",\n  "accessRevoked": true,\n  "exitSurvey": "pending",\n  "equipmentReturn": "scheduled",\n  "finalSettlement": "processing"\n}',
    statusCodes: [{ code: 200, description: 'Offboarding initiated' }, { code: 404, description: 'Employee not found' }, { code: 403, description: 'HR role required' }], auth: true
  },
  {
    id: 'API9', method: 'GET', endpoint: '/api/v1/reports/generate',
    description: 'Generate compliance, workforce, or executive report in specified format', module: 'Reports',
    sampleResponse: '{\n  "reportId": "rpt-2026-0891",\n  "type": "workforce-analytics",\n  "format": "pdf",\n  "status": "generated",\n  "downloadUrl": "/api/v1/reports/rpt-2026-0891/download",\n  "generatedAt": "2026-07-09T15:00:00Z",\n  "pages": 24\n}',
    statusCodes: [{ code: 200, description: 'Report generated' }, { code: 400, description: 'Invalid parameters' }], auth: true
  },
  {
    id: 'API10', method: 'PATCH', endpoint: '/api/v1/goals/{id}',
    description: 'Update goal progress, status, or key results', module: 'Performance',
    sampleRequest: '{\n  "progress": 75,\n  "status": "on-track",\n  "keyResults": [\n    { "id": "kr-001", "current": 85, "target": 100 }\n  ],\n  "notes": "Completed sprint deliverables ahead of schedule"\n}',
    sampleResponse: '{\n  "goalId": "goal-001",\n  "progress": 75,\n  "status": "on-track",\n  "updatedAt": "2026-07-09T16:00:00Z"\n}',
    statusCodes: [{ code: 200, description: 'Goal updated' }, { code: 404, description: 'Goal not found' }], auth: true
  },
]

export const mockDBEntities: DBEntity[] = [
  {
    id: 'E1', name: 'Employee', description: 'Core employee master data',
    fields: [
      { name: 'employee_id', type: 'UUID', pk: true, description: 'Unique employee identifier' },
      { name: 'first_name', type: 'VARCHAR(100)', description: 'Employee first name' },
      { name: 'last_name', type: 'VARCHAR(100)', description: 'Employee last name' },
      { name: 'email', type: 'VARCHAR(255)', description: 'Corporate email address' },
      { name: 'department_id', type: 'UUID', fk: 'Department.department_id', description: 'FK to Department' },
      { name: 'manager_id', type: 'UUID', fk: 'Employee.employee_id', nullable: true, description: 'FK to reporting manager' },
      { name: 'designation', type: 'VARCHAR(200)', description: 'Job title / designation' },
      { name: 'join_date', type: 'DATE', description: 'Date of joining' },
      { name: 'status', type: 'ENUM', description: 'active, on_leave, terminated, probation' },
      { name: 'location', type: 'VARCHAR(200)', description: 'Office location' },
      { name: 'created_at', type: 'TIMESTAMP', description: 'Record creation timestamp' },
      { name: 'updated_at', type: 'TIMESTAMP', description: 'Last update timestamp' },
    ]
  },
  {
    id: 'E2', name: 'Department', description: 'Organizational departments and hierarchy',
    fields: [
      { name: 'department_id', type: 'UUID', pk: true, description: 'Unique department identifier' },
      { name: 'name', type: 'VARCHAR(200)', description: 'Department name' },
      { name: 'parent_department_id', type: 'UUID', fk: 'Department.department_id', nullable: true, description: 'Parent department for hierarchy' },
      { name: 'head_employee_id', type: 'UUID', fk: 'Employee.employee_id', nullable: true, description: 'Department head' },
      { name: 'cost_center', type: 'VARCHAR(50)', description: 'Cost center code' },
      { name: 'created_at', type: 'TIMESTAMP', description: 'Record creation timestamp' },
    ]
  },
  {
    id: 'E3', name: 'PerformanceReview', description: 'Performance review cycles and ratings',
    fields: [
      { name: 'review_id', type: 'UUID', pk: true, description: 'Unique review identifier' },
      { name: 'employee_id', type: 'UUID', fk: 'Employee.employee_id', description: 'Employee being reviewed' },
      { name: 'reviewer_id', type: 'UUID', fk: 'Employee.employee_id', description: 'Reviewer (manager/peer)' },
      { name: 'review_cycle', type: 'VARCHAR(20)', description: 'Review cycle (e.g., Q2-2026)' },
      { name: 'type', type: 'ENUM', description: 'annual, quarterly, 360_degree, probation' },
      { name: 'overall_rating', type: 'DECIMAL(3,2)', nullable: true, description: 'Overall rating (1.00-5.00)' },
      { name: 'status', type: 'ENUM', description: 'draft, submitted, approved, calibrated' },
      { name: 'comments', type: 'TEXT', nullable: true, description: 'Review comments' },
      { name: 'submitted_at', type: 'TIMESTAMP', nullable: true, description: 'Submission timestamp' },
      { name: 'created_at', type: 'TIMESTAMP', description: 'Record creation timestamp' },
    ]
  },
  {
    id: 'E4', name: 'Goal', description: 'Employee goals and OKRs',
    fields: [
      { name: 'goal_id', type: 'UUID', pk: true, description: 'Unique goal identifier' },
      { name: 'employee_id', type: 'UUID', fk: 'Employee.employee_id', description: 'Goal owner' },
      { name: 'title', type: 'VARCHAR(500)', description: 'Goal title' },
      { name: 'description', type: 'TEXT', description: 'Detailed goal description' },
      { name: 'category', type: 'ENUM', description: 'individual, team, organizational' },
      { name: 'progress', type: 'INTEGER', description: 'Progress percentage (0-100)' },
      { name: 'status', type: 'ENUM', description: 'not_started, on_track, at_risk, completed' },
      { name: 'due_date', type: 'DATE', description: 'Target completion date' },
      { name: 'weightage', type: 'DECIMAL(5,2)', description: 'Goal weightage in overall assessment' },
      { name: 'created_at', type: 'TIMESTAMP', description: 'Record creation timestamp' },
    ]
  },
  {
    id: 'E5', name: 'LeaveRequest', description: 'Employee leave requests and approvals',
    fields: [
      { name: 'request_id', type: 'UUID', pk: true, description: 'Unique request identifier' },
      { name: 'employee_id', type: 'UUID', fk: 'Employee.employee_id', description: 'Requesting employee' },
      { name: 'leave_type', type: 'ENUM', description: 'annual, sick, personal, maternity, paternity' },
      { name: 'start_date', type: 'DATE', description: 'Leave start date' },
      { name: 'end_date', type: 'DATE', description: 'Leave end date' },
      { name: 'days', type: 'DECIMAL(4,1)', description: 'Number of leave days' },
      { name: 'reason', type: 'TEXT', nullable: true, description: 'Leave reason' },
      { name: 'status', type: 'ENUM', description: 'pending, approved, rejected, cancelled' },
      { name: 'approved_by', type: 'UUID', fk: 'Employee.employee_id', nullable: true, description: 'Approving manager' },
      { name: 'created_at', type: 'TIMESTAMP', description: 'Record creation timestamp' },
    ]
  },
  {
    id: 'E6', name: 'Attendance', description: 'Daily attendance and timesheet records',
    fields: [
      { name: 'attendance_id', type: 'UUID', pk: true, description: 'Unique attendance record' },
      { name: 'employee_id', type: 'UUID', fk: 'Employee.employee_id', description: 'Employee' },
      { name: 'date', type: 'DATE', description: 'Attendance date' },
      { name: 'check_in', type: 'TIMESTAMP', nullable: true, description: 'Check-in time' },
      { name: 'check_out', type: 'TIMESTAMP', nullable: true, description: 'Check-out time' },
      { name: 'total_hours', type: 'DECIMAL(5,2)', nullable: true, description: 'Total working hours' },
      { name: 'overtime_hours', type: 'DECIMAL(5,2)', description: 'Overtime hours' },
      { name: 'status', type: 'ENUM', description: 'present, absent, half_day, remote, holiday' },
      { name: 'created_at', type: 'TIMESTAMP', description: 'Record creation timestamp' },
    ]
  },
  {
    id: 'E7', name: 'Notification', description: 'System notifications and alerts',
    fields: [
      { name: 'notification_id', type: 'UUID', pk: true, description: 'Unique notification identifier' },
      { name: 'recipient_id', type: 'UUID', fk: 'Employee.employee_id', description: 'Notification recipient' },
      { name: 'title', type: 'VARCHAR(500)', description: 'Notification title' },
      { name: 'message', type: 'TEXT', description: 'Notification body' },
      { name: 'type', type: 'ENUM', description: 'info, warning, action_required, reminder' },
      { name: 'channel', type: 'ENUM', description: 'email, sms, push, in_app' },
      { name: 'is_read', type: 'BOOLEAN', description: 'Read status' },
      { name: 'action_url', type: 'VARCHAR(500)', nullable: true, description: 'Action link URL' },
      { name: 'created_at', type: 'TIMESTAMP', description: 'Record creation timestamp' },
    ]
  },
  {
    id: 'E8', name: 'AuditLog', description: 'Immutable audit trail for compliance',
    fields: [
      { name: 'log_id', type: 'UUID', pk: true, description: 'Unique log identifier' },
      { name: 'actor_id', type: 'UUID', fk: 'Employee.employee_id', description: 'User who performed action' },
      { name: 'entity_type', type: 'VARCHAR(100)', description: 'Target entity type' },
      { name: 'entity_id', type: 'UUID', description: 'Target entity ID' },
      { name: 'action', type: 'ENUM', description: 'create, read, update, delete, approve, reject' },
      { name: 'changes', type: 'JSONB', nullable: true, description: 'Before/after change payload' },
      { name: 'ip_address', type: 'VARCHAR(45)', description: 'Client IP address' },
      { name: 'user_agent', type: 'TEXT', description: 'Client user agent' },
      { name: 'created_at', type: 'TIMESTAMP', description: 'Audit event timestamp' },
    ]
  },
]

export const mockArchitectureComponents: ArchitectureComponent[] = [
  { id: 'ac1', name: 'Users', type: 'Client', technology: 'Browser / Mobile', description: 'End users accessing the platform', cloudService: '-', icon: 'Users', layer: 'Presentation', x: 400, y: 0 },
  { id: 'ac2', name: 'Web Portal', type: 'Frontend', technology: 'React 18 + TypeScript', description: 'Single Page Application with responsive design', cloudService: 'Azure Static Web Apps', icon: 'Globe', layer: 'Presentation', x: 400, y: 100 },
  { id: 'ac3', name: 'CDN', type: 'Content Delivery', technology: 'Azure CDN', description: 'Global content delivery for static assets', cloudService: 'Azure CDN', icon: 'Cloud', layer: 'Presentation', x: 650, y: 100 },
  { id: 'ac4', name: 'API Gateway', type: 'Gateway', technology: 'Azure API Management', description: 'API gateway for routing, throttling, and authentication', cloudService: 'Azure APIM', icon: 'Shield', layer: 'Middleware', x: 400, y: 220 },
  { id: 'ac5', name: 'Auth Service', type: 'Microservice', technology: 'Node.js + Passport', description: 'SSO, JWT management, RBAC authorization', cloudService: 'Azure AD B2C', icon: 'Key', layer: 'Backend', x: 150, y: 340 },
  { id: 'ac6', name: 'Employee Service', type: 'Microservice', technology: '.NET 8 / C#', description: 'Employee CRUD, profiles, org chart', cloudService: 'Azure Container Apps', icon: 'User', layer: 'Backend', x: 300, y: 340 },
  { id: 'ac7', name: 'Performance Service', type: 'Microservice', technology: '.NET 8 / C#', description: 'Reviews, goals, OKRs, calibration', cloudService: 'Azure Container Apps', icon: 'Target', layer: 'Backend', x: 450, y: 340 },
  { id: 'ac8', name: 'Leave Service', type: 'Microservice', technology: 'Node.js', description: 'Leave management, attendance, timesheets', cloudService: 'Azure Container Apps', icon: 'Calendar', layer: 'Backend', x: 600, y: 340 },
  { id: 'ac9', name: 'Analytics Service', type: 'Microservice', technology: 'Python + FastAPI', description: 'Workforce analytics, predictions, reports', cloudService: 'Azure Container Apps', icon: 'BarChart3', layer: 'Backend', x: 750, y: 340 },
  { id: 'ac10', name: 'Notification Service', type: 'Microservice', technology: 'Node.js', description: 'Multi-channel notification dispatch', cloudService: 'Azure Functions', icon: 'Bell', layer: 'Backend', x: 150, y: 460 },
  { id: 'ac11', name: 'PostgreSQL', type: 'Database', technology: 'PostgreSQL 16', description: 'Primary relational database', cloudService: 'Azure Database for PostgreSQL', icon: 'Database', layer: 'Data', x: 300, y: 480 },
  { id: 'ac12', name: 'Redis Cache', type: 'Cache', technology: 'Redis 7', description: 'Session store, caching, rate limiting', cloudService: 'Azure Cache for Redis', icon: 'Zap', layer: 'Data', x: 450, y: 480 },
  { id: 'ac13', name: 'Blob Storage', type: 'Storage', technology: 'Azure Blob', description: 'Document storage, avatars, attachments', cloudService: 'Azure Blob Storage', icon: 'HardDrive', layer: 'Data', x: 600, y: 480 },
  { id: 'ac14', name: 'Search Engine', type: 'Search', technology: 'Elasticsearch', description: 'Full-text search across employees, docs', cloudService: 'Azure Cognitive Search', icon: 'Search', layer: 'Data', x: 750, y: 480 },
  { id: 'ac15', name: 'Message Queue', type: 'Messaging', technology: 'RabbitMQ', description: 'Async messaging between services', cloudService: 'Azure Service Bus', icon: 'ArrowLeftRight', layer: 'Infrastructure', x: 150, y: 580 },
  { id: 'ac16', name: 'Monitoring', type: 'Observability', technology: 'Prometheus + Grafana', description: 'Metrics, dashboards, alerting', cloudService: 'Azure Monitor', icon: 'Activity', layer: 'Infrastructure', x: 350, y: 600 },
  { id: 'ac17', name: 'Logging', type: 'Observability', technology: 'ELK Stack', description: 'Centralized logging and log analysis', cloudService: 'Azure Log Analytics', icon: 'FileText', layer: 'Infrastructure', x: 550, y: 600 },
  { id: 'ac18', name: 'AI / ML Service', type: 'AI', technology: 'Python + TensorFlow', description: 'Attrition prediction, skill matching, NLP', cloudService: 'Azure ML', icon: 'Brain', layer: 'Backend', x: 750, y: 580 },
]

export const mockRecommendations: Recommendation[] = [
  { id: 'REC1', title: 'Add API Rate Limiting', reason: 'No rate limiting detected on API Gateway. External-facing APIs are vulnerable to abuse and DDoS attacks.', impact: 'Critical', priority: 1, category: 'Security', applied: false },
  { id: 'REC2', title: 'Implement Circuit Breaker Pattern', reason: 'External integrations (ADP, SendGrid) lack fault tolerance. Service failures could cascade through the system.', impact: 'High', priority: 2, category: 'Reliability', applied: false },
  { id: 'REC3', title: 'Add Redis Cache Layer', reason: 'Frequently accessed data (employee profiles, org chart) should be cached to reduce database load by ~60%.', impact: 'High', priority: 3, category: 'Performance', applied: true },
  { id: 'REC4', title: 'Enable Disaster Recovery', reason: 'No DR configuration detected. Critical enterprise system requires cross-region failover and automated backup.', impact: 'Critical', priority: 4, category: 'Reliability', applied: false },
  { id: 'REC5', title: 'Add Field-Level Encryption', reason: 'PII data (SSN, salary, medical records) requires field-level encryption beyond TLS for GDPR/SOX compliance.', impact: 'Critical', priority: 5, category: 'Security', applied: false },
  { id: 'REC6', title: 'Implement Event Sourcing for Audit', reason: 'Current audit logging may miss edge cases. Event sourcing provides a complete, immutable record of all state changes.', impact: 'Medium', priority: 6, category: 'Compliance', applied: false },
  { id: 'REC7', title: 'Add Health Check Endpoints', reason: 'Microservices lack standardized health check endpoints for orchestration platform liveness and readiness probes.', impact: 'Medium', priority: 7, category: 'Reliability', applied: false },
  { id: 'REC8', title: 'Implement Blue-Green Deployment', reason: 'Zero-downtime deployment strategy needed for continuous delivery pipeline with instant rollback capability.', impact: 'Medium', priority: 8, category: 'DevOps', applied: false },
]

export const mockValidationWarnings: ValidationWarning[] = [
  { id: 'VW1', title: 'Authentication Service - Single Point of Failure', priority: 'Critical', description: 'Authentication service has no redundancy configured. A failure would lock out all users.', recommendedFix: 'Deploy Auth Service in active-active configuration across availability zones', category: 'Reliability', resolved: false },
  { id: 'VW2', title: 'Missing Audit Logging on DELETE Operations', priority: 'Critical', description: 'DELETE operations on Employee and Leave endpoints lack comprehensive audit trail logging.', recommendedFix: 'Add middleware to capture all destructive operations with before/after state', category: 'Compliance', resolved: false },
  { id: 'VW3', title: 'No CORS Policy Defined', priority: 'High', description: 'API Gateway lacks explicit CORS policy configuration, potentially allowing unauthorized cross-origin requests.', recommendedFix: 'Configure strict CORS whitelist on API Gateway with allowed origins and methods', category: 'Security', resolved: false },
  { id: 'VW4', title: 'Database Connection Pool Not Configured', priority: 'High', description: 'PostgreSQL connection pooling not specified. Under high load, connection exhaustion could cause service outages.', recommendedFix: 'Implement PgBouncer with connection pool size of 100-200 connections per service', category: 'Performance', resolved: false },
  { id: 'VW5', title: 'Missing Notification Retry Mechanism', priority: 'Medium', description: 'Notification service has no retry policy for failed deliveries. Critical notifications (approvals, escalations) could be lost.', recommendedFix: 'Implement exponential backoff retry with dead letter queue for failed notifications', category: 'Reliability', resolved: false },
  { id: 'VW6', title: 'Search Index Update Strategy Missing', priority: 'Medium', description: 'No defined strategy for keeping Elasticsearch indices in sync with PostgreSQL data changes.', recommendedFix: 'Implement Change Data Capture (CDC) with Debezium for real-time index synchronization', category: 'Data Integrity', resolved: false },
  { id: 'VW7', title: 'Static Assets Not Compressed', priority: 'Low', description: 'Frontend build output lacks Brotli/Gzip compression configuration for static assets served via CDN.', recommendedFix: 'Enable Brotli compression in build pipeline and configure CDN compression rules', category: 'Performance', resolved: false },
]

export const mockTechRecommendations: TechRecommendation[] = [
  { category: 'Frontend', technology: 'React 18 + TypeScript', confidence: 96, reason: 'Enterprise-grade component ecosystem, strong typing, large talent pool', alternatives: ['Angular 17', 'Vue 3 + TypeScript'] },
  { category: 'Backend', technology: '.NET 8 / C#', confidence: 92, reason: 'Enterprise standard, excellent Azure integration, high performance', alternatives: ['Node.js + NestJS', 'Java Spring Boot'] },
  { category: 'Database', technology: 'PostgreSQL 16', confidence: 94, reason: 'ACID compliance, JSON support, excellent for complex queries and relationships', alternatives: ['SQL Server', 'MySQL 8'] },
  { category: 'Authentication', technology: 'Azure AD B2C + OAuth 2.0', confidence: 98, reason: 'Native SSO integration, enterprise identity management, SAML/OIDC support', alternatives: ['Auth0', 'Okta'] },
  { category: 'Cloud Platform', technology: 'Microsoft Azure', confidence: 95, reason: 'Enterprise agreements, compliance certifications, comprehensive PaaS services', alternatives: ['AWS', 'Google Cloud Platform'] },
  { category: 'Container Platform', technology: 'Azure Kubernetes Service', confidence: 89, reason: 'Auto-scaling, self-healing, service mesh support, enterprise Kubernetes managed service', alternatives: ['Azure Container Apps', 'Docker Swarm'] },
  { category: 'Object Storage', technology: 'Azure Blob Storage', confidence: 97, reason: 'Cost-effective, tiered storage, native encryption, lifecycle management', alternatives: ['AWS S3', 'MinIO'] },
  { category: 'AI Platform', technology: 'Azure Machine Learning', confidence: 88, reason: 'MLOps pipeline, model registry, AutoML, integrated with Azure ecosystem', alternatives: ['AWS SageMaker', 'Google Vertex AI'] },
  { category: 'Monitoring', technology: 'Prometheus + Grafana', confidence: 91, reason: 'Industry standard observability stack, powerful PromQL, extensive dashboarding', alternatives: ['Azure Monitor + App Insights', 'Datadog'] },
  { category: 'Messaging', technology: 'Azure Service Bus', confidence: 90, reason: 'Enterprise messaging with transactions, dead-letter queues, and session support', alternatives: ['RabbitMQ', 'Apache Kafka'] },
  { category: 'Search Engine', technology: 'Azure Cognitive Search', confidence: 87, reason: 'AI-powered search with semantic ranking, integrated with Azure ecosystem', alternatives: ['Elasticsearch', 'Algolia'] },
  { category: 'CI/CD', technology: 'Azure DevOps Pipelines', confidence: 93, reason: 'Tight Azure integration, YAML pipelines, artifact management, board integration', alternatives: ['GitHub Actions', 'GitLab CI'] },
]

export const mockHealthMetrics: HealthMetric[] = [
  { name: 'Completeness', score: 82, maxScore: 100, recommendations: ['Add disaster recovery configuration', 'Define data backup strategy', 'Complete API documentation'] },
  { name: 'Security', score: 71, maxScore: 100, recommendations: ['Implement field-level encryption', 'Add API rate limiting', 'Configure CORS policies'] },
  { name: 'Performance', score: 78, maxScore: 100, recommendations: ['Add connection pooling', 'Enable static asset compression', 'Implement query optimization'] },
  { name: 'Scalability', score: 85, maxScore: 100, recommendations: ['Configure auto-scaling rules', 'Add horizontal pod autoscaler', 'Implement database sharding strategy'] },
  { name: 'Maintainability', score: 88, maxScore: 100, recommendations: ['Add API versioning strategy', 'Implement feature flags', 'Standardize error handling'] },
  { name: 'Reliability', score: 74, maxScore: 100, recommendations: ['Add circuit breaker pattern', 'Implement retry policies', 'Configure health check endpoints'] },
  { name: 'Cloud Readiness', score: 91, maxScore: 100, recommendations: ['Containerize remaining services', 'Implement infrastructure as code', 'Add cost monitoring'] },
]

export const overallHealthScore = Math.round(mockHealthMetrics.reduce((a, b) => a + b.score, 0) / mockHealthMetrics.length)

export const mockKPIs = {
  documentsUploaded: 5,
  requirementsExtracted: 134,
  businessModules: 10,
  generatedDiagrams: 8,
  aiConfidenceScore: 94,
  architectureHealthScore: overallHealthScore,
}

export const mockRecentActivity = [
  { id: '1', action: 'Architecture diagram generated', detail: 'Enterprise solution architecture with 18 components', time: new Date(Date.now() - 300000), icon: 'Cpu' },
  { id: '2', action: 'Requirements extracted', detail: '23 functional + 8 non-functional requirements identified', time: new Date(Date.now() - 1200000), icon: 'FileSearch' },
  { id: '3', action: 'Business flow generated', detail: 'High-level process flow with 14 nodes', time: new Date(Date.now() - 2400000), icon: 'GitBranch' },
  { id: '4', action: 'API endpoints designed', detail: '10 REST API endpoints across 6 modules', time: new Date(Date.now() - 4800000), icon: 'Code' },
  { id: '5', action: 'Database schema generated', detail: '8 entities with relationships and constraints', time: new Date(Date.now() - 7200000), icon: 'Database' },
  { id: '6', action: 'Document analyzed', detail: 'EPWMS_Business_Requirements_v2.1.pdf — 87 pages processed', time: new Date(Date.now() - 10800000), icon: 'FileCheck' },
  { id: '7', action: 'Technology recommendations generated', detail: '12 technology choices with confidence scores', time: new Date(Date.now() - 14400000), icon: 'Sparkles' },
  { id: '8', action: 'Validation completed', detail: '7 warnings identified, 2 critical issues', time: new Date(Date.now() - 18000000), icon: 'AlertTriangle' },
]

export const mockProcessingSteps = [
  { label: 'Reading document...', duration: 1500 },
  { label: 'Extracting headings & structure...', duration: 1200 },
  { label: 'Extracting business requirements...', duration: 2000 },
  { label: 'Identifying actors & stakeholders...', duration: 1000 },
  { label: 'Analyzing business processes...', duration: 1800 },
  { label: 'Understanding integrations...', duration: 1400 },
  { label: 'Generating architecture...', duration: 2200 },
  { label: 'Generating diagrams...', duration: 1600 },
  { label: 'Generating report...', duration: 1000 },
]

export const mockChatSuggestions = [
  'Summarize the BRD',
  'List all actors and their roles',
  'Which integrations are required?',
  'Generate user stories for Leave Management',
  'What APIs are needed for the Employee Portal?',
  'Explain the business flow for Performance Reviews',
  'What are the critical non-functional requirements?',
  'Identify security risks in the architecture',
]

export const mockMermaidBusinessFlow = `graph TD
    A[Employee Login] -->|SSO Authentication| B{Role Check}
    B -->|Employee| C[Self-Service Dashboard]
    B -->|Manager| D[Manager Dashboard]
    B -->|HR Admin| E[HR Admin Console]
    B -->|Executive| F[Executive Dashboard]
    
    C --> G[View Profile]
    C --> H[Submit Leave Request]
    C --> I[View Goals & OKRs]
    C --> J[View Payslip]
    C --> K[Learning Portal]
    
    D --> L[Approve/Reject Leave]
    D --> M[Initiate Performance Review]
    D --> N[View Team Analytics]
    D --> O[Set Team Goals]
    
    H --> P{Manager Approval}
    P -->|Approved| Q[Update Leave Balance]
    P -->|Rejected| R[Notify Employee]
    Q --> S[Sync with Payroll]
    
    M --> T[360° Feedback Collection]
    T --> U[Self Assessment]
    T --> V[Peer Review]
    T --> W[Manager Review]
    U & V & W --> X[Calibration Meeting]
    X --> Y[Final Rating]
    Y --> Z[Compensation Review]
    
    E --> AA[Workforce Analytics]
    E --> AB[Compliance Reports]
    E --> AC[Onboarding Management]
    E --> AD[Policy Management]
    
    F --> AE[KPI Dashboard]
    F --> AF[Attrition Prediction]
    F --> AG[Strategic Reports]

    style A fill:#3B82F6,stroke:#2563EB,color:#fff
    style B fill:#8B5CF6,stroke:#7C3AED,color:#fff
    style C fill:#10B981,stroke:#059669,color:#fff
    style D fill:#10B981,stroke:#059669,color:#fff
    style E fill:#10B981,stroke:#059669,color:#fff
    style F fill:#10B981,stroke:#059669,color:#fff
    style P fill:#F59E0B,stroke:#D97706,color:#fff
    style X fill:#F59E0B,stroke:#D97706,color:#fff
`

export const mockMermaidERDiagram = `erDiagram
    Employee ||--o{ PerformanceReview : "receives"
    Employee ||--o{ Goal : "owns"
    Employee ||--o{ LeaveRequest : "submits"
    Employee ||--o{ Attendance : "logs"
    Employee ||--o{ Notification : "receives"
    Employee ||--o{ AuditLog : "generates"
    Employee }o--|| Department : "belongs to"
    Employee }o--o| Employee : "reports to"
    Department }o--o| Department : "child of"
    Department }o--o| Employee : "headed by"
    PerformanceReview }o--|| Employee : "reviewed by"
    LeaveRequest }o--o| Employee : "approved by"
    
    Employee {
        UUID employee_id PK
        VARCHAR first_name
        VARCHAR last_name
        VARCHAR email
        UUID department_id FK
        UUID manager_id FK
        VARCHAR designation
        DATE join_date
        ENUM status
    }
    
    Department {
        UUID department_id PK
        VARCHAR name
        UUID parent_department_id FK
        UUID head_employee_id FK
        VARCHAR cost_center
    }
    
    PerformanceReview {
        UUID review_id PK
        UUID employee_id FK
        UUID reviewer_id FK
        VARCHAR review_cycle
        ENUM type
        DECIMAL overall_rating
        ENUM status
    }
    
    Goal {
        UUID goal_id PK
        UUID employee_id FK
        VARCHAR title
        TEXT description
        INTEGER progress
        ENUM status
        DATE due_date
    }
    
    LeaveRequest {
        UUID request_id PK
        UUID employee_id FK
        ENUM leave_type
        DATE start_date
        DATE end_date
        ENUM status
        UUID approved_by FK
    }
    
    Attendance {
        UUID attendance_id PK
        UUID employee_id FK
        DATE date
        TIMESTAMP check_in
        TIMESTAMP check_out
        DECIMAL total_hours
        ENUM status
    }
    
    Notification {
        UUID notification_id PK
        UUID recipient_id FK
        VARCHAR title
        TEXT message
        ENUM type
        BOOLEAN is_read
    }
    
    AuditLog {
        UUID log_id PK
        UUID actor_id FK
        VARCHAR entity_type
        ENUM action
        JSONB changes
        TIMESTAMP created_at
    }
`

export const mockVersionHistory = [
  { id: 'v3', version: 'v3.0', name: 'Production Ready', date: new Date('2026-07-09T10:30:00'), changes: 'Added Redis cache, monitoring, and DR configuration', components: 18, connections: 24, author: 'AI Copilot' },
  { id: 'v2', version: 'v2.0', name: 'Enhanced Architecture', date: new Date('2026-07-08T15:45:00'), changes: 'Added search engine, AI service, and message queue', components: 15, connections: 20, author: 'AI Copilot' },
  { id: 'v1', version: 'v1.0', name: 'Initial Architecture', date: new Date('2026-07-08T10:00:00'), changes: 'Auto-generated from BRD analysis', components: 12, connections: 16, author: 'AI Copilot' },
]

export const mockExportItems = [
  { id: 'EX1', name: 'Business Flow Diagram', icon: 'GitBranch', formats: ['PNG', 'SVG', 'PDF', 'Mermaid', 'PlantUML'], lastExported: new Date('2026-07-09T09:00:00') },
  { id: 'EX2', name: 'Solution Architecture', icon: 'Cpu', formats: ['PNG', 'SVG', 'PDF', 'Draw.io', 'Visio', 'JSON'], lastExported: new Date('2026-07-09T08:30:00') },
  { id: 'EX3', name: 'ER Diagram', icon: 'Database', formats: ['PNG', 'SVG', 'PDF', 'Mermaid', 'PlantUML', 'SQL'], lastExported: null },
  { id: 'EX5', name: 'Requirements Document', icon: 'FileText', formats: ['PDF', 'DOCX', 'CSV', 'JSON', 'Markdown'], lastExported: new Date('2026-07-08T14:00:00') },
  { id: 'EX6', name: 'Complete Report', icon: 'BookOpen', formats: ['PDF', 'DOCX', 'Markdown', 'HTML'], lastExported: new Date('2026-07-09T10:00:00') },
]

export const mockDownloadHistory = [
  { id: 'DH1', name: 'Complete_Solution_Package.zip', format: 'ZIP', size: '24.8 MB', date: new Date('2026-07-09T10:15:00'), status: 'completed' },
  { id: 'DH2', name: 'Solution_Architecture_v3.png', format: 'PNG', size: '2.1 MB', date: new Date('2026-07-09T09:00:00'), status: 'completed' },
  { id: 'DH3', name: 'EPWMS_Requirements_Full.pdf', format: 'PDF', size: '4.5 MB', date: new Date('2026-07-08T16:30:00'), status: 'completed' },
  { id: 'DH5', name: 'Business_Flow_Diagram.svg', format: 'SVG', size: '890 KB', date: new Date('2026-07-08T14:30:00'), status: 'completed' },
]

