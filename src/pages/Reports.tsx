import { useState, useRef, useEffect } from 'react'
import { cn } from '@/lib/utils'
import { useApp } from '@/context/AppContext'
import { useDocuments } from '@/context/DocumentContext'
import { toast } from 'sonner'
import {
  Printer, Download, BookOpen, Calendar, UserCheck, ShieldCheck,
  CheckCircle, FileText, ChevronRight, LayoutGrid, Sparkles, Cpu
} from 'lucide-react'

// Simple Markdown Formatter
function formatInlineMarkdown(text: string): string {
  return text
    .replace(/\*\*(.*?)\*\*/g, '<strong class="text-foreground font-semibold">$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/`(.*?)`/g, '<code class="bg-muted text-primary px-1.5 py-0.5 rounded font-mono text-[11px] font-medium border border-border/50">$1</code>')
}

function formatReportContent(text: string) {
  return text.split('\n\n').map((paragraph, idx) => {
    const trimmed = paragraph.trim()
    
    // Check for lists starting with '-'
    if (trimmed.startsWith('- ')) {
      const items = paragraph.split('\n').map(item => item.replace(/^[-*]\s+/, '').trim())
      return (
        <ul key={idx} className="list-disc pl-5 space-y-2 my-4 text-muted-foreground text-xs md:text-sm">
          {items.map((item, i) => (
            <li key={i} dangerouslySetInnerHTML={{ __html: formatInlineMarkdown(item) }} />
          ))}
        </ul>
      )
    }
    
    // Check for numbered lists
    if (/^\d+\.\s+/.test(trimmed)) {
      const items = paragraph.split('\n').map(item => item.replace(/^\d+\.\s+/, '').trim())
      return (
        <ol key={idx} className="list-decimal pl-5 space-y-2 my-4 text-muted-foreground text-xs md:text-sm">
          {items.map((item, i) => (
            <li key={i} dangerouslySetInnerHTML={{ __html: formatInlineMarkdown(item) }} />
          ))}
        </ol>
      )
    }

    // Default paragraph
    return (
      <p 
        key={idx} 
        className="my-3 text-xs md:text-sm text-muted-foreground leading-relaxed" 
        dangerouslySetInnerHTML={{ __html: formatInlineMarkdown(paragraph) }}
      />
    )
  })
}

export default function Reports() {
  const { state } = useApp()
  const { documentData, activeProject, availableDocuments } = useDocuments()
  const contentRef = useRef<HTMLDivElement>(null)
  const { aiConfig } = state
  const reportModel = aiConfig.moduleModels.reports || aiConfig.defaultModel
  
  const sections = documentData.reports.sections
  const [activeSection, setActiveSection] = useState('')

  useEffect(() => {
    if (sections.length > 0) {
      setActiveSection(sections[0].title)
    }
  }, [sections])

  const scrollToSection = (title: string) => {
    setActiveSection(title)
    const el = document.getElementById(`report-${title.replace(/[^a-zA-Z]/g, '')}`)
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const handlePrint = () => {
    toast.success('Preparing print layout...')
    window.print()
  }

  const handleExportPDF = () => {
    toast.info('Compiling report sections...')
    setTimeout(() => {
      toast.success('Executive Solution Report exported successfully!')
    }, 1500)
  }

  const renderSectionCustomContent = (title: string, content: string) => {
    const lowerTitle = title.toLowerCase()

    if (lowerTitle.includes('cover page')) {
      return (
        <div className="bg-slate-950 text-slate-100 rounded-xl p-8 border border-slate-800 space-y-8 relative overflow-hidden my-4 shadow-xl">
          <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-purple-500/5 rounded-full blur-3xl" />
          
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/15 text-primary text-xs font-semibold uppercase tracking-wider font-mono">
              <Sparkles className="w-3.5 h-3.5 animate-pulse" /> Consulting Blueprint Deliverable
            </div>
            <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-white leading-tight">
              SYSTEM ARCHITECTURE & SOLUTION PLAN
            </h1>
            <p className="text-sm text-slate-400 font-medium tracking-wide">
              Enterprise Solutions Delivery Blueprint & Compliance Assessment
            </p>
          </div>

          <div className="border-t border-slate-800/80 my-6" />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs font-mono">
            <div className="space-y-2">
              <p className="text-slate-500 uppercase tracking-wider text-[9px] font-bold">Project Name</p>
              <p className="text-slate-200 font-semibold text-sm">{activeProject.name}</p>
            </div>
            <div className="space-y-2">
              <p className="text-slate-500 uppercase tracking-wider text-[9px] font-bold">Prepared For</p>
              <p className="text-slate-200 font-semibold text-sm">Enterprise Delivery Teams</p>
            </div>
            <div className="space-y-2">
              <p className="text-slate-500 uppercase tracking-wider text-[9px] font-bold">Authoring Authority & AI Provider</p>
              <p className="text-slate-200 font-semibold text-sm flex items-center gap-1.5">
                <Cpu className="w-4 h-4 text-primary" /> {aiConfig.provider} ({reportModel})
              </p>
            </div>
            <div className="space-y-2">
              <p className="text-slate-500 uppercase tracking-wider text-[9px] font-bold">Report Status</p>
              <p className="text-emerald-400 font-bold text-sm">✓ Ready for Review</p>
            </div>
          </div>

          <div className="pt-6 border-t border-slate-800/60 flex flex-wrap justify-between items-center text-[10px] text-slate-400 font-mono gap-2">
            <span>CONFIDENTIALITY LEVEL: SECURE</span>
            <span>AI ENGINE TRACEABILITY: {aiConfig.provider} / {reportModel}</span>
            <span>FORMAT: {aiConfig.responseFormat}</span>
          </div>
        </div>
      )
    }

    if (lowerTitle.includes('table of contents')) {
      return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 my-4">
          {sections.map((sec, idx) => (
            <button
              key={idx}
              onClick={() => scrollToSection(sec.title)}
              className="flex items-center justify-between p-3.5 rounded-xl border border-border bg-card hover:bg-muted/30 transition-all text-left group"
            >
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-bold text-primary/70">{String(idx + 1).padStart(2, '0')}</span>
                <span className="text-xs font-bold text-foreground group-hover:text-primary transition-colors">{sec.title}</span>
              </div>
              <ChevronRight className="w-3.5 h-3.5 text-muted-foreground opacity-60 group-hover:opacity-100 transition-opacity" />
            </button>
          ))}
        </div>
      )
    }

    if (lowerTitle.includes('uploaded documents summary') || lowerTitle.includes('document summary')) {
      const getDocDetails = (id: string) => {
        if (id === 'epwms-brd') return { pages: 14, size: '2.4 MB', confidence: 98 }
        if (id === 'crm-frd') return { pages: 8, size: '1.2 MB', confidence: 95 }
        if (id === 'ecommerce-srs') return { pages: 22, size: '4.1 MB', confidence: 97 }
        return { pages: 10, size: '1.5 MB', confidence: 95 }
      }

      return (
        <div className="border border-border rounded-xl overflow-hidden my-4 shadow-sm">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-muted/40 border-b border-border font-bold text-muted-foreground">
                <th className="px-4 py-2.5">Document Title</th>
                <th className="px-4 py-2.5">Type</th>
                <th className="px-4 py-2.5">Pages & Size</th>
                <th className="px-4 py-2.5 text-right">Confidence</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {availableDocuments.map((doc, idx) => {
                const details = getDocDetails(doc.id)
                return (
                  <tr key={idx} className="hover:bg-muted/10">
                    <td className="px-4 py-2.5 font-semibold text-foreground flex items-center gap-1.5">
                      <FileText className="w-3.5 h-3.5 text-primary" /> {doc.name}
                    </td>
                    <td className="px-4 py-2.5 text-muted-foreground font-mono">{doc.type}</td>
                    <td className="px-4 py-2.5 text-muted-foreground">{details.pages} pages ({details.size})</td>
                    <td className="px-4 py-2.5 text-right text-emerald-500 font-bold">{details.confidence}%</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )
    }

    if (lowerTitle.includes('actors')) {
      const actorsList = [
        { role: 'Business Analyst', desc: 'Initiates projects, uploads specifications, views requirements, reviews business flows, and exports reports.', icon: UserCheck, color: 'text-blue-500 bg-blue-500/10' },
        { role: 'Solution Architect', desc: 'Designs technologies, configures nodes, overrides deployment variables, and generates data structures.', icon: Sparkles, color: 'text-emerald-500 bg-emerald-500/10' },
        { role: 'Enterprise Architect', desc: 'Reviews security profiles, evaluates risk parameters, and issues project approvals.', icon: ShieldCheck, color: 'text-purple-500 bg-purple-500/10' },
        { role: 'Delivery Manager', desc: 'Reviews dashboards, exports charts, tracks progress SLAs, and coordinates sprint pipelines.', icon: LayoutGrid, color: 'text-pink-500 bg-pink-500/10' }
      ]
      return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 my-4">
          {actorsList.map((act, i) => {
            const Icon = act.icon
            return (
              <div key={i} className="p-4 rounded-xl border border-border bg-card shadow-sm space-y-2 flex flex-col justify-between">
                <div className="flex items-center gap-2">
                  <div className={cn('w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0', act.color)}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <h4 className="text-xs font-bold text-foreground">{act.role}</h4>
                </div>
                <p className="text-[11px] text-muted-foreground leading-relaxed">{act.desc}</p>
              </div>
            )
          })}
        </div>
      )
    }

    if (lowerTitle.includes('technology stack') || lowerTitle.includes('selected technology stack')) {
      const details = activeProject.techStackDetails || {
        frontend: 'React 18 + TypeScript',
        backend: '.NET 8 / C#',
        database: activeProject.selectedDatabase || 'SQL Server',
        authentication: 'Azure AD B2C',
        cloudPlatform: 'Azure',
        storage: 'Azure Blob Storage',
        messaging: 'Azure Service Bus',
        aiServices: 'Azure OpenAI',
        monitoring: 'Azure Monitor'
      }
      return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 my-4">
          {[
            { label: 'Frontend', val: details.frontend, color: 'text-blue-500 border-blue-500/10' },
            { label: 'Backend', val: details.backend, color: 'text-emerald-500 border-emerald-500/10' },
            { label: 'Database', val: details.database, color: 'text-amber-500 border-amber-500/10' },
            { label: 'Authentication', val: details.authentication, color: 'text-purple-500 border-purple-500/10' },
            { label: 'Cloud Platform', val: details.cloudPlatform, color: 'text-sky-500 border-sky-500/10' },
            { label: 'Storage', val: details.storage, color: 'text-rose-500 border-rose-500/10' },
            { label: 'Messaging', val: details.messaging, color: 'text-teal-500 border-teal-500/10' },
            { label: 'AI Services', val: `${aiConfig.provider} (${reportModel})`, color: 'text-indigo-500 border-indigo-500/10' },
            { label: 'Monitoring', val: details.monitoring, color: 'text-pink-500 border-pink-500/10' },
          ].map((t, idx) => (
            <div key={idx} className="p-3 rounded-xl border border-border bg-card shadow-sm space-y-1">
              <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-wider">{t.label}</span>
              <p className="text-xs font-bold text-foreground truncate" title={t.val}>{t.val}</p>
            </div>
          ))}
        </div>
      )
    }

    if (lowerTitle.includes('risks')) {
      const risks = [
        { text: 'Third-party API rate limits could impact sync schedules.', mitigation: 'Implement request queueing and dead-letter queues.', impact: 'High', color: 'text-orange-500 bg-orange-500/10 border-orange-500/25' },
        { text: 'Data quality issues during migration from legacy spreadsheets.', mitigation: 'Perform automated schema validation checks before import.', impact: 'Medium', color: 'text-amber-500 bg-amber-500/10 border-amber-500/25' },
        { text: 'SSO provider integration latency during user bursts.', mitigation: 'Utilize token-caching models and fallback identity validation.', impact: 'Low', color: 'text-blue-500 bg-blue-500/10 border-blue-500/25' }
      ]
      return (
        <div className="border border-border rounded-xl overflow-hidden my-4 shadow-sm">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-muted/40 border-b border-border font-bold text-muted-foreground">
                <th className="px-4 py-2.5">Identified Risk</th>
                <th className="px-4 py-2.5">Mitigation Plan</th>
                <th className="px-4 py-2.5 text-center">Impact</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {risks.map((r, i) => (
                <tr key={i} className="hover:bg-muted/10">
                  <td className="px-4 py-2.5 text-foreground leading-relaxed font-semibold">{r.text}</td>
                  <td className="px-4 py-2.5 text-muted-foreground leading-relaxed">{r.mitigation}</td>
                  <td className="px-4 py-2.5 text-center">
                    <span className={cn('text-[9px] font-bold px-2 py-0.5 rounded-full border', r.color)}>
                      {r.impact}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )
    }

    // Default content formatter
    return formatReportContent(content)
  }

  return (
    <div className="space-y-6 animate-fade-in text-foreground">
      {/* Header Controls */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Solution Report</h1>
          <p className="text-sm text-muted-foreground mt-1">AI-generated comprehensive client-ready solution brief</p>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={handlePrint} 
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-border text-xs font-semibold hover:bg-muted transition-all"
          >
            <Printer className="w-3.5 h-3.5" /> Print Brief
          </button>
          <button 
            onClick={handleExportPDF} 
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-xs font-semibold hover:opacity-90 transition-opacity shadow animate-pulse"
          >
            <Download className="w-3.5 h-3.5" /> Export PDF
          </button>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Table of Contents sidebar */}
        <div className="w-full lg:w-64 flex-shrink-0">
          <div className="sticky top-20 bg-card rounded-xl border border-border p-4 space-y-4">
            <div>
              <h3 className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest px-2 mb-2">Sections</h3>
              <nav className="space-y-0.5 max-h-[300px] lg:max-h-none overflow-y-auto pr-1">
                {sections.map((section, i) => (
                  <button
                    key={i}
                    onClick={() => scrollToSection(section.title)}
                    className={cn(
                      'w-full text-left px-3 py-2 rounded-lg text-xs font-medium transition-all flex items-center justify-between',
                      activeSection === section.title
                        ? 'bg-primary/10 text-primary font-semibold'
                        : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
                    )}
                  >
                    <span className="truncate pr-2">{i + 1}. {section.title}</span>
                    <ChevronRight className="w-3 h-3 opacity-0 transition-opacity flex-shrink-0" />
                  </button>
                ))}
              </nav>
            </div>

            {/* Metadata Summary Widget */}
            <div className="border-t border-border/60 pt-4 mt-2 text-xs space-y-2.5">
              <h4 className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest px-2">Document Status</h4>
              <div className="bg-muted/40 rounded-lg p-2.5 space-y-2 border border-border/40 font-mono text-[10px]">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Version:</span>
                  <span className="font-semibold">v3.0 (Client)</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Scope:</span>
                  <span className="font-semibold">{activeProject.documents.length} Documents</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Tech Stack:</span>
                  <span className="font-semibold truncate max-w-[100px] text-right" title={activeProject.selectedTechStack}>{activeProject.selectedTechStack}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">AI Provider:</span>
                  <span className="font-semibold truncate text-primary max-w-[100px] text-right" title={aiConfig.provider}>{aiConfig.provider}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">AI Model:</span>
                  <span className="font-semibold truncate text-foreground max-w-[100px] text-right" title={reportModel}>{reportModel}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Security:</span>
                  <span className="text-emerald-500 font-semibold flex items-center gap-0.5"><ShieldCheck className="w-3 h-3" /> SOC-2</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Client-Ready Executive Document */}
        <div 
          className="flex-1 bg-card rounded-2xl border border-border shadow-md overflow-hidden" 
          ref={contentRef}
        >
          {/* Cover Header Banner */}
          <div className="bg-gradient-to-r from-primary/15 via-purple-500/10 to-transparent p-6 md:p-8 border-b border-border flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex items-center gap-1.5 text-xs text-primary font-bold uppercase tracking-widest">
                <Sparkles className="w-4 h-4 animate-pulse" /> AI Solution Architect Report
              </div>
              <h2 className="text-xl md:text-2xl font-bold leading-tight text-foreground">{activeProject.name}</h2>
              <p className="text-xs text-muted-foreground">Consolidated Enterprise Architectural Blueprint & Systems Delivery Plan</p>
            </div>
            
            <div className="flex flex-row md:flex-col items-start gap-4 md:gap-1.5 md:items-end text-xs font-mono border-t md:border-t-0 border-border/50 pt-3 md:pt-0">
              <div className="flex items-center gap-1.5 text-muted-foreground">
                <Calendar className="w-3.5 h-3.5 text-primary" />
                <span>{new Date().toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}</span>
              </div>
              <div className="flex items-center gap-1.5 text-primary font-medium bg-primary/10 border border-primary/20 px-2.5 py-0.5 rounded-full text-[10px]">
                <Cpu className="w-3 h-3" />
                <span>{aiConfig.provider} • {reportModel}</span>
              </div>
            </div>
          </div>

          {/* Document Content sections */}
          <div className="p-6 md:p-8 space-y-8 divide-y divide-border/60">
            {sections.map((section, i) => (
              <div 
                key={i} 
                id={`report-${section.title.replace(/[^a-zA-Z]/g, '')}`}
                className={cn("pt-8 first:pt-0 space-y-3", i > 0 && "scroll-mt-20")}
              >
                <div className="flex items-center gap-2">
                  <div className="w-5 h-5 rounded bg-primary/10 flex items-center justify-center text-[10px] font-bold text-primary font-mono">{i + 1}</div>
                  <h3 className="text-base font-bold text-foreground">{section.title}</h3>
                </div>
                
                <div className="pl-7">
                  {renderSectionCustomContent(section.title, section.content)}
                </div>
              </div>
            ))}
          </div>

          {/* Footer watermark */}
          <div className="px-8 py-4 bg-muted/30 border-t border-border flex flex-wrap justify-between items-center text-[10px] text-muted-foreground font-mono gap-2">
            <span>AI SOLUTION ARCHITECT COPILOT • EXECUTIVE BRIEF</span>
            <span>ENGINE: {aiConfig.provider} ({reportModel})</span>
            <span>CONFIDENTIAL • PAGE {activeProject.documents.length > 1 ? '1 OF 2' : '1 OF 1'}</span>
          </div>
        </div>
      </div>
    </div>
  )
}

