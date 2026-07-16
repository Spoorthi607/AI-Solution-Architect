import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { cn } from '@/lib/utils'
import { useApp } from '@/context/AppContext'
import { useDocuments } from '@/context/DocumentContext'
import {
  mockRecentActivity,
} from '@/data/mockData'
import {
  FileText, ListChecks, Boxes, Brain,
  Upload, Cpu, ShieldCheck, Download, MessageSquare, BarChart3,
  TrendingUp, Clock, FileCheck, GitBranch, Code, Files,
  Database, Sparkles, AlertTriangle, Activity, Calendar, LayoutGrid, HeartPulse, Plus, Settings, Sliders
} from 'lucide-react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer,
} from 'recharts'
import { toast } from 'sonner'

const iconMap: Record<string, React.ElementType> = {
  Cpu, FileSearch: FileCheck, GitBranch, Code, Database, FileCheck, Sparkles, AlertTriangle,
}

const quickActions = [
  { label: 'Upload Document', icon: Upload, path: '/upload', color: 'from-blue-500 to-blue-600' },
  { label: 'Generate Architecture', icon: Cpu, path: '/architecture', color: 'from-purple-500 to-purple-600' },
  { label: 'Run Validation', icon: ShieldCheck, path: '/architecture', color: 'from-emerald-500 to-emerald-600' },
  { label: 'Export Package', icon: Download, path: '/export', color: 'from-orange-500 to-orange-600' },
  { label: 'AI Chat', icon: MessageSquare, path: '/ai-chat', color: 'from-pink-500 to-pink-600' },
  { label: 'View Reports', icon: BarChart3, path: '/reports', color: 'from-cyan-500 to-cyan-600' },
]

function CircularProgress({ value, size = 44, stroke = 4 }: { value: number; size?: number; stroke?: number }) {
  const r = (size - stroke) / 2
  const circ = 2 * Math.PI * r
  const offset = circ - (value / 100) * circ
  return (
    <svg width={size} height={size} className="-rotate-90">
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="currentColor" strokeWidth={stroke} className="text-muted/50" />
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="currentColor" strokeWidth={stroke}
        strokeDasharray={circ} strokeDashoffset={offset} strokeLinecap="round"
        className="text-primary transition-all duration-1000" />
    </svg>
  )
}

export default function Dashboard() {
  const navigate = useNavigate()
  const { state } = useApp()
  const { documentData, activeProject, availableDocuments } = useDocuments()
  const [hoveredKpi, setHoveredKpi] = useState<number | null>(null)

  const { documentInfo, requirements, businessFlow, architecture, database } = documentData
  const { aiConfig } = state

  // Compile KPI Cards
  const kpiCards = useMemo(() => {
    const totalDocs = activeProject.documents.length
    
    // Find unique doc types (e.g. BRD, FRD)
    const docTypes = Array.from(new Set(availableDocuments.map(d => d.type)))
    const docTypesStr = docTypes.length > 0 ? docTypes.join(', ') : 'None'

    const totalReqs = requirements.functional.length + requirements.nonFunctional.length
    const modulesCount = requirements.modules.length
    const flowStepsCount = businessFlow.nodes.length
    const archServicesCount = architecture.nodes.length
    const dbEntitiesCount = database.entities.length
    const avgConfidence = documentInfo.confidence // Derived in context

    return [
      { label: 'Total Documents', value: totalDocs, icon: Files, trend: `${documentInfo.pages} total pages`, color: 'text-blue-500', bg: 'bg-blue-500/10' },
      { label: 'Document Types', value: docTypes.length, icon: FileText, trend: docTypesStr, color: 'text-cyan-500', bg: 'bg-cyan-500/10' },
      { label: 'Total Requirements', value: totalReqs, icon: ListChecks, trend: '98% extraction score', color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
      { label: 'Business Modules', value: modulesCount, icon: Boxes, trend: 'All segments analyzed', color: 'text-purple-500', bg: 'bg-purple-500/10' },
      { label: 'Generated Flows', value: flowStepsCount, icon: GitBranch, trend: 'Steps & connections', color: 'text-amber-500', bg: 'bg-amber-500/10' },
      { label: 'Architecture Services', value: archServicesCount, icon: Cpu, trend: 'Microservices mapped', color: 'text-pink-500', bg: 'bg-pink-500/10' },
      { label: 'Database Designs', value: dbEntitiesCount, icon: Database, trend: 'Tables/Collections', color: 'text-orange-500', bg: 'bg-orange-500/10' },
      { label: 'Overall AI Confidence', value: avgConfidence, icon: Brain, trend: 'Based on cross-checks', color: 'text-indigo-500', bg: 'bg-indigo-500/10', isPercent: true },
    ]
  }, [activeProject, availableDocuments, requirements, businessFlow, architecture, database, documentInfo])

  const chartData = useMemo(() => {
    return requirements.modules.map(m => ({
      name: m.name.split(' ').slice(0, 2).join(' '),
      requirements: m.requirements || 5,
    }))
  }, [requirements])

  return (
    <div className="space-y-6 animate-fade-in text-foreground">
      {/* Page header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Project Dashboard</h1>
          <p className="text-sm text-muted-foreground mt-1">Enterprise AI Solution Design Overview</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {/* Active AI Config Badge */}
          <button
            onClick={() => navigate('/settings')}
            className="flex items-center gap-2 text-xs bg-primary/10 border border-primary/20 hover:border-primary/50 text-primary px-3 py-1.5 rounded-full cursor-pointer transition-all shadow-sm group"
            title="Click to view & configure AI models"
          >
            <Cpu className="w-3.5 h-3.5 animate-pulse text-primary" />
            <div className="flex items-center gap-1 font-mono">
              <span className="text-[10px] text-muted-foreground font-semibold uppercase">Engine:</span>
              <span className="font-bold text-foreground group-hover:text-primary transition-colors">{aiConfig.provider}</span>
              <span className="text-muted-foreground/60">•</span>
              <span className="text-primary font-medium">{aiConfig.defaultModel}</span>
            </div>
            <Settings className="w-3 h-3 text-muted-foreground group-hover:rotate-45 transition-transform ml-0.5" />
          </button>

          <div className="flex items-center gap-2 text-xs text-muted-foreground bg-muted/50 px-3 py-1.5 rounded-full border border-border">
            <Activity className="w-3.5 h-3.5 text-emerald-500" />
            Selected Project: <span className="font-semibold text-foreground">{activeProject.name}</span>
          </div>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-3">
        {kpiCards.map((kpi, i) => {
          const Icon = kpi.icon
          return (
            <div
              key={i}
              onMouseEnter={() => setHoveredKpi(i)}
              onMouseLeave={() => setHoveredKpi(null)}
              className={cn(
                'bg-card rounded-xl border border-border p-3.5 transition-all duration-300 cursor-default flex flex-col justify-between',
                hoveredKpi === i && 'shadow-lg border-primary/30 -translate-y-0.5'
              )}
            >
              <div className="flex items-center justify-between mb-2">
                <div className={cn('w-8 h-8 rounded-lg flex items-center justify-center', kpi.bg)}>
                  <Icon className={cn('w-4 h-4', kpi.color)} />
                </div>
                {kpi.isPercent && <CircularProgress value={typeof kpi.value === 'number' ? kpi.value : 0} size={28} stroke={2.5} />}
              </div>
              <div>
                <p className="text-xl font-bold leading-tight">{kpi.value}{kpi.isPercent ? '%' : ''}</p>
                <p className="text-[10px] text-muted-foreground mt-0.5 font-medium truncate">{kpi.label}</p>
              </div>
              <p className="text-[9px] text-muted-foreground mt-2 border-t border-border/40 pt-1.5 truncate" title={kpi.trend}>
                {kpi.trend}
              </p>
            </div>
          )
        })}
      </div>

      {/* Middle row: Chart + Project Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Requirements Chart */}
        <div className="lg:col-span-2 bg-card rounded-xl border border-border p-5">
          <h3 className="text-sm font-semibold mb-4">Requirements by Module</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={chartData} margin={{ top: 0, right: 0, bottom: 0, left: -20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 10, fill: 'var(--color-muted-foreground)' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: 'var(--color-muted-foreground)' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: 'var(--color-card)', border: '1px solid var(--color-border)', borderRadius: 8, fontSize: 12 }} />
              <Bar dataKey="requirements" fill="var(--color-primary)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Project Summary Widget */}
        <div className="bg-card rounded-xl border border-border p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-7 h-7 rounded bg-primary/10 flex items-center justify-center text-primary">
                <LayoutGrid className="w-4 h-4" />
              </div>
              <h3 className="text-sm font-semibold">Project Summary</h3>
            </div>
            
            <div className="space-y-2 text-xs">
              <div>
                <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Project Name</p>
                <p className="font-semibold text-foreground mt-0.5 truncate">{activeProject.name}</p>
              </div>
              <div>
                <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Description</p>
                <p className="text-muted-foreground mt-0.5 line-clamp-2">{activeProject.description || 'No description provided.'}</p>
              </div>
              <div className="grid grid-cols-2 gap-2 border-t border-border/50 pt-2 mt-2">
                <div>
                  <p className="text-[10px] text-muted-foreground uppercase">Tech Stack</p>
                  <p className="font-medium text-foreground mt-0.5 truncate" title={activeProject.selectedTechStack}>{activeProject.selectedTechStack}</p>
                </div>
                <div>
                  <p className="text-[10px] text-muted-foreground uppercase">Database</p>
                  <p className="font-medium text-foreground mt-0.5 truncate">{activeProject.selectedDatabase}</p>
                </div>
              </div>
              <div className="flex justify-between items-center border-t border-border/50 pt-2 mt-2">
                <span className="text-[10px] text-muted-foreground uppercase">Created At</span>
                <span className="font-medium text-muted-foreground">{new Date(activeProject.createdAt).toLocaleDateString()}</span>
              </div>
            </div>
          </div>
          
          <button 
            onClick={() => navigate('/reports')}
            className="w-full mt-4 py-2 text-xs font-semibold rounded-lg bg-primary/15 text-primary hover:bg-primary/25 transition-colors flex items-center justify-center gap-1.5"
          >
            <BarChart3 className="w-3.5 h-3.5" /> View Executive Report
          </button>
        </div>
      </div>

      {/* Active AI Engine Banner & Model Mapping Overview */}
      <div className="bg-card rounded-xl border border-border p-4 shadow-sm space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-border/50 pb-2.5">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
              <Cpu className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-xs font-bold text-foreground flex items-center gap-2">
                Active AI Engine Traceability
                <span className="text-[9px] font-semibold bg-primary/10 text-primary px-2 py-0.5 rounded-full font-mono">
                  {aiConfig.provider}
                </span>
              </h3>
              <p className="text-[10px] text-muted-foreground">
                Current active LLM provider and target model mapping across architecture services
              </p>
            </div>
          </div>
          <button
            onClick={() => navigate('/settings')}
            className="self-start sm:self-center text-xs font-medium text-primary hover:underline flex items-center gap-1 bg-primary/5 px-2.5 py-1 rounded-lg border border-primary/20"
          >
            <Settings className="w-3 h-3" /> Change AI Configuration
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2 pt-1">
          {[
            { label: 'Req. Extraction', model: aiConfig.moduleModels.requirementExtraction },
            { label: 'Business Flow', model: aiConfig.moduleModels.businessFlow },
            { label: 'Architecture', model: aiConfig.moduleModels.architecture },
            { label: 'Database Design', model: aiConfig.moduleModels.database },
            { label: 'Report Generation', model: aiConfig.moduleModels.reports },
            { label: 'AI Chat', model: aiConfig.moduleModels.aiChat },
          ].map((item, idx) => (
            <div key={idx} className="bg-muted/30 border border-border/60 rounded-lg p-2 flex flex-col justify-between">
              <span className="text-[9px] text-muted-foreground font-semibold uppercase tracking-wider truncate">{item.label}</span>
              <span className="text-xs font-mono font-bold text-primary truncate mt-0.5" title={item.model}>
                {item.model}
              </span>
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between text-[10px] text-muted-foreground pt-1 border-t border-border/40 font-mono">
          <span>Provider: <strong className="text-foreground">{aiConfig.provider}</strong></span>
          <span>Temp: <strong className="text-foreground">{aiConfig.temperature}</strong></span>
          <span>Max Tokens: <strong className="text-foreground">{aiConfig.maxTokens}</strong></span>
          <span>Format: <strong className="text-foreground">{aiConfig.responseFormat}</strong></span>
        </div>
      </div>

      {/* Bottom Row: Recent Documents + Recent Activity + Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Recent Documents Widget */}
        <div className="bg-card rounded-xl border border-border p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-primary" />
                <h3 className="text-sm font-semibold">Project Documents ({availableDocuments.length})</h3>
              </div>
              <button 
                onClick={() => navigate('/upload')}
                className="text-[10px] text-primary hover:underline font-semibold flex items-center gap-1"
              >
                <Plus className="w-3 h-3" /> Add Document
              </button>
            </div>
            
            <div className="space-y-3 max-h-[190px] overflow-y-auto pr-1">
              {availableDocuments.map((doc) => {
                const docDetails = documentInfo.id === activeProject.id && availableDocuments.length === 1 
                  ? documentInfo 
                  : { size: '3.5 MB', confidence: 92, pages: 64 } // Fallback mock metadata

                return (
                  <div key={doc.id} className="flex items-start justify-between p-2 rounded-lg bg-muted/30 border border-border/50 hover:border-primary/20 transition-all">
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold truncate text-foreground">{doc.name}</p>
                      <p className="text-[9px] text-muted-foreground mt-0.5 flex items-center gap-1.5">
                        <span>{doc.type}</span>
                        <span>•</span>
                        <span>{docDetails.pages} pages</span>
                        <span>•</span>
                        <span>{docDetails.size}</span>
                      </p>
                    </div>
                    <span className="text-[10px] bg-emerald-500/10 text-emerald-600 px-1.5 py-0.5 rounded font-medium ml-2">
                      {docDetails.confidence}%
                    </span>
                  </div>
                )
              })}
            </div>
          </div>
          
          <button 
            onClick={() => navigate('/upload')} 
            className="w-full mt-4 py-2 text-xs font-semibold rounded-lg bg-muted border border-border hover:bg-muted/80 transition-colors"
          >
            Upload & Analyze Document
          </button>
        </div>

        {/* Recent AI Activity */}
        <div className="bg-card rounded-xl border border-border overflow-hidden flex flex-col justify-between p-5">
          <div>
            <h3 className="text-sm font-semibold mb-3">Recent AI Activity</h3>
            <div className="space-y-3 max-h-[200px] overflow-y-auto pr-1">
              {mockRecentActivity.slice(0, 5).map((activity, i) => {
                const Icon = iconMap[activity.icon] || Activity
                return (
                  <div key={activity.id} className="flex gap-2.5 relative pb-1">
                    {i < 4 && <div className="absolute left-[11px] top-[26px] bottom-0 w-px bg-border" />}
                    <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 z-10">
                      <Icon className="w-3 h-3 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium">{activity.action}</p>
                      <p className="text-[9px] text-muted-foreground mt-0.5 truncate">{activity.detail}</p>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-card rounded-xl border border-border overflow-hidden p-5 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-semibold mb-3">Quick Actions</h3>
            <div className="grid grid-cols-2 gap-2.5">
              {quickActions.map((action, i) => {
                const Icon = action.icon
                return (
                  <button
                    key={i}
                    onClick={() => navigate(action.path)}
                    className="flex flex-col items-center gap-1.5 p-2 rounded-xl border border-border hover:border-primary/30 hover:shadow-md transition-all duration-200 group bg-muted/20"
                  >
                    <div className={cn('w-8 h-8 rounded-lg bg-gradient-to-br flex items-center justify-center text-white transition-transform group-hover:scale-105', action.color)}>
                      <Icon className="w-3.5 h-3.5" />
                    </div>
                    <span className="text-[10px] font-semibold text-center truncate w-full">{action.label}</span>
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
