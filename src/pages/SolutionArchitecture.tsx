import { useState, useCallback, useEffect, useMemo } from 'react'
import { cn, getPriorityColor, getConfidenceBg } from '@/lib/utils'
import { useDocuments } from '@/context/DocumentContext'
import { useAuth } from '@/context/AuthContext'
import {
  ReactFlow, MiniMap, Controls, Background, useNodesState, useEdgesState,
  type Node, type Edge, Panel, BackgroundVariant, addEdge, Handle, Position,
} from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import { toast } from 'sonner'
import {
  CheckCircle2, X, Sparkles, Shield, Zap, AlertTriangle,
  Clock, Copy, Trash2, RotateCcw, GitCompare, BarChart3,
  ChevronRight, Server, Globe, Key, User, Target, Calendar,
  Bell, Database, HardDrive, Search, ArrowLeftRight, Activity,
  FileText, Brain, Layers, Cloud, Plus, Save, Undo2, Redo2, Cpu, Code
} from 'lucide-react'
import type { ArchNode, ArchEdge } from '@/data/types'

const layerColors: Record<string, string> = {
  Presentation: '#3B82F6',
  Middleware: '#8B5CF6',
  Backend: '#10B981',
  Data: '#F59E0B',
  Infrastructure: '#6B7280',
}

const iconMap: Record<string, React.ElementType> = {
  Users: User, Globe, Shield, Key, User, Target, Calendar, Bell,
  Database, Zap, HardDrive, Search, ArrowLeftRight, Activity, FileText, Brain, Cloud, Server,
  UserCog: User, Crown: User, Settings: Layers, DollarSign: Zap, BarChart3,
}

const tabs = ['Architecture Canvas', 'AI Recommendations', 'Technology Stack', 'Validation', 'Health Score', 'Version History']

// Custom Node Component with explicitly rendered connection handles
function CustomArchitectureNode({ data, selected }: any) {
  const layer = data.layer || 'Backend'
  const color = layerColors[layer] || '#6B7280'
  const Icon = iconMap[data.icon] || Server

  return (
    <div
      className={cn(
        'px-4 py-3 rounded-xl shadow-sm border-2 transition-all min-w-[160px] relative bg-card text-card-foreground',
        selected ? 'border-primary shadow-md ring-2 ring-primary/20 scale-[1.02]' : 'hover:border-primary/40'
      )}
      style={{ borderColor: selected ? undefined : color }}
    >
      <Handle
        type="target"
        position={Position.Top}
        className="!w-2 !h-2 !bg-muted-foreground !border-background"
        style={{ top: -5 }}
      />
      <div className="flex items-center gap-2.5">
        <div className="p-1.5 rounded-lg bg-muted flex items-center justify-center" style={{ color }}>
          <Icon className="w-4 h-4" />
        </div>
        <div className="text-left min-w-0">
          <p className="text-xs font-bold truncate">{data.label}</p>
          <p className="text-[9px] text-muted-foreground truncate">{data.technology || data.componentType}</p>
        </div>
      </div>
      <Handle
        type="source"
        position={Position.Bottom}
        className="!w-2 !h-2 !bg-muted-foreground !border-background"
        style={{ bottom: -5 }}
      />
    </div>
  )
}

export default function SolutionArchitecture() {
  const { documentData, updateArchitecture, undo, redo, canUndo, canRedo, activeProject, updateProjectTechStack, updateProjectTechStackDetails } = useDocuments()
  const { currentUser } = useAuth()
  
  const [stackSelectionConfirmed, setStackSelectionConfirmed] = useState(activeProject.isStackConfirmed || false)
  const [tempSelectedStack, setTempSelectedStack] = useState(activeProject.selectedTechStack || 'React + .NET + Azure SQL')
  const [isApproved, setIsApproved] = useState(false)

  const [activeTab, setActiveTab] = useState('Architecture Canvas')
  const [nodes, setNodes, onNodesChange] = useNodesState<Node>([])
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([])
  const [selectedNode, setSelectedNode] = useState<ArchNode | null>(null)
  const [selectedEdge, setSelectedEdge] = useState<Edge | null>(null)

  const [frontend, setFrontend] = useState(activeProject.techStackDetails?.frontend || 'React 18 + TypeScript')
  const [backend, setBackend] = useState(activeProject.techStackDetails?.backend || '.NET 8 / C#')
  const [database, setDatabase] = useState(activeProject.techStackDetails?.database || 'SQL Server')
  const [authentication, setAuthentication] = useState(activeProject.techStackDetails?.authentication || 'Azure AD B2C')
  const [cloudPlatform, setCloudPlatform] = useState(activeProject.techStackDetails?.cloudPlatform || 'Azure')
  const [storage, setStorage] = useState(activeProject.techStackDetails?.storage || 'Azure Blob Storage')
  const [messaging, setMessaging] = useState(activeProject.techStackDetails?.messaging || 'Azure Service Bus')
  const [aiServices, setAiServices] = useState(activeProject.techStackDetails?.aiServices || 'Azure OpenAI')
  const [monitoring, setMonitoring] = useState(activeProject.techStackDetails?.monitoring || 'Azure Monitor')

  const canEdit = currentUser?.role === 'Solution Architect' || 
                  currentUser?.role === 'Enterprise Architect' || 
                  currentUser?.role === 'Admin'

  const isEAOrAdmin = currentUser?.role === 'Enterprise Architect' || 
                      currentUser?.role === 'Admin'

  const filteredTabs = useMemo(() => {
    if (!currentUser) return []
    const role = currentUser.role
    if (role === 'Admin' || role === 'Enterprise Architect') {
      return tabs
    }
    if (role === 'Solution Architect') {
      return ['Architecture Canvas', 'Technology Stack', 'Health Score', 'Version History']
    }
    if (role === 'Delivery Manager') {
      return ['Architecture Canvas', 'Health Score', 'Version History']
    }
    return ['Architecture Canvas']
  }, [currentUser])

  // Sync activeTab when role changes and current tab becomes invalid
  useEffect(() => {
    if (filteredTabs.length > 0 && !filteredTabs.includes(activeTab)) {
      setActiveTab(filteredTabs[0])
    }
  }, [filteredTabs, activeTab])

  // Sync stack states when project changes
  useEffect(() => {
    setStackSelectionConfirmed(activeProject.isStackConfirmed || false)
    setTempSelectedStack(activeProject.selectedTechStack || 'React + .NET + Azure SQL')
    setIsApproved(false)

    setFrontend(activeProject.techStackDetails?.frontend || 'React 18 + TypeScript')
    setBackend(activeProject.techStackDetails?.backend || '.NET 8 / C#')
    setDatabase(activeProject.techStackDetails?.database || 'SQL Server')
    setAuthentication(activeProject.techStackDetails?.authentication || 'Azure AD B2C')
    setCloudPlatform(activeProject.techStackDetails?.cloudPlatform || 'Azure')
    setStorage(activeProject.techStackDetails?.storage || 'Azure Blob Storage')
    setMessaging(activeProject.techStackDetails?.messaging || 'Azure Service Bus')
    setAiServices(activeProject.techStackDetails?.aiServices || 'Azure OpenAI')
    setMonitoring(activeProject.techStackDetails?.monitoring || 'Azure Monitor')
  }, [activeProject])
  
  const [recommendations, setRecommendations] = useState(documentData.architecture.recommendations)
  const [warnings, setWarnings] = useState(documentData.architecture.validations)

  // Dialog / Creation state
  const [showAddDialog, setShowAddDialog] = useState(false)
  const [newCompName, setNewCompName] = useState('')
  const [newCompType, setNewCompType] = useState('Microservice')
  const [newCompTech, setNewCompTech] = useState('')
  const [newCompDesc, setNewCompDesc] = useState('')
  const [newCompCloud, setNewCompCloud] = useState('')
  const [newCompLayer, setNewCompLayer] = useState('Backend')

  // Connection Builder states (manual connecting)
  const [connectTargetId, setConnectTargetId] = useState('')
  const [connectLabel, setConnectLabel] = useState('')

  const nodeTypes = useMemo(() => ({
    archNode: CustomArchitectureNode,
  }), [])

  // Sync state when documentData changes
  useEffect(() => {
    const mappedNodes = documentData.architecture.nodes.map(n => ({
      ...n,
      type: 'archNode',
      style: undefined,
    }))
    setNodes(mappedNodes as Node[])
    setEdges(documentData.architecture.edges as Edge[])
    setRecommendations(documentData.architecture.recommendations)
    setWarnings(documentData.architecture.validations)
    setSelectedNode(null)
    setSelectedEdge(null)
    setConnectTargetId('')
    setConnectLabel('')
  }, [documentData, setNodes, setEdges])

  const onNodeClick = useCallback((_: any, node: Node) => {
    const comp = documentData.architecture.nodes.find(c => c.id === node.id)
    if (comp) {
      setSelectedNode(comp)
      setSelectedEdge(null)
      setConnectTargetId('')
      setConnectLabel('')
    }
  }, [documentData])

  const onEdgeClick = useCallback((_: any, edge: Edge) => {
    setSelectedEdge(edge)
    setSelectedNode(null)
  }, [])

  const onConnect = useCallback((params: any) => {
    setEdges((eds) => addEdge({ ...params, animated: true, style: { stroke: '#94A3B8', strokeWidth: 1.5 } }, eds))
    toast.success('Connection created')
  }, [setEdges])

  const deleteSelected = useCallback(() => {
    if (!selectedNode) return
    setNodes(nds => nds.filter(n => n.id !== selectedNode.id))
    setEdges(eds => eds.filter(e => e.source !== selectedNode.id && e.target !== selectedNode.id))
    setSelectedNode(null)
    toast.success('Component deleted')
  }, [selectedNode, setNodes, setEdges])

  const deleteSelectedEdge = useCallback(() => {
    if (!selectedEdge) return
    setEdges(eds => eds.filter(e => e.id !== selectedEdge.id))
    setSelectedEdge(null)
    toast.success('Connection deleted')
  }, [selectedEdge, setEdges])

  const updateEdgeLabel = useCallback((id: string, newLabel: string) => {
    setEdges(eds => eds.map(e => {
      if (e.id === id) {
        return {
          ...e,
          label: newLabel,
        }
      }
      return e
    }))
  }, [setEdges])

  const handleConnectButton = () => {
    if (!selectedNode || !connectTargetId) return
    const newEdge: Edge = {
      id: `manual-arch-edge-${Date.now()}`,
      source: selectedNode.id,
      target: connectTargetId,
      label: connectLabel || undefined,
      animated: true,
      style: { stroke: '#94A3B8', strokeWidth: 1.5 },
    }
    setEdges(eds => addEdge(newEdge, eds))
    setConnectTargetId('')
    setConnectLabel('')
    toast.success('Connection line added')
  }

  const addNewComponent = () => {
    if (!newCompName.trim()) return
    const id = `ac-new-${Date.now()}`
    const newNode: Node = {
      id,
      type: 'archNode',
      position: { x: 300, y: 150 },
      data: {
        label: newCompName,
        componentType: newCompType,
        technology: newCompTech,
        description: newCompDesc,
        cloudService: newCompCloud,
        layer: newCompLayer,
        icon: 'Server',
      },
    }
    setNodes(nds => [...nds, newNode])
    setShowAddDialog(false)
    setNewCompName('')
    setNewCompTech('')
    setNewCompDesc('')
    setNewCompCloud('')
    toast.success('New component added to canvas')
  }

  const applyRecommendation = (id: string) => {
    setRecommendations(prev => prev.map(r => r.id === id ? { ...r, applied: true } : r))
    toast.success('Recommendation applied to architecture')
  }

  const resolveWarning = (id: string) => {
    setWarnings(prev => prev.map(w => w.id === id ? { ...w, resolved: true } : w))
    toast.success('Fix applied successfully')
  }

  const saveLayout = () => {
    const serializedNodes = nodes.map(n => ({
      ...n,
      type: 'default',
    }))
    updateArchitecture(serializedNodes as ArchNode[], edges as ArchEdge[])
    toast.success('Architecture changes saved successfully')
  }

  const resetLayout = () => {
    const mappedNodes = documentData.architecture.nodes.map(n => ({
      ...n,
      type: 'archNode',
      style: undefined,
    }))
    setNodes(mappedNodes as Node[])
    setEdges(documentData.architecture.edges as Edge[])
    setSelectedNode(null)
    setSelectedEdge(null)
    toast.success('Layout reset to document baseline')
  }

  const autoArrange = () => {
    setNodes(nds => nds.map((n, i) => ({
      ...n,
      position: {
        x: 100 + (i % 4) * 220,
        y: 80 + Math.floor(i / 4) * 150,
      },
    })))
    toast.success('Components arranged automatically')
  }

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Solution Architecture</h1>
          <p className="text-sm text-muted-foreground mt-1">AI-generated enterprise architecture with interactive editing</p>
        </div>
        <div className="flex items-center gap-2">
          {isEAOrAdmin && (
            <button
              onClick={() => {
                setIsApproved(!isApproved)
                toast.success(isApproved ? 'Architecture approval revoked' : 'Architecture approved successfully!')
              }}
              className={cn(
                "flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold shadow transition-colors",
                isApproved 
                  ? "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 hover:bg-emerald-500/20" 
                  : "bg-primary text-primary-foreground hover:opacity-90"
              )}
            >
              {isApproved ? '✓ Approved' : 'Approve Architecture'}
            </button>
          )}
          {canEdit && (
            <button
              onClick={saveLayout}
              className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 text-white rounded-lg text-xs font-semibold hover:bg-emerald-700 transition-colors shadow"
            >
              <Save className="w-3.5 h-3.5" /> Save Layout
            </button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-card rounded-xl border border-border p-1.5 overflow-x-auto">
        {filteredTabs.map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={cn(
              'px-4 py-2 text-xs font-medium rounded-lg whitespace-nowrap transition-colors',
              activeTab === tab ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted'
            )}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Architecture Canvas Tab */}
      {activeTab === 'Architecture Canvas' && (
        (!stackSelectionConfirmed && canEdit) ? (
          <div className="bg-card rounded-xl border border-border p-8 max-w-4xl mx-auto space-y-6 text-foreground animate-scale-in">
            <div className="text-center max-w-xl mx-auto">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-3 text-primary">
                <Cpu className="w-6 h-6 animate-pulse" />
              </div>
              <h2 className="text-lg font-bold">Customize Technology Stack Blueprint</h2>
              <p className="text-xs text-muted-foreground mt-1">
                Define the technologies for each layer of your enterprise solution. The architecture canvas nodes, connections, database models, and reports will be generated dynamically.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
              {/* Frontend Card */}
              <div className="space-y-1.5 p-4 rounded-xl border border-border bg-card shadow-sm flex flex-col justify-between">
                <div>
                  <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-1">
                    <Globe className="w-3.5 h-3.5 text-blue-500" /> Frontend
                  </label>
                  <input
                    type="text"
                    value={frontend}
                    onChange={(e) => setFrontend(e.target.value)}
                    className="w-full mt-1.5 px-3 py-2 rounded-lg border border-border bg-background text-xs font-semibold outline-none focus:border-primary transition-colors text-foreground"
                    placeholder="e.g. React, Next.js"
                  />
                </div>
                <div className="flex flex-wrap gap-1 mt-2.5">
                  {['React', 'Angular', 'Vue.js', 'Next.js'].map(opt => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setFrontend(opt)}
                      className="text-[9px] px-1.5 py-0.5 rounded bg-muted hover:bg-primary/10 hover:text-primary transition-colors text-muted-foreground hover:font-semibold"
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>

              {/* Backend Card */}
              <div className="space-y-1.5 p-4 rounded-xl border border-border bg-card shadow-sm flex flex-col justify-between">
                <div>
                  <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-1">
                    <Server className="w-3.5 h-3.5 text-emerald-500" /> Backend
                  </label>
                  <input
                    type="text"
                    value={backend}
                    onChange={(e) => setBackend(e.target.value)}
                    className="w-full mt-1.5 px-3 py-2 rounded-lg border border-border bg-background text-xs font-semibold outline-none focus:border-primary transition-colors text-foreground"
                    placeholder="e.g. .NET 8, FastAPI"
                  />
                </div>
                <div className="flex flex-wrap gap-1 mt-2.5">
                  {['.NET 8', 'FastAPI', 'Spring Boot', 'Node.js'].map(opt => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setBackend(opt)}
                      className="text-[9px] px-1.5 py-0.5 rounded bg-muted hover:bg-primary/10 hover:text-primary transition-colors text-muted-foreground hover:font-semibold"
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>

              {/* Database Card */}
              <div className="space-y-1.5 p-4 rounded-xl border border-border bg-card shadow-sm flex flex-col justify-between">
                <div>
                  <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-1">
                    <Database className="w-3.5 h-3.5 text-amber-500" /> Database
                  </label>
                  <input
                    type="text"
                    value={database}
                    onChange={(e) => setDatabase(e.target.value)}
                    className="w-full mt-1.5 px-3 py-2 rounded-lg border border-border bg-background text-xs font-semibold outline-none focus:border-primary transition-colors text-foreground"
                    placeholder="e.g. PostgreSQL, MongoDB"
                  />
                </div>
                <div className="flex flex-wrap gap-1 mt-2.5">
                  {['SQL Server', 'PostgreSQL', 'MongoDB', 'Cassandra', 'Redis'].map(opt => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setDatabase(opt)}
                      className="text-[9px] px-1.5 py-0.5 rounded bg-muted hover:bg-primary/10 hover:text-primary transition-colors text-muted-foreground hover:font-semibold"
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>

              {/* Authentication Card */}
              <div className="space-y-1.5 p-4 rounded-xl border border-border bg-card shadow-sm flex flex-col justify-between">
                <div>
                  <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-1">
                    <Key className="w-3.5 h-3.5 text-purple-500" /> Authentication
                  </label>
                  <input
                    type="text"
                    value={authentication}
                    onChange={(e) => setAuthentication(e.target.value)}
                    className="w-full mt-1.5 px-3 py-2 rounded-lg border border-border bg-background text-xs font-semibold outline-none focus:border-primary transition-colors text-foreground"
                    placeholder="e.g. Auth0, Firebase"
                  />
                </div>
                <div className="flex flex-wrap gap-1 mt-2.5">
                  {['Azure AD B2C', 'Auth0', 'Firebase Auth', 'OAuth2', 'JWT'].map(opt => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setAuthentication(opt)}
                      className="text-[9px] px-1.5 py-0.5 rounded bg-muted hover:bg-primary/10 hover:text-primary transition-colors text-muted-foreground hover:font-semibold"
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>

              {/* Cloud Platform Card */}
              <div className="space-y-1.5 p-4 rounded-xl border border-border bg-card shadow-sm flex flex-col justify-between">
                <div>
                  <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-1">
                    <Cloud className="w-3.5 h-3.5 text-sky-500" /> Cloud Platform
                  </label>
                  <input
                    type="text"
                    value={cloudPlatform}
                    onChange={(e) => setCloudPlatform(e.target.value)}
                    className="w-full mt-1.5 px-3 py-2 rounded-lg border border-border bg-background text-xs font-semibold outline-none focus:border-primary transition-colors text-foreground"
                    placeholder="e.g. AWS, Azure"
                  />
                </div>
                <div className="flex flex-wrap gap-1 mt-2.5">
                  {['AWS', 'Azure', 'GCP', 'Hybrid Cloud'].map(opt => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setCloudPlatform(opt)}
                      className="text-[9px] px-1.5 py-0.5 rounded bg-muted hover:bg-primary/10 hover:text-primary transition-colors text-muted-foreground hover:font-semibold"
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>

              {/* Storage Card */}
              <div className="space-y-1.5 p-4 rounded-xl border border-border bg-card shadow-sm flex flex-col justify-between">
                <div>
                  <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-1">
                    <HardDrive className="w-3.5 h-3.5 text-rose-500" /> Storage
                  </label>
                  <input
                    type="text"
                    value={storage}
                    onChange={(e) => setStorage(e.target.value)}
                    className="w-full mt-1.5 px-3 py-2 rounded-lg border border-border bg-background text-xs font-semibold outline-none focus:border-primary transition-colors text-foreground"
                    placeholder="e.g. AWS S3, Azure Blob"
                  />
                </div>
                <div className="flex flex-wrap gap-1 mt-2.5">
                  {['AWS S3', 'Azure Blob', 'Google Cloud', 'MinIO'].map(opt => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setStorage(opt)}
                      className="text-[9px] px-1.5 py-0.5 rounded bg-muted hover:bg-primary/10 hover:text-primary transition-colors text-muted-foreground hover:font-semibold"
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>

              {/* Messaging Card */}
              <div className="space-y-1.5 p-4 rounded-xl border border-border bg-card shadow-sm flex flex-col justify-between">
                <div>
                  <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-1">
                    <ArrowLeftRight className="w-3.5 h-3.5 text-teal-500" /> Messaging
                  </label>
                  <input
                    type="text"
                    value={messaging}
                    onChange={(e) => setMessaging(e.target.value)}
                    className="w-full mt-1.5 px-3 py-2 rounded-lg border border-border bg-background text-xs font-semibold outline-none focus:border-primary transition-colors text-foreground"
                    placeholder="e.g. RabbitMQ, Kafka"
                  />
                </div>
                <div className="flex flex-wrap gap-1 mt-2.5">
                  {['RabbitMQ', 'Apache Kafka', 'Azure Service Bus', 'AWS SQS'].map(opt => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setMessaging(opt)}
                      className="text-[9px] px-1.5 py-0.5 rounded bg-muted hover:bg-primary/10 hover:text-primary transition-colors text-muted-foreground hover:font-semibold"
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>

              {/* AI Services Card */}
              <div className="space-y-1.5 p-4 rounded-xl border border-border bg-card shadow-sm flex flex-col justify-between">
                <div>
                  <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-1">
                    <Brain className="w-3.5 h-3.5 text-indigo-500" /> AI Services
                  </label>
                  <input
                    type="text"
                    value={aiServices}
                    onChange={(e) => setAiServices(e.target.value)}
                    className="w-full mt-1.5 px-3 py-2 rounded-lg border border-border bg-background text-xs font-semibold outline-none focus:border-primary transition-colors text-foreground"
                    placeholder="e.g. OpenAI API, Vertex AI"
                  />
                </div>
                <div className="flex flex-wrap gap-1 mt-2.5">
                  {['Azure OpenAI', 'OpenAI API', 'AWS Bedrock', 'Google Vertex AI'].map(opt => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setAiServices(opt)}
                      className="text-[9px] px-1.5 py-0.5 rounded bg-muted hover:bg-primary/10 hover:text-primary transition-colors text-muted-foreground hover:font-semibold"
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>

              {/* Monitoring Card */}
              <div className="space-y-1.5 p-4 rounded-xl border border-border bg-card shadow-sm flex flex-col justify-between">
                <div>
                  <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-1">
                    <Activity className="w-3.5 h-3.5 text-pink-500" /> Monitoring
                  </label>
                  <input
                    type="text"
                    value={monitoring}
                    onChange={(e) => setMonitoring(e.target.value)}
                    className="w-full mt-1.5 px-3 py-2 rounded-lg border border-border bg-background text-xs font-semibold outline-none focus:border-primary transition-colors text-foreground"
                    placeholder="e.g. Datadog, Grafana"
                  />
                </div>
                <div className="flex flex-wrap gap-1 mt-2.5">
                  {['Azure Monitor', 'Prometheus + Grafana', 'Datadog', 'ELK Stack'].map(opt => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setMonitoring(opt)}
                      className="text-[9px] px-1.5 py-0.5 rounded bg-muted hover:bg-primary/10 hover:text-primary transition-colors text-muted-foreground hover:font-semibold"
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex justify-center pt-4 border-t border-border/50">
              <button
                onClick={() => {
                  const details = {
                    frontend,
                    backend,
                    database,
                    authentication,
                    cloudPlatform,
                    storage,
                    messaging,
                    aiServices,
                    monitoring
                  }
                  updateProjectTechStackDetails(activeProject.id, details)
                  setStackSelectionConfirmed(true)
                  toast.success('Generated Custom Dynamic Solution Architecture!')
                }}
                className="flex items-center gap-2 px-6 py-2.5 bg-primary text-primary-foreground rounded-lg text-xs font-semibold hover:opacity-90 transition-opacity shadow-lg"
              >
                <Sparkles className="w-3.5 h-3.5 animate-pulse" /> Confirm and Generate Architecture
              </button>
            </div>
          </div>
        ) : (
          <div className="flex gap-4">
          <div className="flex-1 bg-card rounded-xl border border-border overflow-hidden relative" style={{ height: '600px' }}>
            <ReactFlow
              nodes={nodes}
              edges={edges}
              onNodesChange={onNodesChange}
              onEdgesChange={onEdgesChange}
              onNodeClick={onNodeClick}
              onEdgeClick={onEdgeClick}
              onConnect={onConnect}
              nodeTypes={nodeTypes}
              fitView
              fitViewOptions={{ padding: 0.2 }}
              nodesDraggable={canEdit}
              nodesConnectable={canEdit}
              elementsSelectable={canEdit}
            >
              <Controls className="!bg-card !border-border !rounded-lg !shadow-lg" />
              <MiniMap
                nodeColor={(node) => {
                  const layer = node.data?.layer as string || 'Infrastructure'
                  return layerColors[layer] || '#6B7280'
                }}
                maskColor="rgba(0,0,0,0.1)"
                className="!bg-card !border-border !rounded-lg"
              />
              <Background variant={BackgroundVariant.Dots} gap={16} size={1} color="#E2E8F0" />
              
              {canEdit && (
                <Panel position="top-left">
                  <div className="flex gap-1 bg-card rounded-lg border border-border p-1.5 shadow-lg">
                    <button
                      onClick={undo}
                      disabled={!canUndo}
                      className="p-2 rounded hover:bg-muted transition-colors disabled:opacity-50"
                      title="Undo"
                    >
                      <Undo2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={redo}
                      disabled={!canRedo}
                      className="p-2 rounded hover:bg-muted transition-colors disabled:opacity-50"
                      title="Redo"
                    >
                      <Redo2 className="w-3.5 h-3.5" />
                    </button>
                    <div className="w-px h-6 bg-border mx-1" />
                    <button onClick={() => setShowAddDialog(true)} className="flex items-center gap-1 px-2.5 py-1.5 text-[10px] font-semibold text-primary rounded hover:bg-primary/10 transition-colors">
                      <Plus className="w-3 h-3" /> Add Component
                    </button>
                    {selectedNode && (
                      <button onClick={deleteSelected} className="flex items-center gap-1 px-2.5 py-1.5 text-[10px] font-semibold text-red-500 rounded hover:bg-red-50 transition-colors">
                        <Trash2 className="w-3 h-3" /> Delete Selected Component
                      </button>
                    )}
                    {selectedEdge && (
                      <button onClick={deleteSelectedEdge} className="flex items-center gap-1 px-2.5 py-1.5 text-[10px] font-semibold text-red-500 rounded hover:bg-red-50 transition-colors">
                        <Trash2 className="w-3.5 h-3.5" /> Delete Selected Connection
                      </button>
                    )}
                  </div>
                </Panel>
              )}

              {canEdit && (
                <Panel position="top-right">
                  <div className="flex gap-1.5 bg-card rounded-lg border border-border p-1.5 shadow-lg">
                    <button onClick={() => setStackSelectionConfirmed(false)} className="px-2.5 py-1.5 text-[10px] font-semibold text-primary rounded hover:bg-primary/10 transition-colors">Change Tech Stack</button>
                    <button onClick={resetLayout} className="px-2.5 py-1.5 text-[10px] font-medium rounded hover:bg-muted transition-colors">Reset</button>
                    <button onClick={autoArrange} className="px-2.5 py-1.5 text-[10px] font-medium rounded hover:bg-muted transition-colors">Auto Arrange</button>
                  </div>
                </Panel>
              )}
              
              <Panel position="bottom-left">
                <div className="flex gap-3 bg-card rounded-lg border border-border p-2.5 shadow-lg">
                  {Object.entries(layerColors).map(([layer, color]) => (
                    <div key={layer} className="flex items-center gap-1.5">
                      <div className="w-2.5 h-2.5 rounded" style={{ background: color }} />
                      <span className="text-[10px] text-muted-foreground">{layer}</span>
                    </div>
                  ))}
                </div>
              </Panel>
            </ReactFlow>
          </div>

          {/* Properties Panel */}
          {selectedNode && (
            <div className="w-80 bg-card rounded-xl border border-border p-4 animate-slide-in-right h-fit max-h-[600px] overflow-y-auto">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold font-mono">Properties</h3>
                <button onClick={() => setSelectedNode(null)} className="p-1 rounded hover:bg-muted"><X className="w-4 h-4" /></button>
              </div>
              <div className="space-y-3">
                <div>
                  <label className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">Component Name</label>
                  <input
                    type="text"
                    value={selectedNode.data.label}
                    onChange={(e) => {
                      const newLabel = e.target.value
                      setNodes(nds => nds.map(n => n.id === selectedNode.id ? { ...n, data: { ...n.data, label: newLabel } } : n))
                      setSelectedNode(prev => prev ? { ...prev, data: { ...prev.data, label: newLabel } } : null)
                    }}
                    disabled={!canEdit}
                    className="w-full mt-1 px-3 py-2 rounded-lg border border-border bg-background text-xs outline-none focus:border-primary transition-colors disabled:opacity-75"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">Type</label>
                  <input
                    type="text"
                    value={selectedNode.data.componentType}
                    onChange={(e) => {
                      const type = e.target.value
                      setNodes(nds => nds.map(n => n.id === selectedNode.id ? { ...n, data: { ...n.data, componentType: type } } : n))
                      setSelectedNode(prev => prev ? { ...prev, data: { ...prev.data, componentType: type } } : null)
                    }}
                    disabled={!canEdit}
                    className="w-full mt-1 px-3 py-2 rounded-lg border border-border bg-background text-xs outline-none focus:border-primary transition-colors disabled:opacity-75"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">Technology</label>
                  <input
                    type="text"
                    value={selectedNode.data.technology}
                    onChange={(e) => {
                      const tech = e.target.value
                      setNodes(nds => nds.map(n => n.id === selectedNode.id ? { ...n, data: { ...n.data, technology: tech } } : n))
                      setSelectedNode(prev => prev ? { ...prev, data: { ...prev.data, technology: tech } } : null)
                    }}
                    disabled={!canEdit}
                    className="w-full mt-1 px-3 py-2 rounded-lg border border-border bg-background text-xs outline-none focus:border-primary transition-colors disabled:opacity-75"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">Cloud Service</label>
                  <input
                    type="text"
                    value={selectedNode.data.cloudService}
                    onChange={(e) => {
                      const srv = e.target.value
                      setNodes(nds => nds.map(n => n.id === selectedNode.id ? { ...n, data: { ...n.data, cloudService: srv } } : n))
                      setSelectedNode(prev => prev ? { ...prev, data: { ...prev.data, cloudService: srv } } : null)
                    }}
                    disabled={!canEdit}
                    className="w-full mt-1 px-3 py-2 rounded-lg border border-border bg-background text-xs outline-none focus:border-primary transition-colors disabled:opacity-75"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">Description</label>
                  <textarea
                    value={selectedNode.data.description}
                    onChange={(e) => {
                      const desc = e.target.value
                      setNodes(nds => nds.map(n => n.id === selectedNode.id ? { ...n, data: { ...n.data, description: desc } } : n))
                      setSelectedNode(prev => prev ? { ...prev, data: { ...prev.data, description: desc } } : null)
                    }}
                    disabled={!canEdit}
                    rows={3}
                    className="w-full mt-1 px-3 py-2 rounded-lg border border-border bg-background text-xs outline-none focus:border-primary resize-none disabled:opacity-75"
                  />
                </div>

                {/* Connect Node Section (Only in canvas edit view) */}
                {canEdit && (
                  <div className="border-t border-border pt-4 mt-2">
                    <h4 className="text-xs font-semibold mb-2 font-mono text-primary">Connect to another Component</h4>
                    <div className="space-y-3">
                      <div>
                        <label className="text-[10px] text-muted-foreground uppercase tracking-wider">Target Component</label>
                        <select
                          value={connectTargetId}
                          onChange={(e) => setConnectTargetId(e.target.value)}
                          className="w-full mt-1 px-2.5 py-1.5 rounded-lg border border-border bg-background text-xs outline-none focus:border-primary"
                        >
                          <option value="">-- Select Target --</option>
                          {nodes.filter(n => n.id !== selectedNode.id).map(n => (
                            <option key={n.id} value={n.id}>{(n.data as any).label}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="text-[10px] text-muted-foreground uppercase tracking-wider">Connection Label (Optional)</label>
                        <input
                          type="text"
                          value={connectLabel}
                          onChange={(e) => setConnectLabel(e.target.value)}
                          placeholder="e.g. gRPC, REST"
                          className="w-full mt-1 px-2.5 py-1.5 rounded-lg border border-border bg-background text-xs outline-none focus:border-primary"
                        />
                      </div>
                      <button
                        onClick={handleConnectButton}
                        disabled={!connectTargetId}
                        className="w-full py-1.5 bg-primary text-primary-foreground rounded-lg text-xs font-semibold hover:opacity-90 transition-opacity disabled:opacity-50"
                      >
                        Add Connection Line
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Selected Edge Sidebar (Details/Edit) */}
          {selectedEdge && (
            <div className="w-80 bg-card rounded-xl border border-border p-4 h-fit animate-slide-in-right">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold font-mono">Connection Settings</h3>
                <button onClick={() => setSelectedEdge(null)} className="p-1 rounded hover:bg-muted"><X className="w-4 h-4" /></button>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">Connection Label</label>
                  <input
                    type="text"
                    value={selectedEdge.label as string || ''}
                    onChange={(e) => {
                      const newLabel = e.target.value
                      updateEdgeLabel(selectedEdge.id, newLabel)
                      setSelectedEdge(prev => prev ? { ...prev, label: newLabel } : null)
                    }}
                    className="w-full mt-1 px-3 py-2 rounded-lg border border-border bg-background text-xs outline-none focus:border-primary transition-colors"
                    placeholder="e.g. REST API"
                  />
                </div>
                <button
                  onClick={deleteSelectedEdge}
                  className="w-full py-2 bg-red-500/10 hover:bg-red-500/20 text-red-500 rounded-lg text-xs font-semibold transition-colors flex items-center justify-center gap-1.5"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Delete Connection
                </button>
              </div>
            </div>
          )}
        </div>
        )
      )}

      {/* AI Recommendations Tab */}
      {activeTab === 'AI Recommendations' && (
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
            <Sparkles className="w-4 h-4 text-primary" />
            <span>{recommendations.filter(r => !r.applied).length} active recommendations</span>
          </div>
          {recommendations.map(rec => (
            <div key={rec.id} className={cn('bg-card rounded-xl border border-border p-4 transition-all', rec.applied && 'opacity-60')}>
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    {rec.applied ? <CheckCircle2 className="w-4 h-4 text-emerald-500" /> : <Sparkles className="w-4 h-4 text-primary" />}
                    <h4 className={cn('text-sm font-semibold', rec.applied && 'line-through')}>{rec.title}</h4>
                    <span className={cn('text-[10px] px-2 py-0.5 rounded-full font-medium', getPriorityColor(rec.impact))}>{rec.impact}</span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1 ml-6">{rec.reason}</p>
                  <div className="flex items-center gap-2 mt-2 ml-6">
                    <span className="text-[10px] text-muted-foreground bg-muted px-2 py-0.5 rounded">{rec.category}</span>
                    <span className="text-[10px] text-muted-foreground">Priority: #{rec.priority}</span>
                  </div>
                </div>
                {!rec.applied && (
                  <button onClick={() => applyRecommendation(rec.id)} className="px-3 py-1.5 bg-primary text-primary-foreground rounded-lg text-xs font-medium hover:opacity-90 transition-opacity flex-shrink-0">
                    Apply
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Technology Stack Tab */}
      {activeTab === 'Technology Stack' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {documentData.architecture.techStack.map((tech, i) => (
            <div key={i} className="bg-card rounded-xl border border-border p-4 hover:border-primary/20 hover:shadow-md transition-all">
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-medium mb-1">{tech.category}</p>
              <h4 className="text-sm font-bold mb-2">{tech.technology}</h4>
              <div className="flex items-center gap-2 mb-2">
                <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-primary to-emerald-400 rounded-full transition-all duration-1000" style={{ width: `${tech.confidence}%` }} />
                </div>
                <span className={cn('text-xs font-bold', getConfidenceBg(tech.confidence), 'px-2 py-0.5 rounded-full')}>{tech.confidence}%</span>
              </div>
              <p className="text-[11px] text-muted-foreground mb-2">{tech.reason}</p>
              <div className="flex flex-wrap gap-1">
                {tech.alternatives.map((alt, j) => (
                  <span key={j} className="text-[10px] bg-muted text-muted-foreground px-2 py-0.5 rounded">{alt}</span>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Validation Tab */}
      {activeTab === 'Validation' && (
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
            <AlertTriangle className="w-4 h-4 text-orange-500" />
            <span>{warnings.filter(w => !w.resolved).length} active warnings</span>
          </div>
          {warnings.map(warning => (
            <div key={warning.id} className={cn('bg-card rounded-xl border border-border p-4 transition-all', warning.resolved && 'opacity-60')}>
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={cn('text-[10px] px-2 py-0.5 rounded-full font-medium', getPriorityColor(warning.priority))}>{warning.priority}</span>
                    <h4 className={cn('text-sm font-semibold', warning.resolved && 'line-through')}>{warning.title}</h4>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">{warning.description}</p>
                  <div className="bg-emerald-500/5 rounded-lg px-3 py-2 mt-2">
                    <p className="text-[10px] font-medium text-emerald-600 mb-0.5">Recommended Fix</p>
                    <p className="text-xs text-muted-foreground">{warning.recommendedFix}</p>
                  </div>
                </div>
                {!warning.resolved && (
                  <button onClick={() => resolveWarning(warning.id)} className="px-3 py-1.5 bg-emerald-500 text-white rounded-lg text-xs font-medium hover:opacity-90 transition-opacity flex-shrink-0">
                    Apply Fix
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Health Score Tab */}
      {activeTab === 'Health Score' && (
        <div className="space-y-4">
          <div className="bg-card rounded-xl border border-border p-6 flex items-center gap-6">
            <div className="relative w-24 h-24">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="42" fill="none" stroke="currentColor" strokeWidth="8" className="text-muted" />
                <circle cx="50" cy="50" r="42" fill="none" stroke="currentColor" strokeWidth="8"
                  strokeDasharray={`${2 * Math.PI * 42}`} strokeDashoffset={`${2 * Math.PI * 42 * (1 - 85 / 100)}`}
                  strokeLinecap="round" className="text-primary transition-all duration-1000" />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-2xl font-bold">85</span>
              </div>
            </div>
            <div>
              <h3 className="text-lg font-bold">Architecture Health Score</h3>
              <p className="text-sm text-muted-foreground mt-0.5">Overall assessment across quality dimensions</p>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {documentData.architecture.healthMetrics.map(metric => (
              <div key={metric.name} className="bg-card rounded-xl border border-border p-4">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-sm font-semibold">{metric.name}</h4>
                  <span className="text-sm font-bold">{metric.score}<span className="text-muted-foreground font-normal">/{metric.maxScore}</span></span>
                </div>
                <div className="h-2.5 bg-muted rounded-full overflow-hidden mb-3">
                  <div className={cn('h-full rounded-full transition-all duration-1000', metric.score >= 85 ? 'bg-emerald-500' : metric.score >= 70 ? 'bg-yellow-500' : 'bg-red-500')}
                    style={{ width: `${metric.score}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Version History Tab */}
      {activeTab === 'Version History' && (
        <div className="space-y-3">
          {documentData.architecture.versions.map((version, i) => (
            <div key={version.id} className={cn('bg-card rounded-xl border border-border p-4', i === 0 && 'border-primary/30')}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="text-xs font-mono font-bold text-primary bg-primary/10 px-2.5 py-1 rounded">{version.version}</span>
                  <div>
                    <h4 className="text-sm font-semibold">{version.name}</h4>
                    <p className="text-xs text-muted-foreground mt-0.5">{version.changes}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <span>{version.components} components</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Component Dialog */}
      {showAddDialog && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 animate-fade-in">
          <div className="bg-card w-96 rounded-xl border border-border p-5 shadow-2xl animate-scale-in">
            <h3 className="text-sm font-semibold mb-4">Add Architecture Component</h3>
            <div className="space-y-3 text-xs">
              <div>
                <label className="text-[10px] font-medium text-muted-foreground uppercase">Component Name</label>
                <input value={newCompName} onChange={e => setNewCompName(e.target.value)} placeholder="e.g. Auth Service" className="w-full mt-1 px-3 py-2 rounded-lg border border-border bg-background text-xs outline-none focus:border-primary" />
              </div>
              <div>
                <label className="text-[10px] font-medium text-muted-foreground uppercase">Component Type</label>
                <input value={newCompType} onChange={e => setNewCompType(e.target.value)} placeholder="e.g. Microservice" className="w-full mt-1 px-3 py-2 rounded-lg border border-border bg-background text-xs outline-none focus:border-primary" />
              </div>
              <div>
                <label className="text-[10px] font-medium text-muted-foreground uppercase">Technology</label>
                <input value={newCompTech} onChange={e => setNewCompTech(e.target.value)} placeholder="e.g. .NET 8 / C#" className="w-full mt-1 px-3 py-2 rounded-lg border border-border bg-background text-xs outline-none focus:border-primary" />
              </div>
              <div>
                <label className="text-[10px] font-medium text-muted-foreground uppercase">Cloud Service</label>
                <input value={newCompCloud} onChange={e => setNewCompCloud(e.target.value)} placeholder="e.g. Azure App Service" className="w-full mt-1 px-3 py-2 rounded-lg border border-border bg-background text-xs outline-none focus:border-primary" />
              </div>
              <div>
                <label className="text-[10px] font-medium text-muted-foreground uppercase">Layer</label>
                <select value={newCompLayer} onChange={e => setNewCompLayer(e.target.value)} className="w-full mt-1 px-3 py-2 rounded-lg border border-border bg-background text-xs outline-none focus:border-primary">
                  {Object.keys(layerColors).map(layer => <option key={layer}>{layer}</option>)}
                </select>
              </div>
              <div>
                <label className="text-[10px] font-medium text-muted-foreground uppercase">Description</label>
                <textarea value={newCompDesc} onChange={e => setNewCompDesc(e.target.value)} rows={2} className="w-full mt-1 px-3 py-2 rounded-lg border border-border bg-background text-xs outline-none focus:border-primary resize-none" />
              </div>
            </div>
            <div className="flex justify-end gap-2 mt-5">
              <button onClick={() => setShowAddDialog(false)} className="px-3 py-1.5 rounded-lg border border-border text-xs">Cancel</button>
              <button onClick={addNewComponent} className="px-3 py-1.5 rounded-lg bg-primary text-primary-foreground text-xs font-semibold">Add Component</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
