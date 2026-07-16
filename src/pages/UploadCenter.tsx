import { useState, useCallback, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useDropzone } from 'react-dropzone'
import { cn } from '@/lib/utils'
import { useDocuments } from '@/context/DocumentContext'
import { mockProcessingSteps } from '@/data/mockData'
import {
  Upload, FileText, CheckCircle2, Loader2, CloudUpload, File,
  Clock, ArrowRight, Sparkles,
} from 'lucide-react'
import { toast } from 'sonner'

type UploadState = 'idle' | 'uploading' | 'processing' | 'complete'

export default function UploadCenter() {
  const navigate = useNavigate()
  const { loadDocument, availableDocuments, activeDocId, activeProject, addDocumentToProject, allDocuments } = useDocuments()
  const [uploadState, setUploadState] = useState<UploadState>('idle')
  const [uploadProgress, setUploadProgress] = useState(0)
  const [currentStep, setCurrentStep] = useState(-1)
  const [completedSteps, setCompletedSteps] = useState<number[]>([])
  const [fileName, setFileName] = useState('')
  const [targetDocId, setTargetDocId] = useState('epwms-brd')

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length === 0) return
    const file = acceptedFiles[0]
    setFileName(file.name)
    
    // Choose a different document than the active one to simulate change
    const others = availableDocuments.filter(d => d.id !== activeDocId)
    const nextDoc = others.length > 0 ? others[Math.floor(Math.random() * others.length)] : availableDocuments[0]
    setTargetDocId(nextDoc.id)

    setUploadState('uploading')
    setUploadProgress(0)
    setCurrentStep(-1)
    setCompletedSteps([])
    toast.info(`Uploading ${file.name}...`)
  }, [activeDocId, availableDocuments])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
    },
    multiple: false,
    disabled: uploadState !== 'idle',
  })

  // Simulate upload progress
  useEffect(() => {
    if (uploadState !== 'uploading') return
    const interval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval)
          setUploadState('processing')
          return 100
        }
        return prev + Math.random() * 20 + 10
      })
    }, 150)
    return () => clearInterval(interval)
  }, [uploadState])

  // Simulate processing steps
  useEffect(() => {
    if (uploadState !== 'processing') return
    let stepIndex = 0
    const runStep = () => {
      if (stepIndex >= mockProcessingSteps.length) {
        // Load the new document in context
        // Add document to project if not already there, then load
        addDocumentToProject(activeProject.id, targetDocId)
        loadDocument(targetDocId)
        setUploadState('complete')
        toast.success('Document analysis complete!')
        return
      }
      setCurrentStep(stepIndex)
      const timeout = setTimeout(() => {
        setCompletedSteps(prev => [...prev, stepIndex])
        stepIndex++
        runStep()
      }, 300) // speed up simulation slightly for better UX
      return () => clearTimeout(timeout)
    }
    runStep()
  }, [uploadState, targetDocId, loadDocument])

  const reset = () => {
    setUploadState('idle')
    setUploadProgress(0)
    setCurrentStep(-1)
    setCompletedSteps([])
    setFileName('')
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold">Upload Document</h1>
        <p className="text-sm text-muted-foreground mt-1">Upload BRD, HLRD, FRD, RFP, or SRS documents for AI analysis</p>
      </div>

      {/* Upload Area */}
      <div className="bg-card rounded-xl border border-border overflow-hidden">
        {uploadState === 'idle' && (
          <div
            {...getRootProps()}
            className={cn(
              'p-12 flex flex-col items-center justify-center cursor-pointer transition-all duration-300 border-2 border-dashed rounded-xl m-4',
              isDragActive
                ? 'border-primary bg-primary/5 scale-[1.01]'
                : 'border-border hover:border-primary/40 hover:bg-muted/30'
            )}
          >
            <input {...getInputProps()} />
            <div className={cn(
              'w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-4 transition-transform',
              isDragActive && 'scale-110 animate-pulse-glow'
            )}>
              <CloudUpload className="w-8 h-8 text-primary" />
            </div>
            <h3 className="text-lg font-semibold mb-1">
              {isDragActive ? 'Drop your document here' : 'Drag & drop your document'}
            </h3>
            <p className="text-sm text-muted-foreground mb-4">or click to browse files</p>
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1.5 text-xs text-muted-foreground px-3 py-1.5 rounded-full bg-muted/50">
                <FileText className="w-3.5 h-3.5" /> PDF
              </span>
              <span className="flex items-center gap-1.5 text-xs text-muted-foreground px-3 py-1.5 rounded-full bg-muted/50">
                <File className="w-3.5 h-3.5" /> DOCX
              </span>
            </div>
            <p className="text-[10px] text-muted-foreground/60 mt-3">Maximum file size: 50 MB</p>
          </div>
        )}

        {uploadState === 'uploading' && (
          <div className="p-12 flex flex-col items-center">
            <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mb-4">
              <Loader2 className="w-7 h-7 text-primary animate-spin" />
            </div>
            <h3 className="text-lg font-semibold mb-1">Uploading Document</h3>
            <p className="text-sm text-muted-foreground mb-4">{fileName}</p>
            <div className="w-full max-w-md">
              <div className="flex justify-between text-xs text-muted-foreground mb-1.5">
                <span>Progress</span>
                <span>{Math.min(Math.round(uploadProgress), 100)}%</span>
              </div>
              <div className="h-2.5 bg-muted rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-primary to-blue-400 rounded-full transition-all duration-300"
                  style={{ width: `${Math.min(uploadProgress, 100)}%` }}
                />
              </div>
            </div>
          </div>
        )}

        {uploadState === 'processing' && (
          <div className="p-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-primary animate-pulse" />
              </div>
              <div>
                <h3 className="text-lg font-semibold">AI Processing</h3>
                <p className="text-xs text-muted-foreground">{fileName}</p>
              </div>
            </div>
            <div className="space-y-2 max-w-xl mx-auto">
              {mockProcessingSteps.map((step, i) => {
                const isCompleted = completedSteps.includes(i)
                const isCurrent = currentStep === i && !isCompleted
                const isPending = i > currentStep
                return (
                  <div
                    key={i}
                    className={cn(
                      'flex items-center gap-3 px-4 py-2.5 rounded-lg transition-all duration-500',
                      isCompleted && 'bg-emerald-500/5',
                      isCurrent && 'bg-primary/5',
                      isPending && 'opacity-40'
                    )}
                  >
                    {isCompleted ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-500 flex-shrink-0" />
                    ) : isCurrent ? (
                      <Loader2 className="w-5 h-5 text-primary animate-spin flex-shrink-0" />
                    ) : (
                      <div className="w-5 h-5 rounded-full border-2 border-border flex-shrink-0" />
                    )}
                    <span className={cn(
                      'text-sm',
                      isCompleted && 'text-emerald-600 font-medium',
                      isCurrent && 'text-primary font-medium',
                      isPending && 'text-muted-foreground'
                    )}>
                      {step.label}
                    </span>
                    {isCurrent && (
                      <div className="ml-auto flex gap-0.5">
                        <div className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce" style={{ animationDelay: '0ms' }} />
                        <div className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce" style={{ animationDelay: '150ms' }} />
                        <div className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce" style={{ animationDelay: '300ms' }} />
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
            <div className="mt-4">
              <div className="h-1.5 bg-muted rounded-full overflow-hidden max-w-xl mx-auto">
                <div
                  className="h-full bg-gradient-to-r from-primary to-emerald-400 rounded-full transition-all duration-500"
                  style={{ width: `${(completedSteps.length / mockProcessingSteps.length) * 100}%` }}
                />
              </div>
            </div>
          </div>
        )}

        {uploadState === 'complete' && (
          <div className="p-12 flex flex-col items-center animate-scale-in">
            <div className="w-16 h-16 rounded-full bg-emerald-500/10 flex items-center justify-center mb-4">
              <CheckCircle2 className="w-10 h-10 text-emerald-500" />
            </div>
            <h3 className="text-xl font-bold mb-1">Analysis Complete!</h3>
            <p className="text-sm text-muted-foreground mb-6">{fileName} processed successfully</p>
            <div className="flex gap-3">
              <button
                onClick={() => navigate('/requirements')}
                className="flex items-center gap-2 px-5 py-2.5 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:opacity-90 transition-opacity"
              >
                View Results <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={reset}
                className="flex items-center gap-2 px-5 py-2.5 border border-border rounded-lg text-sm font-medium hover:bg-muted transition-colors"
              >
                Upload Another
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Available Documents / Simulator Toggles */}
      <div className="bg-card rounded-xl border border-border p-5">
        <h3 className="text-sm font-semibold mb-3">AI Document Simulator</h3>
        <p className="text-xs text-muted-foreground mb-4">Click a document to simulate importing it into the active project and observe how requirements, flows, architectures, databases, and reports dynamically adapt.</p>
        <div className="flex gap-3">
          {allDocuments.map(doc => {
            const inProject = activeProject.documents.includes(doc.id)
            return (
              <button
                key={doc.id}
                onClick={() => { 
                  addDocumentToProject(activeProject.id, doc.id)
                  loadDocument(doc.id)
                  toast.success(inProject ? `Loaded simulated ${doc.name}` : `Imported & Loaded ${doc.name}`) 
                }}
                className={cn(
                  'px-4 py-2.5 rounded-lg text-xs font-medium border transition-all text-left flex-1',
                  activeDocId === doc.id
                    ? 'border-primary bg-primary/5 text-primary'
                    : 'border-border hover:bg-muted/50',
                  !inProject && 'opacity-65 hover:opacity-100 border-dashed'
                )}
              >
                <div className="font-semibold flex items-center justify-between">
                  <span className="truncate pr-1">{doc.name}</span>
                  {!inProject && <span className="text-[8px] bg-primary/20 text-primary px-1.5 rounded flex-shrink-0">Add</span>}
                </div>
                <div className="text-[10px] text-muted-foreground mt-0.5">{doc.type} Profile</div>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
