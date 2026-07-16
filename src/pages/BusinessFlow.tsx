import { useState, useCallback, useEffect, useMemo } from 'react'
import { useDocuments } from '@/context/DocumentContext'
import { cn } from '@/lib/utils'
import { useAuth } from '@/context/AuthContext'
import {
  ReactFlow, MiniMap, Controls, Background, useNodesState, useEdgesState,
  type Node, type Edge, Panel, BackgroundVariant, addEdge, Handle, Position,
} from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import { toast } from 'sonner'
import {
  ZoomIn, ZoomOut, Maximize2, RefreshCw, Download, Image, FileCode, Printer,
  Edit2, Save, Trash2, Plus, X, Layers, ChevronDown
} from 'lucide-react'
import type { FlowNode, FlowEdge } from '@/data/types'

// Custom node component for Business Flow
function CustomFlowNode({ data, selected }: any) {
  const color = data.color || '#3B82F6'

  return (
    <div
      className={cn(
        'px-4 py-2.5 rounded-lg shadow-sm text-white font-medium text-xs text-center min-w-[130px] relative border transition-all',
        selected ? 'ring-2 ring-primary border-primary scale-[1.02]' : 'border-transparent'
      )}
      style={{ backgroundColor: color }}
    >
      <Handle
        type="target"
        position={Position.Top}
        className="!w-2 !h-2 !bg-white !border-slate-500"
        style={{ top: -5 }}
      />
      <div>
        <p className="font-semibold text-xs">{data.label}</p>
        {data.description && <p className="text-[9px] opacity-80 mt-0.5">{data.description}</p>}
      </div>
      <Handle
        type="source"
        position={Position.Bottom}
        className="!w-2 !h-2 !bg-white !border-slate-500"
        style={{ bottom: -5 }}
      />
    </div>
  )
}

export default function BusinessFlow() {
  const { documentData, updateBusinessFlow } = useDocuments()
  const { currentUser } = useAuth()
  
  const canEdit = true
  
  const initialNodes = documentData.businessFlow.nodes
  const initialEdges = documentData.businessFlow.edges

  const [nodes, setNodes, onNodesChange] = useNodesState<Node>([])
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([])
  const [editMode, setEditMode] = useState(true)
  const [selectedNode, setSelectedNode] = useState<Node | null>(null)
  const [selectedEdge, setSelectedEdge] = useState<Edge | null>(null)
  
  // Dialog / Edit states
  const [showAddDialog, setShowAddDialog] = useState(false)
  const [exportMenuOpen, setExportMenuOpen] = useState(false)
  const [newNodeName, setNewNodeName] = useState('')
  const [newNodeDesc, setNewNodeDesc] = useState('')
  const [newNodeColor, setNewNodeColor] = useState('#3B82F6')

  // Connection Builder states (manual connecting)
  const [connectTargetId, setConnectTargetId] = useState('')
  const [connectLabel, setConnectLabel] = useState('')

  const nodeTypes = useMemo(() => ({
    flowNode: CustomFlowNode,
  }), [])

  // Sync state when active document changes
  useEffect(() => {
    const mappedNodes = documentData.businessFlow.nodes.map(n => ({
      ...n,
      type: 'flowNode',
      data: {
        ...n.data,
        color: n.style?.background || '#3B82F6',
      },
      style: undefined,
    }))

    setNodes(mappedNodes as Node[])
    setEdges(documentData.businessFlow.edges as Edge[])
    setSelectedNode(null)
    setSelectedEdge(null)
    setConnectTargetId('')
    setConnectLabel('')
  }, [documentData, setNodes, setEdges])

  const onNodeClick = useCallback((_: any, node: Node) => {
    setSelectedNode(node)
    setSelectedEdge(null)
    setConnectTargetId('')
    setConnectLabel('')
  }, [])

  const onEdgeClick = useCallback((_: any, edge: Edge) => {
    setSelectedEdge(edge)
    setSelectedNode(null)
  }, [])

  const onConnect = useCallback((params: any) => {
    if (!editMode) return
    setEdges((eds) => addEdge({ ...params, animated: true, style: { stroke: '#94A3B8' } }, eds))
    toast.success('Connection created')
  }, [editMode, setEdges])

  const deleteSelectedNode = useCallback(() => {
    if (!selectedNode) return
    setNodes(nds => nds.filter(n => n.id !== selectedNode.id))
    setEdges(eds => eds.filter(e => e.source !== selectedNode.id && e.target !== selectedNode.id))
    setSelectedNode(null)
    toast.success('Node deleted')
  }, [selectedNode, setNodes, setEdges])

  const deleteSelectedEdge = useCallback(() => {
    if (!selectedEdge) return
    setEdges(eds => eds.filter(e => e.id !== selectedEdge.id))
    setSelectedEdge(null)
    toast.success('Connection deleted')
  }, [selectedEdge, setEdges])

  const renameNode = useCallback((id: string, newLabel: string) => {
    setNodes(nds => nds.map(n => {
      if (n.id === id) {
        return {
          ...n,
          data: { ...n.data, label: newLabel },
        }
      }
      return n
    }))
  }, [setNodes])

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
      id: `manual-edge-${Date.now()}`,
      source: selectedNode.id,
      target: connectTargetId,
      label: connectLabel || undefined,
      animated: true,
      style: { stroke: '#94A3B8' },
    }
    setEdges(eds => addEdge(newEdge, eds))
    setConnectTargetId('')
    setConnectLabel('')
    toast.success('Connection line added')
  }

  const addCustomNode = () => {
    if (!newNodeName.trim()) return
    const id = `bf-node-${Date.now()}`
    const newNode: Node = {
      id,
      type: 'flowNode',
      position: { x: 300, y: 150 },
      data: {
        label: newNodeName,
        description: newNodeDesc,
        color: newNodeColor,
      },
    }
    setNodes(nds => [...nds, newNode])
    setShowAddDialog(false)
    setNewNodeName('')
    setNewNodeDesc('')
    toast.success('Custom node added')
  }

  const saveChanges = () => {
    const serializedNodes: FlowNode[] = nodes.map(n => ({
      id: n.id,
      type: n.type || 'default',
      position: n.position,
      data: {
        label: ((n.data as any)?.label as string) || '',
        description: ((n.data as any)?.description as string) || '',
      },
      style: { background: ((n.data as any)?.color as string) || '#3B82F6' },
    }))
    updateBusinessFlow(serializedNodes, edges as FlowEdge[])
    setEditMode(false)
    toast.success('Business flow modifications saved')
  }

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Business Flow</h1>
          <p className="text-sm text-muted-foreground mt-1">AI-generated high-level process flow from document analysis</p>
        </div>
        <div className="flex items-center gap-2">
          {canEdit && (
            editMode ? (
              <button
                onClick={saveChanges}
                className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 text-white rounded-lg text-xs font-semibold hover:bg-emerald-700 transition-colors shadow"
              >
                <Save className="w-3.5 h-3.5" /> Save Flow
              </button>
            ) : (
              <button
                onClick={() => { setEditMode(true); toast.info('Flow Edit Mode enabled') }}
                className="flex items-center gap-1.5 px-4 py-2 bg-primary text-primary-foreground rounded-lg text-xs font-semibold hover:opacity-90 transition-opacity shadow"
              >
                <Edit2 className="w-3.5 h-3.5" /> Edit Flow
              </button>
            )
          )}
        </div>
      </div>

      {/* Toolbar */}
      <div className="flex items-center gap-1 bg-card rounded-xl border border-border p-1.5 flex-wrap">
        {editMode && (
          <>
            <button
              onClick={() => setShowAddDialog(true)}
              className="flex items-center gap-1 px-3 py-2 rounded-lg text-xs font-semibold text-primary hover:bg-primary/10 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" /> Add Node
            </button>
            {selectedNode && (
              <button
                onClick={deleteSelectedNode}
                className="flex items-center gap-1 px-3 py-2 rounded-lg text-xs font-semibold text-red-500 hover:bg-red-50 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" /> Delete Selected Node
              </button>
            )}
            {selectedEdge && (
              <button
                onClick={deleteSelectedEdge}
                className="flex items-center gap-1 px-3 py-2 rounded-lg text-xs font-semibold text-red-500 hover:bg-red-50 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" /> Delete Selected Connection
              </button>
            )}
            <div className="w-px h-6 bg-border mx-1" />
          </>
        )}
        <div className="relative">
          <button
            onClick={() => setExportMenuOpen(!exportMenuOpen)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold text-muted-foreground hover:text-foreground hover:bg-muted transition-all duration-200"
          >
            <Download className="w-3.5 h-3.5" /> Export Flow <ChevronDown className="w-3 h-3 transition-transform" style={{ transform: exportMenuOpen ? 'rotate(180deg)' : 'none' }} />
          </button>
          
          {exportMenuOpen && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setExportMenuOpen(false)} />
              <div className="absolute right-0 top-full mt-1.5 w-52 bg-card border border-border rounded-lg shadow-xl py-1 z-50 animate-scale-in text-foreground">
                {[
                  { name: 'Microsoft Visio (.vsdx)', format: 'vsdx' },
                  { name: 'Lucidchart', format: 'lucidchart' },
                  { name: 'Draw.io', format: 'drawio' },
                  { name: 'Mermaid Syntax', format: 'mermaid' },
                  { name: 'SVG Vector Image', format: 'svg' },
                  { name: 'PNG Image', format: 'png' },
                  { name: 'PDF Document', format: 'pdf' },
                ].map(opt => (
                  <button
                    key={opt.format}
                    onClick={() => {
                      setExportMenuOpen(false)
                      toast.success(`Exporting business flow to ${opt.name}...`)
                    }}
                    className="flex items-center justify-between w-full px-3 py-2 text-left text-xs hover:bg-muted transition-colors text-card-foreground hover:text-foreground"
                  >
                    <span>{opt.name}</span>
                    <Download className="w-3 h-3 text-muted-foreground" />
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* React Flow Container */}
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
            nodesDraggable={editMode}
            nodesConnectable={editMode}
            elementsSelectable={editMode}
          >
            <Controls className="!bg-card !border-border !rounded-lg !shadow-lg" />
            <MiniMap className="!bg-card !border-border !rounded-lg" />
            <Background variant={BackgroundVariant.Dots} gap={16} size={1} color="#E2E8F0" />
            
            {editMode && (
              <Panel position="top-left">
                <div className="bg-yellow-500/10 border border-yellow-500/30 text-yellow-600 px-3 py-1.5 rounded-lg text-xs font-medium backdrop-blur">
                  ✏️ Edit Mode Active — Drag handles to connect, select a node/line to delete or modify.
                </div>
              </Panel>
            )}
          </ReactFlow>
        </div>

        {/* Selected Node Sidebar (Details/Edit) */}
        {selectedNode && (
          <div className="w-80 bg-card rounded-xl border border-border p-4 h-fit animate-slide-in-right">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold">Node Settings</h3>
              <button onClick={() => setSelectedNode(null)} className="p-1 rounded hover:bg-muted"><X className="w-4 h-4" /></button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">Node Name</label>
                <input
                  type="text"
                  value={selectedNode.data?.label as string || ''}
                  onChange={(e) => {
                    const newLabel = e.target.value
                    renameNode(selectedNode.id, newLabel)
                    setSelectedNode(prev => prev ? { ...prev, data: { ...prev.data, label: newLabel } } : null)
                  }}
                  disabled={!editMode}
                  className="w-full mt-1 px-3 py-2 rounded-lg border border-border bg-background text-xs outline-none focus:border-primary transition-colors disabled:opacity-75"
                />
              </div>
              <div>
                <label className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">Description</label>
                <textarea
                  value={selectedNode.data?.description as string || ''}
                  onChange={(e) => {
                    const desc = e.target.value
                    setNodes(nds => nds.map(n => n.id === selectedNode.id ? { ...n, data: { ...n.data, description: desc } } : n))
                    setSelectedNode(prev => prev ? { ...prev, data: { ...prev.data, description: desc } } : null)
                  }}
                  disabled={!editMode}
                  rows={3}
                  className="w-full mt-1 px-3 py-2 rounded-lg border border-border bg-background text-xs outline-none focus:border-primary transition-colors resize-none disabled:opacity-75"
                />
              </div>

              {/* Option to Connect Node (Only visible in Edit Mode) */}
              {editMode && (
                <div className="border-t border-border pt-4 mt-2">
                  <h4 className="text-xs font-semibold mb-2">Connect to another Node</h4>
                  <div className="space-y-3">
                    <div>
                      <label className="text-[10px] text-muted-foreground uppercase">Target Node</label>
                      <select
                        value={connectTargetId}
                        onChange={(e) => setConnectTargetId(e.target.value)}
                        className="w-full mt-1 px-2.5 py-1.5 rounded-lg border border-border bg-background text-xs outline-none focus:border-primary"
                      >
                        <option value="">-- Select Target Node --</option>
                        {nodes.filter(n => n.id !== selectedNode.id).map(n => (
                          <option key={n.id} value={n.id}>{(n.data as any).label}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="text-[10px] text-muted-foreground uppercase">Connection Label (Optional)</label>
                      <input
                        type="text"
                        value={connectLabel}
                        onChange={(e) => setConnectLabel(e.target.value)}
                        placeholder="e.g. Action Name"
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
              {editMode && (
                <button
                  onClick={deleteSelectedNode}
                  className="w-full mt-4 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-500 rounded-lg text-xs font-semibold transition-colors flex items-center justify-center gap-1.5"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Delete Component
                </button>
              )}
            </div>
          </div>
        )}

        {/* Selected Edge Sidebar (Details/Edit) */}
        {selectedEdge && (
          <div className="w-80 bg-card rounded-xl border border-border p-4 h-fit animate-slide-in-right">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold">Connection Settings</h3>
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
                  disabled={!editMode}
                  className="w-full mt-1 px-3 py-2 rounded-lg border border-border bg-background text-xs outline-none focus:border-primary transition-colors disabled:opacity-75"
                  placeholder="e.g. Authorized"
                />
              </div>
              {editMode && (
                <button
                  onClick={deleteSelectedEdge}
                  className="w-full py-2 bg-red-500/10 hover:bg-red-500/20 text-red-500 rounded-lg text-xs font-semibold transition-colors flex items-center justify-center gap-1.5"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Delete Connection
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Add Node Dialog */}
      {showAddDialog && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 animate-fade-in">
          <div className="bg-card w-96 rounded-xl border border-border p-5 shadow-2xl animate-scale-in">
            <h3 className="text-sm font-semibold mb-4">Add Custom Node</h3>
            <div className="space-y-3">
              <div>
                <label className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">Name</label>
                <input
                  value={newNodeName}
                  onChange={(e) => setNewNodeName(e.target.value)}
                  placeholder="e.g. Process Order"
                  className="w-full mt-1 px-3 py-2 rounded-lg border border-border bg-background text-xs outline-none focus:border-primary transition-colors"
                />
              </div>
              <div>
                <label className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">Description</label>
                <input
                  value={newNodeDesc}
                  onChange={(e) => setNewNodeDesc(e.target.value)}
                  placeholder="e.g. Save transaction log"
                  className="w-full mt-1 px-3 py-2 rounded-lg border border-border bg-background text-xs outline-none focus:border-primary transition-colors"
                />
              </div>
              <div>
                <label className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">Accent Color</label>
                <div className="flex gap-2 mt-1">
                  {['#3B82F6', '#8B5CF6', '#10B981', '#F59E0B', '#EF4444', '#64748B'].map(c => (
                    <button
                      key={c}
                      onClick={() => setNewNodeColor(c)}
                      className={cn('w-6 h-6 rounded-full border-2 transition-transform', newNodeColor === c ? 'border-primary scale-110' : 'border-transparent')}
                      style={{ background: c }}
                    />
                  ))}
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-2 mt-5">
              <button onClick={() => setShowAddDialog(false)} className="px-3 py-1.5 rounded-lg border border-border text-xs">Cancel</button>
              <button onClick={addCustomNode} className="px-3 py-1.5 rounded-lg bg-primary text-primary-foreground text-xs font-semibold">Add Node</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
