import { useState, useRef, useEffect } from 'react'
import { cn } from '@/lib/utils'
import { mockChatSuggestions } from '@/data/mockData'
import {
  Send, Sparkles, FileText, Bot, User, Layers, BarChart3,
} from 'lucide-react'

interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
}

const mockResponses: Record<string, string> = {
  'Summarize the BRD': `## BRD Summary: Enterprise Employee Performance & Workforce Management System (EPWMS)

The EPWMS is a comprehensive enterprise platform designed to modernize workforce management across the organization. The system encompasses **10 major business modules** serving 4 primary actor types (Employees, Managers, HR Administrators, and Executives).

**Key Objectives:**
- Centralize employee self-service operations including profile management, leave requests, and goal tracking
- Implement a 360° performance review lifecycle with OKR alignment and calibration workflows
- Deliver real-time workforce analytics with predictive attrition modeling and engagement scoring
- Ensure regulatory compliance with GDPR, CCPA, and SOX through comprehensive audit trails

**Scope & Scale:**
The system is designed for up to 50,000 employees with 10,000 concurrent users. It integrates with 8 external systems including ADP Payroll, Azure AD, SAP SuccessFactors, and DocuSign. The Phase 1 delivery is targeted for Q1 2027 with a $2.5M budget.

**Critical Requirements:** 23 functional and 8 non-functional requirements have been identified, with performance SLAs of 200ms for reads and 500ms for writes, 99.95% uptime, and AES-256 encryption standards.`,

  'List all actors and their roles': `## Actors Identified (10 Total)

### Primary Actors
1. **Employee** — Regular employee accessing self-service portal for performance tracking, leave management, and personal development
2. **Manager** — Team lead or department manager responsible for approvals, reviews, and team oversight
3. **HR Administrator** — HR personnel managing employee records, policies, compliance, and workforce analytics
4. **Executive / C-Suite** — Senior leadership requiring dashboards, KPIs, workforce analytics, and strategic reports

### Secondary Actors
5. **IT Administrator** — System administrator managing platform configuration, integrations, and security

### External Systems
6. **ADP Payroll** — External payroll processing for salary and compensation sync
7. **Azure Active Directory** — Corporate identity provider for SSO authentication
8. **Notification Gateway** — Email (SendGrid), SMS (Twilio), and push notification services
9. **Analytics Engine** — Business intelligence platform for workforce analytics
10. **Recruitment Portal** — External ATS system for candidate pipeline integration`,

  'Which integrations are required?': `## Required Integrations (8 Systems)

| System | Type | Protocol | Direction |
|--------|------|----------|-----------|
| **ADP Payroll** | Payroll Processing | REST API | Bidirectional |
| **Azure Active Directory** | Identity Provider | SAML 2.0 / OIDC | Inbound |
| **SAP SuccessFactors** | Legacy HRMS | OData API | Inbound |
| **SendGrid** | Email Service | REST API | Outbound |
| **Twilio** | SMS Gateway | REST API | Outbound |
| **Power BI** | Business Intelligence | Embedded SDK | Outbound |
| **DocuSign** | Electronic Signatures | REST API | Bidirectional |
| **Greenhouse** | Applicant Tracking | Webhook + REST | Bidirectional |

**Key Integration Risks:**
- Data migration from SAP SuccessFactors may have data quality issues
- Third-party API rate limiting (ADP, SendGrid) requires circuit breaker pattern`,

  'Generate user stories for Leave Management': `## User Stories — Leave Management Module

**US-001** As an **Employee**, I want to submit a leave request with type, dates, and reason so that I can request time off through a self-service portal.

**US-002** As an **Employee**, I want to view my leave balance by category (annual, sick, personal) so that I can plan my time off accordingly.

**US-003** As a **Manager**, I want to approve or reject leave requests with comments so that I can manage my team's availability.

**US-004** As a **Manager**, I want to delegate leave approvals to another manager when I'm unavailable so that requests aren't blocked.

**US-005** As an **HR Administrator**, I want to configure multi-level approval workflows so that leave policies comply with organizational hierarchy.

**US-006** As a **System**, I want to automatically escalate pending leave requests after SLA breach so that employees aren't kept waiting.

**US-007** As an **Employee**, I want to receive notifications when my leave is approved/rejected so that I can plan accordingly.

**US-008** As an **HR Administrator**, I want to generate leave utilization reports by department so that I can identify trends and policy gaps.`,

  'What APIs are needed for the Employee Portal?': `## APIs for Employee Portal

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | \`/api/v1/auth/login\` | SSO token exchange and JWT session |
| GET | \`/api/v1/employees/{id}/profile\` | Retrieve employee profile |
| PUT | \`/api/v1/employees/{id}/profile\` | Update employee profile |
| GET | \`/api/v1/employees/{id}/leave-balance\` | Get leave balance by type |
| POST | \`/api/v1/leave/requests\` | Submit new leave request |
| GET | \`/api/v1/goals\` | List employee goals/OKRs |
| PATCH | \`/api/v1/goals/{id}\` | Update goal progress |
| GET | \`/api/v1/notifications\` | Get employee notifications |
| GET | \`/api/v1/payslips\` | View payslip history |
| GET | \`/api/v1/learning/paths\` | Get recommended learning paths |

Total: **10 endpoints** supporting the Employee Self-Service Portal module.`,

  'Explain the business flow for Performance Reviews': `## Performance Review Business Flow

The performance review process follows a structured multi-stage lifecycle:

**1. Initiation** → Manager or HR initiates a review cycle (quarterly/annual/360°) specifying the review period, type, and participants.

**2. Goal Assessment** → System pulls the employee's goals/OKRs for the review period and calculates progress metrics.

**3. Feedback Collection** → For 360° reviews, requests are sent to:
   - Self-assessment by the employee
   - Peer reviews (2-3 peers selected)
   - Direct report feedback (for managers)
   - Manager evaluation

**4. Review Submission** → All feedback is compiled. Manager writes the final evaluation with an overall rating (1.0-5.0).

**5. Calibration** → HR facilitates calibration meetings where managers discuss and adjust ratings for consistency across teams.

**6. Final Approval** → Calibrated ratings are finalized and approved by HR Director.

**7. Communication** → Results are shared with employees along with development recommendations.

**8. Compensation Link** → Final ratings feed into the compensation review cycle for merit increases and bonuses.`,
}

const defaultResponse = `Thank you for your question! Based on my analysis of the EPWMS Business Requirements Document, I can provide insights on this topic.

The document covers a comprehensive workforce management system with 10 business modules, 23 functional requirements, and 8 non-functional requirements. The system architecture includes 18 components spanning presentation, middleware, backend, data, and infrastructure layers.

Would you like me to elaborate on any specific aspect of the document? I can dive deeper into requirements, architecture, integrations, or any other area.`

export default function AiChat() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1', role: 'user', content: 'Summarize the BRD',
      timestamp: new Date(Date.now() - 600000),
    },
    {
      id: '2', role: 'assistant', content: mockResponses['Summarize the BRD'],
      timestamp: new Date(Date.now() - 590000),
    },
  ])
  const [input, setInput] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => { scrollToBottom() }, [messages, isTyping])

  const sendMessage = (content: string) => {
    if (!content.trim()) return
    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: content.trim(),
      timestamp: new Date(),
    }
    setMessages(prev => [...prev, userMsg])
    setInput('')
    setIsTyping(true)

    setTimeout(() => {
      const response = mockResponses[content.trim()] || defaultResponse
      const assistantMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: response,
        timestamp: new Date(),
      }
      setMessages(prev => [...prev, assistantMsg])
      setIsTyping(false)
    }, 1500)
  }

  return (
    <div className="animate-fade-in flex flex-col lg:flex-row gap-4 h-[calc(100vh-185px)] lg:h-[calc(100vh-150px)] min-h-[480px] overflow-hidden">
      {/* Chat Area */}
      <div className="flex-1 flex flex-col bg-card rounded-xl border border-border overflow-hidden h-[450px] lg:h-full">
        {/* Chat Header */}
        <div className="px-5 py-3.5 border-b border-border flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center">
            <Bot className="w-4 h-4 text-white" />
          </div>
          <div>
            <h3 className="text-sm font-semibold">AI Architecture Assistant</h3>
            <p className="text-[10px] text-emerald-500 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              Document-aware • EPWMS BRD v2.1
            </p>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {messages.map(msg => (
            <div key={msg.id} className={cn('flex gap-3', msg.role === 'user' && 'flex-row-reverse')}>
              <div className={cn('w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0',
                msg.role === 'user' ? 'bg-primary' : 'bg-gradient-to-br from-primary to-purple-600'
              )}>
                {msg.role === 'user' ? <User className="w-3.5 h-3.5 text-white" /> : <Bot className="w-3.5 h-3.5 text-white" />}
              </div>
              <div className={cn(
                'max-w-[75%] rounded-xl px-4 py-3 text-sm',
                msg.role === 'user'
                  ? 'bg-primary text-primary-foreground rounded-tr-sm'
                  : 'bg-muted/50 rounded-tl-sm'
              )}>
                <div className="whitespace-pre-wrap leading-relaxed text-[13px]">{msg.content}</div>
                <p className={cn('text-[9px] mt-2', msg.role === 'user' ? 'text-primary-foreground/60' : 'text-muted-foreground/60')}>
                  {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
            </div>
          ))}
          {isTyping && (
            <div className="flex gap-3">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center">
                <Bot className="w-3.5 h-3.5 text-white" />
              </div>
              <div className="bg-muted/50 rounded-xl rounded-tl-sm px-4 py-3 flex items-center gap-1">
                <div className="w-2 h-2 rounded-full bg-muted-foreground/40 animate-bounce" style={{ animationDelay: '0ms' }} />
                <div className="w-2 h-2 rounded-full bg-muted-foreground/40 animate-bounce" style={{ animationDelay: '150ms' }} />
                <div className="w-2 h-2 rounded-full bg-muted-foreground/40 animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Suggestions */}
        <div className="px-4 py-2 border-t border-border flex gap-2 overflow-x-auto">
          {mockChatSuggestions.filter(s => !messages.some(m => m.content === s)).slice(0, 4).map((suggestion, i) => (
            <button
              key={i}
              onClick={() => sendMessage(suggestion)}
              className="flex-shrink-0 text-[11px] px-3 py-1.5 rounded-full border border-border text-muted-foreground hover:border-primary hover:text-primary transition-colors"
            >
              {suggestion}
            </button>
          ))}
        </div>

        {/* Input */}
        <div className="px-4 py-3 border-t border-border">
          <div className="flex items-center gap-2">
            <input
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && sendMessage(input)}
              placeholder="Ask about the document..."
              className="flex-1 px-4 py-2.5 rounded-lg border border-border bg-background text-sm outline-none focus:border-primary transition-colors"
              disabled={isTyping}
            />
            <button
              onClick={() => sendMessage(input)}
              disabled={!input.trim() || isTyping}
              className="p-2.5 rounded-lg bg-primary text-primary-foreground hover:opacity-90 transition-opacity disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Context Panel */}
      <div className="w-full lg:w-72 bg-card rounded-xl border border-border p-4 h-fit lg:h-full lg:overflow-y-auto">
        <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
          <FileText className="w-4 h-4 text-primary" />
          Document Context
        </h3>
        <div className="space-y-3">
          <div className="bg-muted/50 rounded-lg p-3">
            <p className="text-[11px] font-medium">Active Document</p>
            <p className="text-xs text-muted-foreground mt-0.5">EPWMS_Business_Requirements_v2.1.pdf</p>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {[
              { label: 'Pages', value: '87' },
              { label: 'Requirements', value: '23' },
              { label: 'Modules', value: '10' },
              { label: 'Confidence', value: '94%' },
            ].map((stat, i) => (
              <div key={i} className="bg-muted/30 rounded-lg p-2 text-center">
                <p className="text-sm font-bold">{stat.value}</p>
                <p className="text-[10px] text-muted-foreground">{stat.label}</p>
              </div>
            ))}
          </div>
          <div>
            <p className="text-[11px] font-medium mb-2">Related Sections</p>
            <div className="space-y-1">
              {['Executive Summary', 'Actors & Stakeholders', 'Business Modules', 'System Integrations', 'Non-Functional Requirements'].map((section, i) => (
                <div key={i} className="flex items-center gap-2 text-xs text-muted-foreground hover:text-foreground cursor-pointer transition-colors py-1">
                  <Layers className="w-3 h-3" />
                  {section}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
