import React, { createContext, useContext, useState, useEffect, useMemo } from 'react'
import type { DocumentData, FlowNode, FlowEdge, ArchNode, ArchEdge, DBEntity, Project } from '../data/types'
import epwmsBrd from '../data/documents/epwms-brd'
import crmFrd from '../data/documents/crm-frd'
import ecommerceSrs from '../data/documents/ecommerce-srs'
import { generateArchitectureForStack, generateDatabaseForType, generateReportForProject } from '../lib/architectureGenerator'

interface HistoryState {
  businessFlow: { nodes: FlowNode[]; edges: FlowEdge[] }
  architecture: { nodes: ArchNode[]; edges: ArchEdge[] }
}

interface DocumentContextType {
  // Projects state
  projects: Project[]
  activeProjectId: string
  activeProject: Project
  createProject: (name: string, description: string, documentIds: string[]) => void
  resetContext: () => void
  selectProject: (projectId: string) => void
  updateProjectTechStack: (projectId: string, stack: string) => void
  updateProjectTechStackDetails: (projectId: string, details: Project['techStackDetails']) => void
  updateProjectDatabase: (projectId: string, db: string) => void
  addDocumentToProject: (projectId: string, docId: string) => void

  // Active document in project
  activeDocId: string
  loadDocument: (docId: string) => void
  availableDocuments: { id: string; name: string; type: string }[]
  allDocuments: { id: string; name: string; type: string }[]

  // Aggregated data for active project
  documentData: DocumentData
  isLoaded: boolean

  // State modification (saves to active project)
  updateBusinessFlow: (nodes: FlowNode[], edges: FlowEdge[]) => void
  updateArchitecture: (nodes: ArchNode[], edges: ArchEdge[]) => void
  updateDatabaseEntities: (entities: DBEntity[]) => void
  
  // History controls
  undo: () => void
  redo: () => void
  canUndo: boolean
  canRedo: boolean
}

const DocumentContext = createContext<DocumentContextType | undefined>(undefined)

const docMap: Record<string, DocumentData> = {
  'epwms-brd': epwmsBrd,
  'crm-frd': crmFrd,
  'ecommerce-srs': ecommerceSrs,
}

const initialProjects: Project[] = [
  {
    id: 'project-1',
    name: 'Workforce Performance Suite (EPWMS)',
    description: 'Enterprise Employee Performance & CRM Integration Project',
    createdAt: new Date('2026-07-08T10:30:00').toISOString(),
    documents: ['epwms-brd', 'crm-frd'],
    selectedTechStack: 'React + .NET + Azure SQL',
    selectedDatabase: 'SQL Server',
    isStackConfirmed: true,
    techStackDetails: {
      frontend: 'React 18 + TypeScript',
      backend: '.NET 8 / C#',
      database: 'SQL Server',
      authentication: 'Azure AD B2C',
      cloudPlatform: 'Azure',
      storage: 'Azure Blob Storage',
      messaging: 'Azure Service Bus',
      aiServices: 'Azure OpenAI',
      monitoring: 'Azure Monitor'
    }
  },
  {
    id: 'project-2',
    name: 'Global E-Commerce Platform',
    description: 'High-Scale Global B2C E-Commerce System',
    createdAt: new Date('2026-07-04T11:20:00').toISOString(),
    documents: ['ecommerce-srs'],
    selectedTechStack: 'Angular + Spring Boot + MongoDB',
    selectedDatabase: 'MongoDB',
    isStackConfirmed: true,
    techStackDetails: {
      frontend: 'Angular 17 + TypeScript',
      backend: 'Java Spring Boot 3',
      database: 'MongoDB',
      authentication: 'Spring Security OAuth2',
      cloudPlatform: 'AWS',
      storage: 'AWS S3',
      messaging: 'Apache Kafka',
      aiServices: 'OpenAI API',
      monitoring: 'Prometheus + Grafana'
    }
  }
]

export const DocumentProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [projects, setProjects] = useState<Project[]>(initialProjects)
  const [activeProjectId, setActiveProjectId] = useState<string>('project-1')
  const [isLoaded, setIsLoaded] = useState(true)

  // Undo/Redo history tracking
  const [undoStack, setUndoStack] = useState<HistoryState[]>([])
  const [redoStack, setRedoStack] = useState<HistoryState[]>([])

  const activeProject = useMemo(() => {
    return projects.find(p => p.id === activeProjectId) || projects[0]
  }, [projects, activeProjectId])

  // Active doc within the project
  const [activeDocId, setActiveDocId] = useState<string>('')

  useEffect(() => {
    if (activeProject.documents.length > 0) {
      setActiveDocId(activeProject.documents[0])
    } else {
      setActiveDocId('')
    }
    setUndoStack([])
    setRedoStack([])
  }, [activeProjectId])

  const allDocuments = useMemo(() => {
    return Object.values(docMap).map(doc => ({
      id: doc.documentInfo.id,
      name: doc.documentInfo.name,
      type: doc.documentInfo.type,
    }))
  }, [])

  const availableDocuments = useMemo(() => {
    return activeProject.documents.map(id => {
      const doc = docMap[id]
      return {
        id,
        name: doc?.documentInfo.name || id,
        type: doc?.documentInfo.type || 'BRD'
      }
    })
  }, [activeProject])

  // Aggregate project data across its documents
  const documentData = useMemo<DocumentData>(() => {
    const docs = activeProject.documents.map(id => docMap[id]).filter(Boolean)
    
    if (docs.length === 0) {
      // Empty mock structure if no documents exist in project
      return {
        documentInfo: { id: activeProject.id, name: activeProject.name, type: 'BRD', pages: 0, confidence: 100, size: '0 MB', uploadedAt: activeProject.createdAt },
        requirements: { actors: [], modules: [], functional: [], nonFunctional: [], businessRules: [], assumptions: [], constraints: [], externalSystems: [], risks: [] },
        businessFlow: { nodes: [], edges: [] },
        architecture: { nodes: [], edges: [], recommendations: [], techStack: [], validations: [], healthMetrics: [], versions: [] },
        database: { entities: [] },
        reports: { sections: [] }
      }
    }

    // 1. Merge Document Infos
    const totalPages = docs.reduce((sum, d) => sum + d.documentInfo.pages, 0)
    const avgConfidence = Math.round(docs.reduce((sum, d) => sum + d.documentInfo.confidence, 0) / docs.length)
    const totalSize = docs.reduce((sum, d) => sum + parseFloat(d.documentInfo.size), 0).toFixed(1)

    const docInfo = {
      id: activeProject.id,
      name: activeProject.name,
      type: docs.map(d => d.documentInfo.type).join(' + ') as any,
      pages: totalPages,
      confidence: avgConfidence,
      size: `${totalSize} MB`,
      uploadedAt: activeProject.createdAt
    }

    // 2. Merge Requirements Details
    // Unique list helpers
    const uniqueById = <T extends { id: string }>(arr: T[]): T[] => {
      const seen = new Set<string>()
      return arr.filter(item => {
        if (seen.has(item.id)) return false
        seen.add(item.id)
        return true
      })
    }

    const uniqueByName = <T extends { name: string }>(arr: T[]): T[] => {
      const seen = new Set<string>()
      return arr.filter(item => {
        if (seen.has(item.name.toLowerCase())) return false
        seen.add(item.name.toLowerCase())
        return true
      })
    }

    const actors = uniqueById(docs.flatMap(d => d.requirements.actors))
    const modules = uniqueByName(docs.flatMap(d => d.requirements.modules))
    const functional = docs.flatMap(d => d.requirements.functional)
    const nonFunctional = docs.flatMap(d => d.requirements.nonFunctional)
    const businessRules = docs.flatMap(d => d.requirements.businessRules)
    const assumptions = docs.flatMap(d => d.requirements.assumptions)
    const constraints = docs.flatMap(d => d.requirements.constraints)
    const externalSystems = uniqueByName(docs.flatMap(d => d.requirements.externalSystems))
    const risks = docs.flatMap(d => d.requirements.risks)

    // 3. Merge Business Flows
    let businessFlow = activeProject.customBusinessFlow
    if (!businessFlow) {
      const nodes: FlowNode[] = []
      const edges: FlowEdge[] = []
      let yOffset = 0
      docs.forEach((doc) => {
        doc.businessFlow.nodes.forEach(n => {
          nodes.push({
            ...n,
            id: `${doc.documentInfo.id}_${n.id}`,
            position: { x: n.position.x, y: n.position.y + yOffset }
          })
        })
        doc.businessFlow.edges.forEach(e => {
          edges.push({
            ...e,
            id: `${doc.documentInfo.id}_${e.id}`,
            source: `${doc.documentInfo.id}_${e.source}`,
            target: `${doc.documentInfo.id}_${e.target}`
          })
        })
        yOffset += 400
      })
      businessFlow = { nodes, edges }
    }

    // 4. Merge/Generate Solution Architecture based on Tech Stack
    let architecture = activeProject.customArchitecture
    if (!architecture) {
      architecture = generateArchitectureForStack(activeProject.selectedTechStack, activeProject.techStackDetails)
    }

    // 5. Merge/Generate Database design based on database tech
    let database = activeProject.customDatabaseEntities ? { entities: activeProject.customDatabaseEntities } : undefined
    if (!database) {
      database = { entities: generateDatabaseForType(activeProject.selectedDatabase) }
    }

    // 6. Generate Executive Report
    const reports = generateReportForProject(activeProject, docs, {
      requirementsCount: functional.length + nonFunctional.length,
      modulesCount: modules.length,
      dbEntitiesCount: database.entities.length,
      techStack: activeProject.selectedTechStack,
      database: activeProject.selectedDatabase
    })

    return {
      documentInfo: docInfo,
      requirements: { actors, modules, functional, nonFunctional, businessRules, assumptions, constraints, externalSystems, risks },
      businessFlow,
      architecture,
      database,
      reports
    }
  }, [activeProject])

  const selectProject = (projectId: string) => {
    setIsLoaded(false)
    setTimeout(() => {
      setActiveProjectId(projectId)
      setIsLoaded(true)
    }, 200)
  }

  const createProject = (name: string, description: string, documentIds: string[]) => {
    const newProj: Project = {
      id: `project-${Date.now()}`,
      name,
      description,
      createdAt: new Date().toISOString(),
      documents: documentIds,
      selectedTechStack: '',
      selectedDatabase: 'SQL Server',
      isStackConfirmed: false
    }
    setProjects(prev => [...prev, newProj])
    setActiveProjectId(newProj.id)
  }

  const resetContext = () => {
    setActiveProjectId('epwms-core')
    localStorage.removeItem('copilot_active_project_id')
  }

  const updateProjectTechStack = (projectId: string, stack: string) => {
    // Map stack option to database technology
    let db = 'SQL Server'
    if (stack.includes('FastAPI')) db = 'PostgreSQL'
    if (stack.includes('Spring Boot')) db = 'MongoDB'

    setProjects(prev => prev.map(p => {
      if (p.id === projectId) {
        return {
          ...p,
          selectedTechStack: stack,
          selectedDatabase: db,
          isStackConfirmed: true,
          // Reset custom edits so they regenerate under the new stack
          customArchitecture: undefined,
          customDatabaseEntities: undefined
        }
      }
      return p
    }))
  }

  const updateProjectTechStackDetails = (projectId: string, details: Project['techStackDetails']) => {
    setProjects(prev => prev.map(p => {
      if (p.id === projectId) {
        const stackSummary = `${details?.frontend || 'React'} + ${details?.backend || '.NET'} + ${details?.database || 'SQL Server'}`
        return {
          ...p,
          techStackDetails: details,
          selectedTechStack: stackSummary,
          selectedDatabase: details?.database || p.selectedDatabase,
          isStackConfirmed: true,
          // Reset custom edits so they regenerate under the new stack
          customArchitecture: undefined,
          customDatabaseEntities: undefined
        }
      }
      return p
    }))
  }

  const updateProjectDatabase = (projectId: string, db: string) => {
    setProjects(prev => prev.map(p => {
      if (p.id === projectId) {
        return {
          ...p,
          selectedDatabase: db,
          // Reset custom database so it regenerates
          customDatabaseEntities: undefined
        }
      }
      return p
    }))
  }

  const addDocumentToProject = (projectId: string, docId: string) => {
    setProjects(prev => prev.map(p => {
      if (p.id === projectId) {
        if (p.documents.includes(docId)) return p
        return {
          ...p,
          documents: [...p.documents, docId]
        }
      }
      return p
    }))
  }

  const loadDocument = (docId: string) => {
    setIsLoaded(false)
    setTimeout(() => {
      setActiveDocId(docId)
      setIsLoaded(true)
    }, 200)
  }

  // History tracking for custom saves
  const pushStateToHistory = (currentNodes: FlowNode[] | ArchNode[], currentEdges: FlowEdge[] | ArchEdge[], type: 'businessFlow' | 'architecture') => {
    const currentState: HistoryState = {
      businessFlow: {
        nodes: type === 'businessFlow' ? (currentNodes as FlowNode[]) : documentData.businessFlow.nodes,
        edges: type === 'businessFlow' ? (currentEdges as FlowEdge[]) : documentData.businessFlow.edges,
      },
      architecture: {
        nodes: type === 'architecture' ? (currentNodes as ArchNode[]) : documentData.architecture.nodes,
        edges: type === 'architecture' ? (currentEdges as ArchEdge[]) : documentData.architecture.edges,
      },
    }

    setUndoStack(prev => [...prev, JSON.parse(JSON.stringify(currentState))])
    setRedoStack([])
  }

  const updateBusinessFlow = (nodes: FlowNode[], edges: FlowEdge[]) => {
    pushStateToHistory(documentData.businessFlow.nodes, documentData.businessFlow.edges, 'businessFlow')
    setProjects(prev => prev.map(p => {
      if (p.id === activeProjectId) {
        return {
          ...p,
          customBusinessFlow: { nodes, edges }
        }
      }
      return p
    }))
  }

  const updateArchitecture = (nodes: ArchNode[], edges: ArchEdge[]) => {
    pushStateToHistory(documentData.architecture.nodes, documentData.architecture.edges, 'architecture')
    setProjects(prev => prev.map(p => {
      if (p.id === activeProjectId) {
        const arch = p.customArchitecture || generateArchitectureForStack(p.selectedTechStack)
        return {
          ...p,
          customArchitecture: {
            ...arch,
            nodes,
            edges
          }
        }
      }
      return p
    }))
  }

  const updateDatabaseEntities = (entities: DBEntity[]) => {
    setProjects(prev => prev.map(p => {
      if (p.id === activeProjectId) {
        return {
          ...p,
          customDatabaseEntities: entities
        }
      }
      return p
    }))
  }

  const undo = () => {
    if (undoStack.length === 0) return
    const previous = undoStack[undoStack.length - 1]
    const nextUndoStack = undoStack.slice(0, -1)

    const current: HistoryState = {
      businessFlow: { nodes: documentData.businessFlow.nodes, edges: documentData.businessFlow.edges },
      architecture: { nodes: documentData.architecture.nodes, edges: documentData.architecture.edges },
    }

    setRedoStack(prev => [current, ...prev])
    setUndoStack(nextUndoStack)

    setProjects(prev => prev.map(p => {
      if (p.id === activeProjectId) {
        const arch = p.customArchitecture || generateArchitectureForStack(p.selectedTechStack)
        return {
          ...p,
          customBusinessFlow: previous.businessFlow,
          customArchitecture: {
            ...arch,
            nodes: previous.architecture.nodes,
            edges: previous.architecture.edges
          }
        }
      }
      return p
    }))
  }

  const redo = () => {
    if (redoStack.length === 0) return
    const next = redoStack[0]
    const nextRedoStack = redoStack.slice(1)

    const current: HistoryState = {
      businessFlow: { nodes: documentData.businessFlow.nodes, edges: documentData.businessFlow.edges },
      architecture: { nodes: documentData.architecture.nodes, edges: documentData.architecture.edges },
    }

    setUndoStack(prev => [...prev, current])
    setRedoStack(nextRedoStack)

    setProjects(prev => prev.map(p => {
      if (p.id === activeProjectId) {
        const arch = p.customArchitecture || generateArchitectureForStack(p.selectedTechStack)
        return {
          ...p,
          customBusinessFlow: next.businessFlow,
          customArchitecture: {
            ...arch,
            nodes: next.architecture.nodes,
            edges: next.architecture.edges
          }
        }
      }
      return p
    }))
  }

  return (
    <DocumentContext.Provider
      value={{
        projects,
        activeProjectId,
        activeProject,
        createProject,
        resetContext,
        selectProject,
        updateProjectTechStack,
        updateProjectTechStackDetails,
        updateProjectDatabase,
        addDocumentToProject,
        activeDocId,
        loadDocument,
        availableDocuments,
        allDocuments,
        documentData,
        isLoaded,
        updateBusinessFlow,
        updateArchitecture,
        updateDatabaseEntities,
        undo,
        redo,
        canUndo: undoStack.length > 0,
        canRedo: redoStack.length > 0,
      }}
    >
      {children}
    </DocumentContext.Provider>
  )
}

export const useDocuments = () => {
  const context = useContext(DocumentContext)
  if (!context) {
    throw new Error('useDocuments must be used within a DocumentProvider')
  }
  return context
}
