import { useState, useMemo } from 'react'
import { cn } from '@/lib/utils'
import { useDocuments } from '@/context/DocumentContext'
import { toast } from 'sonner'
import {
  Download, Package, GitBranch, Cpu, Database, Code,
  FileText, BookOpen, Clock, CheckCircle2, Loader2, Files
} from 'lucide-react'

const iconMap: Record<string, React.ElementType> = {
  GitBranch, Cpu, Database, Code, FileText, BookOpen,
}

export default function ExportCenter() {
  const { activeProject, availableDocuments } = useDocuments()
  
  const [downloading, setDownloading] = useState(false)
  const [downloadProgress, setDownloadProgress] = useState(0)
  const [selectedFormats, setSelectedFormats] = useState<Record<string, string>>({})

  // Redefine export items inside component to include all newly supported formats
  const exportItems = useMemo(() => {
    return [
      { 
        id: 'EX1', 
        name: 'Business Flow Diagram', 
        icon: 'GitBranch', 
        formats: ['PNG', 'SVG', 'PDF', 'Mermaid', 'Draw.io', 'Visio', 'Lucidchart'], 
        lastExported: new Date() 
      },
      { 
        id: 'EX2', 
        name: 'Solution Architecture', 
        icon: 'Cpu', 
        formats: ['PNG', 'SVG', 'PDF', 'Draw.io', 'Visio', 'JSON'], 
        lastExported: new Date() 
      },
      { 
        id: 'EX3', 
        name: 'Database / Data Model', 
        icon: 'Database', 
        formats: ['PNG', 'SVG', 'PDF', 'Mermaid', 'JSON', 'SQL'], 
        lastExported: null 
      },
      { 
        id: 'EX4', 
        name: 'Requirements Document', 
        icon: 'FileText', 
        formats: ['PDF', 'DOCX', 'CSV', 'JSON', 'Markdown'], 
        lastExported: new Date(Date.now() - 86400000) 
      },
      { 
        id: 'EX5', 
        name: 'Complete Executive Report', 
        icon: 'BookOpen', 
        formats: ['PDF', 'DOCX', 'Markdown', 'HTML'], 
        lastExported: new Date() 
      },
    ]
  }, [])

  // Mock download history
  const downloadHistory = useMemo(() => {
    const safeProjectName = activeProject.name.replace(/[^a-zA-Z0-9]/g, '_')
    return [
      { id: 'DH1', name: `${safeProjectName}_Full_Package.zip`, format: 'ZIP', size: '12.4 MB', date: new Date(), status: 'completed' },
      { id: 'DH2', name: `${safeProjectName}_Executive_Report.pdf`, format: 'PDF', size: '2.8 MB', date: new Date(), status: 'completed' },
      { id: 'DH3', name: 'Business_Flow_v3.0.vsdx', format: 'Visio', size: '4.1 MB', date: new Date(Date.now() - 3600000), status: 'completed' },
      { id: 'DH4', name: 'Database_Schema_Model.mermaid', format: 'Mermaid', size: '45 KB', date: new Date(Date.now() - 7200000), status: 'completed' },
    ]
  }, [activeProject])

  const downloadAll = () => {
    setDownloading(true)
    setDownloadProgress(0)
    const interval = setInterval(() => {
      setDownloadProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval)
          setDownloading(false)
          toast.success(`Complete project package for "${activeProject.name}" downloaded!`)
          return 100
        }
        return prev + 8
      })
    }, 150)
  }

  const downloadItem = (name: string, format: string) => {
    toast.success(`Downloading ${name} in ${format} format...`)
  }

  return (
    <div className="space-y-6 animate-fade-in text-foreground">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold">Export Center</h1>
        <p className="text-sm text-muted-foreground mt-1">Download generated design artifacts and comprehensive solution packages</p>
      </div>

      {/* Hero Download: Scoped to the complete project package */}
      <div className="bg-gradient-to-r from-primary via-indigo-600 to-purple-600 rounded-2xl p-6 text-white shadow-lg">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-xl bg-white/20 flex items-center justify-center flex-shrink-0 text-white">
              <Package className="w-7 h-7" />
            </div>
            <div className="min-w-0">
              <h2 className="text-lg font-bold truncate">Complete Project Package</h2>
              <p className="text-sm text-white/80 mt-0.5 truncate">
                Export all configurations for: <span className="font-semibold text-white">{activeProject.name}</span>
              </p>
              <p className="text-xs text-white/60 mt-1">
                Includes {availableDocuments.length} documents, business flows, tech stack diagrams, DB models, and the executive PDF report.
              </p>
            </div>
          </div>
          <button
            onClick={downloadAll}
            disabled={downloading}
            className="flex items-center gap-2 px-6 py-3 bg-white text-primary rounded-xl font-bold text-xs md:text-sm hover:bg-white/95 transition-all shadow-md disabled:opacity-70 flex-shrink-0 w-full md:w-auto justify-center"
          >
            {downloading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
            {downloading ? `Compiling: ${Math.min(Math.round(downloadProgress), 100)}%` : 'Download Project ZIP'}
          </button>
        </div>
        {downloading && (
          <div className="mt-4">
            <div className="h-2 bg-white/20 rounded-full overflow-hidden">
              <div className="h-full bg-white rounded-full transition-all duration-300" style={{ width: `${Math.min(downloadProgress, 100)}%` }} />
            </div>
          </div>
        )}
      </div>

      {/* Export Items Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {exportItems.map(item => {
          const Icon = iconMap[item.icon] || FileText
          const currentFormat = selectedFormats[item.id] || item.formats[0]
          return (
            <div key={item.id} className="bg-card rounded-2xl border border-border p-4 hover:border-primary/20 hover:shadow-md transition-all flex flex-col justify-between h-56">
              <div>
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <Icon className="w-5 h-5 text-primary" />
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-sm font-semibold truncate text-foreground">{item.name}</h4>
                    <p className="text-[10px] text-muted-foreground flex items-center gap-1 mt-0.5">
                      <Clock className="w-2.5 h-2.5" />
                      {item.lastExported ? `Updated: ${item.lastExported.toLocaleDateString()}` : 'Never exported'}
                    </p>
                  </div>
                </div>
                
                {/* Available formats selection */}
                <div className="flex flex-wrap gap-1.5 mb-4">
                  {item.formats.map(fmt => (
                    <button
                      key={fmt}
                      onClick={() => setSelectedFormats(prev => ({ ...prev, [item.id]: fmt }))}
                      className={cn(
                        'text-[9px] px-2 py-0.5 rounded-md font-bold transition-all cursor-pointer border',
                        currentFormat === fmt
                          ? 'bg-primary text-primary-foreground border-primary'
                          : 'bg-muted/40 text-muted-foreground border-border hover:bg-primary/10 hover:text-primary hover:border-primary/20'
                      )}
                    >
                      {fmt}
                    </button>
                  ))}
                </div>
              </div>

              <button
                onClick={() => downloadItem(item.name, currentFormat)}
                className="w-full flex items-center justify-center gap-1.5 py-2.5 rounded-xl border border-border text-xs font-semibold hover:bg-primary hover:text-primary-foreground hover:border-primary transition-all text-muted-foreground hover:shadow-sm"
              >
                <Download className="w-3.5 h-3.5" />
                Download {currentFormat}
              </button>
            </div>
          )
        })}
      </div>

      {/* Supported Formats Panel */}
      <div className="bg-card rounded-2xl border border-border p-5">
        <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-3">Supported Ecosystem Integrations</h3>
        <div className="flex flex-wrap gap-2">
          {['PDF Document', 'Microsoft Word (DOCX)', 'Microsoft Visio (.vsdx)', 'Lucidchart Import', 'Draw.io Diagram', 'Mermaid Syntax', 'PlantUML Script', 'SQL Schema', 'JSON Data', 'CSV Spreadsheet', 'SVG Vector', 'PNG High-Res Image'].map(fmt => (
            <span key={fmt} className="text-[10px] px-2.5 py-1.5 rounded-lg bg-muted text-muted-foreground font-mono font-medium border border-border/40">{fmt}</span>
          ))}
        </div>
      </div>

      {/* Download History */}
      <div className="bg-card rounded-2xl border border-border overflow-hidden">
        <div className="px-5 py-3.5 border-b border-border">
          <h3 className="text-sm font-semibold">Project Export Log</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/20">
                <th className="text-left px-5 py-2.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">File Name</th>
                <th className="text-left px-5 py-2.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Format</th>
                <th className="text-left px-5 py-2.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Size</th>
                <th className="text-left px-5 py-2.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Date</th>
                <th className="text-left px-5 py-2.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {downloadHistory.map(dl => (
                <tr key={dl.id} className="hover:bg-muted/15 transition-colors">
                  <td className="px-5 py-3 text-xs font-semibold text-foreground">{dl.name}</td>
                  <td className="px-5 py-3"><span className="text-[9px] bg-primary/10 text-primary px-2.5 py-0.5 rounded-md font-bold uppercase font-mono">{dl.format}</span></td>
                  <td className="px-5 py-3 text-xs text-muted-foreground">{dl.size}</td>
                  <td className="px-5 py-3 text-xs text-muted-foreground">{dl.date.toLocaleDateString()}</td>
                  <td className="px-5 py-3">
                    <span className="text-[9px] bg-emerald-500/10 text-emerald-600 px-2 py-0.5 rounded-full font-bold flex items-center gap-1 w-fit">
                      <CheckCircle2 className="w-3 h-3" />{dl.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
