import { useState, useMemo } from 'react'
import { cn, getPriorityColor } from '@/lib/utils'
import { useDocuments } from '@/context/DocumentContext'
import {
  User, UserCog, Shield, Crown, Settings, DollarSign, Key, Bell,
  BarChart3, Users, Search, Filter, CheckCircle2, Clock, ChevronDown, ChevronUp,
  AlertTriangle, ListChecks, FileText, Boxes, ArrowLeftRight, Mail, Smartphone,
} from 'lucide-react'

const iconMap: Record<string, React.ElementType> = {
  User, UserCog, Shield, Crown, Settings, DollarSign, Key, Bell, BarChart3, Users, Mail, Smartphone,
}

const tabs = [
  'All', 'Actors', 'Business Modules', 'Functional', 'Non-Functional',
  'Business Rules', 'Assumptions', 'Constraints', 'External Systems', 'Risks',
]

export default function Requirements() {
  const { documentData } = useDocuments()
  const [activeTab, setActiveTab] = useState('All')
  const [searchQuery, setSearchQuery] = useState('')
  const [expandedReqs, setExpandedReqs] = useState<Set<string>>(new Set())

  const { actors, modules, functional, nonFunctional, businessRules, assumptions, constraints, externalSystems, risks } = documentData.requirements

  const validatedCount = useMemo(() => {
    return functional.filter(r => r.status === 'Validated').length + nonFunctional.filter(r => r.status === 'Validated').length
  }, [functional, nonFunctional])

  const pendingCount = useMemo(() => {
    return functional.filter(r => r.status !== 'Validated').length + nonFunctional.filter(r => r.status !== 'Validated').length
  }, [functional, nonFunctional])

  const filteredReqs = useMemo(() => {
    let reqs = activeTab === 'Functional' ? functional
      : activeTab === 'Non-Functional' ? nonFunctional
      : [...functional, ...nonFunctional]
    if (searchQuery.trim()) {
      reqs = reqs.filter(r =>
        r.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.description.toLowerCase().includes(searchQuery.toLowerCase())
      )
    }
    return reqs
  }, [activeTab, searchQuery, functional, nonFunctional])

  const toggleReq = (id: string) => {
    setExpandedReqs(prev => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold">Requirements</h1>
        <p className="text-sm text-muted-foreground mt-1">Structured extraction from the uploaded document</p>
      </div>

      {/* Stats Bar */}
      <div className="grid grid-cols-5 gap-3">
        {[
          { label: 'Total', value: functional.length + nonFunctional.length, icon: ListChecks, color: 'text-blue-500 bg-blue-500/10' },
          { label: 'Functional', value: functional.length, icon: FileText, color: 'text-emerald-500 bg-emerald-500/10' },
          { label: 'Non-Functional', value: nonFunctional.length, icon: Boxes, color: 'text-purple-500 bg-purple-500/10' },
          { label: 'Validated', value: validatedCount, icon: CheckCircle2, color: 'text-green-500 bg-green-500/10' },
          { label: 'Pending', value: pendingCount, icon: Clock, color: 'text-orange-500 bg-orange-500/10' },
        ].map((stat, i) => {
          const Icon = stat.icon
          return (
            <div key={i} className="bg-card rounded-xl border border-border px-4 py-3 flex items-center gap-3">
              <div className={cn('w-8 h-8 rounded-lg flex items-center justify-center', stat.color)}>
                <Icon className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xl font-bold">{stat.value}</p>
                <p className="text-[10px] text-muted-foreground">{stat.label}</p>
              </div>
            </div>
          )
        })}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 overflow-x-auto pb-1">
        {tabs.map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={cn(
              'px-3.5 py-2 text-xs font-medium rounded-lg whitespace-nowrap transition-colors',
              activeTab === tab
                ? 'bg-primary text-primary-foreground'
                : 'text-muted-foreground hover:bg-muted hover:text-foreground'
            )}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Content */}
      {(activeTab === 'All' || activeTab === 'Functional' || activeTab === 'Non-Functional') && (
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search requirements..."
                className="w-full pl-9 pr-4 py-2 rounded-lg border border-border bg-background text-sm outline-none focus:border-primary transition-colors"
              />
            </div>
            <button className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-border text-xs text-muted-foreground hover:bg-muted transition-colors">
              <Filter className="w-3.5 h-3.5" /> Filter
            </button>
          </div>
          <div className="space-y-2">
            {filteredReqs.map(req => (
              <div key={req.id} className="bg-card rounded-xl border border-border overflow-hidden hover:border-primary/20 transition-colors">
                <button onClick={() => toggleReq(req.id)} className="w-full flex items-center gap-3 px-4 py-3 text-left">
                  <span className="text-[10px] font-mono text-primary bg-primary/10 px-2 py-0.5 rounded">{req.code}</span>
                  <span className="text-sm font-medium flex-1">{req.title}</span>
                  <span className={cn('text-[10px] px-2 py-0.5 rounded-full font-medium', getPriorityColor(req.priority))}>{req.priority}</span>
                  <span className={cn('text-[10px] px-2 py-0.5 rounded-full font-medium',
                    req.status === 'Validated' ? 'bg-emerald-500/10 text-emerald-600' : 'bg-yellow-500/10 text-yellow-600'
                  )}>{req.status}</span>
                  <span className="text-[10px] text-muted-foreground bg-muted px-2 py-0.5 rounded">{req.type}</span>
                  {expandedReqs.has(req.id) ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
                </button>
                {expandedReqs.has(req.id) && (
                  <div className="px-4 pb-3 pt-0 border-t border-border mt-0">
                    <p className="text-sm text-muted-foreground py-3">{req.description}</p>
                    <div className="flex items-center gap-2 text-[10px]">
                      <span className="text-muted-foreground">Module:</span>
                      <span className="bg-muted px-2 py-0.5 rounded">{req.module}</span>
                      <span className="text-muted-foreground ml-2">Category:</span>
                      <span className="bg-muted px-2 py-0.5 rounded">{req.category}</span>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'Actors' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 stagger-children">
          {actors.map(actor => {
            const Icon = iconMap[actor.icon] || User
            return (
              <div key={actor.id} className="bg-card rounded-xl border border-border p-4 hover:border-primary/20 hover:shadow-md transition-all">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                    <Icon className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold">{actor.name}</p>
                    <span className={cn('text-[10px] px-2 py-0.5 rounded-full font-medium',
                      actor.type === 'Primary' ? 'bg-blue-500/10 text-blue-600' :
                      actor.type === 'Secondary' ? 'bg-purple-500/10 text-purple-600' :
                      'bg-orange-500/10 text-orange-600'
                    )}>{actor.type}</span>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">{actor.description}</p>
              </div>
            )
          })}
        </div>
      )}

      {activeTab === 'Business Modules' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 stagger-children">
          {modules.map(mod => (
            <div key={mod.id} className="bg-card rounded-xl border border-border p-4 hover:border-primary/20 hover:shadow-md transition-all">
              <div className="flex items-center justify-between mb-2">
                <h4 className="text-sm font-semibold">{mod.name}</h4>
                <span className={cn('text-[10px] px-2 py-0.5 rounded-full font-medium', getPriorityColor(mod.priority))}>{mod.priority}</span>
              </div>
              <p className="text-xs text-muted-foreground mb-3 leading-relaxed">{mod.description}</p>
              <div className="flex items-center justify-between text-[10px]">
                <span className="text-muted-foreground">{mod.requirements} requirements</span>
                <span className="bg-emerald-500/10 text-emerald-600 px-2 py-0.5 rounded-full font-medium">{mod.status}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'Business Rules' && (
        <div className="bg-card rounded-xl border border-border divide-y divide-border">
          {businessRules.map((rule, i) => (
            <div key={rule.id} className="px-5 py-3.5 flex items-start gap-3 hover:bg-muted/20 transition-colors">
              <span className="text-xs font-bold text-primary mt-0.5">{i + 1}</span>
              <div className="flex-1">
                <p className="text-sm">{rule.rule}</p>
                <span className="text-[10px] text-muted-foreground mt-1 bg-muted px-2 py-0.5 rounded inline-block">{rule.module}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'Assumptions' && (
        <div className="bg-card rounded-xl border border-border divide-y divide-border">
          {assumptions.map(a => (
            <div key={a.id} className="px-5 py-3.5 flex items-start gap-3 hover:bg-muted/20 transition-colors">
              <CheckCircle2 className="w-4 h-4 text-blue-500 mt-0.5 flex-shrink-0" />
              <div className="flex-1">
                <p className="text-sm">{a.assumption}</p>
                <span className="text-[10px] bg-blue-500/10 text-blue-600 px-2 py-0.5 rounded-full mt-1 inline-block">{a.category}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'Constraints' && (
        <div className="bg-card rounded-xl border border-border divide-y divide-border">
          {constraints.map(c => (
            <div key={c.id} className="px-5 py-3.5 flex items-start gap-3 hover:bg-muted/20 transition-colors">
              <AlertTriangle className="w-4 h-4 text-orange-500 mt-0.5 flex-shrink-0" />
              <div className="flex-1">
                <p className="text-sm">{c.constraint}</p>
                <span className="text-[10px] bg-orange-500/10 text-orange-600 px-2 py-0.5 rounded-full mt-1 inline-block">{c.category}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'External Systems' && (
        <div className="bg-card rounded-xl border border-border overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/30">
                <th className="text-left px-5 py-2.5 text-xs font-medium text-muted-foreground">System</th>
                <th className="text-left px-5 py-2.5 text-xs font-medium text-muted-foreground">Type</th>
                <th className="text-left px-5 py-2.5 text-xs font-medium text-muted-foreground">Integration</th>
                <th className="text-left px-5 py-2.5 text-xs font-medium text-muted-foreground">Direction</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {externalSystems.map(sys => (
                <tr key={sys.id} className="hover:bg-muted/20 transition-colors">
                  <td className="px-5 py-3 font-medium text-xs">{sys.name}</td>
                  <td className="px-5 py-3 text-xs text-muted-foreground">{sys.type}</td>
                  <td className="px-5 py-3"><span className="text-[10px] bg-primary/10 text-primary px-2 py-0.5 rounded font-mono">{sys.integration}</span></td>
                  <td className="px-5 py-3 flex items-center gap-1 text-xs text-muted-foreground"><ArrowLeftRight className="w-3 h-3" />{sys.direction}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'Risks' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 stagger-children">
          {risks.map(risk => (
            <div key={risk.id} className="bg-card rounded-xl border border-border p-4">
              <div className="flex items-start gap-3 mb-2">
                <AlertTriangle className="w-5 h-5 text-orange-500 flex-shrink-0 mt-0.5" />
                <p className="text-sm font-medium">{risk.risk}</p>
              </div>
              <div className="flex gap-2 mb-3 ml-8">
                <span className={cn('text-[10px] px-2 py-0.5 rounded-full font-medium',
                  risk.probability === 'High' ? 'bg-red-500/10 text-red-600' : 'bg-yellow-500/10 text-yellow-600'
                )}>Probability: {risk.probability}</span>
                <span className={cn('text-[10px] px-2 py-0.5 rounded-full font-medium',
                  risk.impact === 'Critical' ? 'bg-red-500/10 text-red-600' : risk.impact === 'High' ? 'bg-orange-500/10 text-orange-600' : 'bg-yellow-500/10 text-yellow-600'
                )}>Impact: {risk.impact}</span>
              </div>
              <div className="ml-8 bg-emerald-500/5 rounded-lg px-3 py-2">
                <p className="text-[10px] font-medium text-emerald-600 mb-0.5">Mitigation</p>
                <p className="text-xs text-muted-foreground">{risk.mitigation}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
