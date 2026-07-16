import { useState, useEffect, useMemo } from 'react'
import { cn } from '@/lib/utils'
import { useDocuments } from '@/context/DocumentContext'
import type { DBEntity } from '@/data/types'
import mermaid from 'mermaid'
import {
  Database, Table2, KeyRound, Link2, Hash, RefreshCw,
  GitBranch, Code2, Layers, AlertCircle, FileJson, Share2
} from 'lucide-react'
import { toast } from 'sonner'

export default function DatabaseDesign() {
  const { documentData, activeProject, updateProjectDatabase } = useDocuments()
  const entities = documentData.database.entities
  const dbTech = activeProject.selectedDatabase

  const [selectedEntity, setSelectedEntity] = useState<DBEntity | null>(entities[0] || null)
  const [svgContent, setSvgContent] = useState('')
  const [isRendering, setIsRendering] = useState(true)

  // Sync selectedEntity when document changes or entities rebuild
  useEffect(() => {
    if (entities.length > 0) {
      setSelectedEntity(entities[0])
    } else {
      setSelectedEntity(null)
    }
  }, [entities])

  const totalFields = entities.reduce((a, e) => a + e.fields.length, 0)
  const totalPKs = entities.reduce((a, e) => a + e.fields.filter(f => f.pk).length, 0)
  const totalFKs = entities.reduce((a, e) => a + e.fields.filter(f => f.fk).length, 0)

  // 1. Relational ER Diagram syntax
  const erMermaidSyntax = useMemo(() => {
    let syntax = 'erDiagram\n'
    entities.forEach(ent => {
      // Mermaid requires simple alphanumeric names for syntax matching
      const safeName = ent.name.replace(/\s+/g, '')
      syntax += `    ${safeName} {\n`
      ent.fields.forEach(f => {
        const typeStr = f.type.replace(/[\(\),]/g, '_') // sanitize for mermaid
        const pkfk = f.pk ? 'PK' : f.fk ? 'FK' : ''
        syntax += `        ${typeStr} ${f.name} ${pkfk}\n`
      })
      syntax += '    }\n'
    })

    // Extract relationships
    entities.forEach(ent => {
      const safeName = ent.name.replace(/\s+/g, '')
      ent.fields.forEach(f => {
        if (f.fk) {
          const parts = f.fk.split('.')
          if (parts.length >= 2) {
            const targetTable = parts[0].replace(/\s+/g, '')
            syntax += `    ${safeName} }o--|| ${targetTable} : "references"\n`
          }
        }
      })
    })
    return syntax
  }, [entities])

  // 2. Graph Node Relationship syntax
  const graphMermaidSyntax = useMemo(() => {
    return `graph LR
      Employee((Employee Node))
      Department((Department Node))
      Goal((Goal Node))
      LeaveRequest((LeaveRequest Node))
      
      Employee -- REPORTS_TO --> Employee
      Employee -- BELONGS_TO --> Department
      Employee -- HAS_GOAL --> Goal
      Employee -- SUBMITTED --> LeaveRequest
      
      classDef default fill:#10B98110,stroke:#10B981,stroke-width:2px,color:#10B981;
      classDef node fill:#3B82F610,stroke:#3B82F6,stroke-width:2px,color:#3B82F6;
      class Employee node;
      class Goal node;
      class LeaveRequest node;
    `
  }, [])

  // Render Mermaid SVG
  useEffect(() => {
    if (entities.length === 0) return
    const renderDiagram = async () => {
      setIsRendering(true)
      try {
        mermaid.initialize({
          startOnLoad: false,
          theme: 'base',
          themeVariables: {
            primaryColor: '#3B82F6',
            lineColor: '#94A3B8',
            fontSize: '11px',
            fontFamily: 'Inter, sans-serif',
          },
        })
        
        const isGraph = dbTech === 'Neo4j'
        const syntax = isGraph ? graphMermaidSyntax : erMermaidSyntax
        
        const { svg } = await mermaid.render('mermaid-dynamic-' + Date.now(), syntax)
        setSvgContent(svg)
      } catch (e) {
        console.error('Mermaid render error:', e)
      }
      setIsRendering(false)
    }
    renderDiagram()
  }, [erMermaidSyntax, graphMermaidSyntax, entities, dbTech])

  // Document Model JSON mock samples
  const documentMockJSON: Record<string, string> = {
    employees: `{
  "_id": "64b0f9c2a3f01c2b5d4e6a81",
  "firstName": "Sarah",
  "lastName": "Mitchell",
  "email": "sarah.mitchell@company.com",
  "designation": "Senior Solution Architect",
  "department": {
    "id": "64b0f9c2a3f01c2b5d4e6a82",
    "name": "Engineering"
  },
  "managerId": "64b0f9c2a3f01c2b5d4e6a83",
  "skills": ["React", ".NET", "Azure SQL", "FastAPI"],
  "joinDate": "2023-03-15T00:00:00.000Z",
  "status": "active",
  "location": "San Francisco, CA"
}`,
    departments: `{
  "_id": "64b0f9c2a3f01c2b5d4e6a82",
  "name": "Engineering",
  "costCenter": "CC-ENG-901",
  "headEmployee": {
    "id": "64b0f9c2a3f01c2b5d4e6a83",
    "name": "David Chen"
  }
}`,
    reviews: `{
  "_id": "64b0f9c2a3f01c2b5d4e6a84",
  "employeeId": "64b0f9c2a3f01c2b5d4e6a81",
  "reviewCycle": "Q2-2026",
  "overallRating": 4.85,
  "status": "submitted",
  "feedbackList": [
    { 
      "reviewerId": "64b0f9c2a3f01c2b5d4e6a83", 
      "comment": "Strong client interface leadership." 
    },
    { 
      "reviewerId": "64b0f9c2a3f01c2b5d4e6a85", 
      "comment": "Outstanding technical guidance." 
    }
  ]
}`,
    goals: `{
  "_id": "64b0f9c2a3f01c2b5d4e6a85",
  "employeeId": "64b0f9c2a3f01c2b5d4e6a81",
  "title": "Migrate to Microservices Architecture",
  "progress": 75,
  "keyResults": [
    { "krId": "kr1", "title": "Deploy API Gateway Gateway", "completed": true },
    { "krId": "kr2", "title": "Configure Auth Service B2C", "completed": true },
    { "krId": "kr3", "title": "Setup Redis Cluster", "completed": false }
  ]
}`
  }

  const cassandraMockCQL: Record<string, string> = {
    employees_by_department: `CREATE KEYSPACE IF NOT EXISTS epwms WITH replication = {
  'class': 'SimpleStrategy',
  'replication_factor': 3
};

CREATE TABLE epwms.employees_by_department (
    department_id uuid,
    employee_id uuid,
    first_name text,
    last_name text,
    email text,
    designation text,
    PRIMARY KEY (department_id, employee_id)
) WITH CLUSTERING ORDER BY (employee_id ASC);`,
    reviews_by_employee_year: `CREATE TABLE epwms.reviews_by_employee_year (
    employee_id uuid,
    review_year int,
    review_id uuid,
    reviewer_id uuid,
    rating decimal,
    status text,
    PRIMARY KEY (employee_id, review_year, review_id)
) WITH CLUSTERING ORDER BY (review_year DESC, review_id ASC);`,
    goals_by_status: `CREATE TABLE epwms.goals_by_status (
    status text,
    goal_id uuid,
    employee_id uuid,
    title text,
    progress int,
    PRIMARY KEY (status, goal_id)
) WITH CLUSTERING ORDER BY (goal_id ASC);`
  }

  const redisMockCLI: Record<string, string> = {
    'user:session:<session_id>': `redis-cli> KEYS user:session:*
1) "user:session:64b0f9c2a3"
2) "user:session:98f82a10bc"

redis-cli> TYPE user:session:64b0f9c2a3
hash

redis-cli> HGETALL user:session:64b0f9c2a3
1) "userId"
2) "employee_102"
3) "role"
4) "Solution Architect"
5) "createdAt"
6) "2026-07-14T01:52:31Z"

redis-cli> TTL user:session:64b0f9c2a3
(integer) 3412`,
    'dept:employees:<dept_id>': `redis-cli> KEYS dept:employees:*
1) "dept:employees:eng-dept"
2) "dept:employees:hr-dept"

redis-cli> TYPE dept:employees:eng-dept
set

redis-cli> SMEMBERS dept:employees:eng-dept
1) "employee_101"
2) "employee_102"
3) "employee_105"
4) "employee_110"

redis-cli> SCARD dept:employees:eng-dept
(integer) 4`,
    'performance:review:cache:<review_id>': `redis-cli> KEYS performance:review:cache:*
1) "performance:review:cache:rev-302"
2) "performance:review:cache:rev-305"

redis-cli> TYPE performance:review:cache:rev-302
string

redis-cli> GET performance:review:cache:rev-302
"{\\"reviewId\\":\\"rev-302\\",\\"employeeId\\":\\"e-105\\",\\"rating\\":4.5,\\"reviewer\\":\\"e-101\\",\\"status\\":\\"approved\\"}"

redis-cli> TTL performance:review:cache:rev-302
(integer) 6842`,
    'notification:queue': `redis-cli> TYPE notification:queue
list

redis-cli> LLEN notification:queue
(integer) 3

redis-cli> LRANGE notification:queue 0 -1
1) "{\\"email\\":\\"alice@company.com\\",\\"subject\\":\\"Review Submitted\\"}"
2) "{\\"email\\":\\"bob@company.com\\",\\"subject\\":\\"Pending Goal Update\\"}"
3) "{\\"email\\":\\"charlie@company.com\\",\\"subject\\":\\"Leave Request Approved\\"}"`
  }

  const dynamoMockJSON: Record<string, string> = {
    employees_table: `{
  "TableName": "employees_table",
  "KeySchema": [
    { "AttributeName": "PK", "KeyType": "HASH" },
    { "AttributeName": "SK", "KeyType": "RANGE" }
  ],
  "AttributeDefinitions": [
    { "AttributeName": "PK", "AttributeType": "S" },
    { "AttributeName": "SK", "AttributeType": "S" }
  ],
  "Item": {
    "PK": {"S": "DEPARTMENT#eng-dept"},
    "SK": {"S": "EMPLOYEE#emp-64b0f9"},
    "email": {"S": "sarah.mitchell@company.com"},
    "firstName": {"S": "Sarah"},
    "lastName": {"S": "Mitchell"},
    "designation": {"S": "Senior Solution Architect"},
    "status": {"S": "active"},
    "location": {"S": "San Francisco, CA"}
  }
}`,
    reviews_table: `{
  "TableName": "reviews_table",
  "KeySchema": [
    { "AttributeName": "PK", "KeyType": "HASH" },
    { "AttributeName": "SK", "KeyType": "RANGE" }
  ],
  "AttributeDefinitions": [
    { "AttributeName": "PK", "AttributeType": "S" },
    { "AttributeName": "SK", "AttributeType": "S" }
  ],
  "Item": {
    "PK": {"S": "EMPLOYEE#emp-64b0f9"},
    "SK": {"S": "REVIEW#rev-64b0f9"},
    "overallRating": {"N": "4.85"},
    "status": {"S": "submitted"},
    "reviewCycle": {"S": "Q2-2026"}
  }
}`,
    goals_table: `{
  "TableName": "goals_table",
  "KeySchema": [
    { "AttributeName": "PK", "KeyType": "HASH" },
    { "AttributeName": "SK", "KeyType": "RANGE" }
  ],
  "AttributeDefinitions": [
    { "AttributeName": "PK", "AttributeType": "S" },
    { "AttributeName": "SK", "AttributeType": "S" }
  ],
  "Item": {
    "PK": {"S": "EMPLOYEE#emp-64b0f9"},
    "SK": {"S": "GOAL#goal-64b0f9"},
    "title": {"S": "Migrate to Microservices Architecture"},
    "progress": {"N": "75"}
  }
}`
  }

  const normalizedDb = dbTech?.toLowerCase() || ''
  const isDocument = normalizedDb.includes('mongo') || normalizedDb.includes('cosmos') || normalizedDb.includes('document')
  const isGraph = normalizedDb.includes('neo4j') || normalizedDb.includes('graph')
  const isWideColumn = normalizedDb.includes('cassandra') || normalizedDb.includes('column') || normalizedDb.includes('wide')
  const isKeyValue = normalizedDb.includes('redis') || normalizedDb.includes('key') || normalizedDb.includes('val')
  const isDynamo = normalizedDb.includes('dynamo')
  const isRelational = !isDocument && !isGraph && !isWideColumn && !isKeyValue && !isDynamo

  return (
    <div className="space-y-6 animate-fade-in text-foreground">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Database Design</h1>
          <p className="text-sm text-muted-foreground mt-1">AI-generated data model aligned with your technical stack</p>
        </div>
        
        {/* Database Technology Selector */}
        <div className="flex items-center gap-3">
          <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Database Tech:</label>
          <select
            value={dbTech}
            onChange={(e) => {
              updateProjectDatabase(activeProject.id, e.target.value)
              toast.success(`Database technology updated to ${e.target.value}`)
            }}
            className="px-3 py-2 rounded-lg border border-border bg-card text-xs font-semibold outline-none focus:border-primary transition-colors cursor-pointer"
          >
            <optgroup label="Relational (SQL)">
              <option value="SQL Server">Microsoft SQL Server</option>
              <option value="PostgreSQL">PostgreSQL</option>
              <option value="MySQL">MySQL</option>
              <option value="Oracle">Oracle Database</option>
              <option value="MariaDB">MariaDB</option>
            </optgroup>
            <optgroup label="NoSQL (Document / Key-Value)">
              <option value="MongoDB">MongoDB</option>
              <option value="Cosmos DB">Azure Cosmos DB</option>
              <option value="DynamoDB">Amazon DynamoDB</option>
            </optgroup>
            <optgroup label="NoSQL (Graph DB)">
              <option value="Neo4j">Neo4j Graph Database</option>
            </optgroup>
            <optgroup label="NoSQL (Wide-Column)">
              <option value="Cassandra">Apache Cassandra</option>
            </optgroup>
            <optgroup label="NoSQL (Key-Value Cache)">
              <option value="Redis">Redis Cache/Store</option>
            </optgroup>
          </select>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {[
          { label: isDocument ? 'Collections' : isGraph ? 'Nodes Map' : isWideColumn ? 'Column Families' : isKeyValue ? 'Key Patterns' : isDynamo ? 'DynamoDB Tables' : 'Entities', value: entities.length, icon: Table2, color: 'text-blue-500 bg-blue-500/10' },
          { label: isGraph ? 'Node Properties' : isKeyValue ? 'Hash Fields' : isDynamo ? 'Attributes Mapped' : 'Total Fields', value: totalFields, icon: Hash, color: 'text-emerald-500 bg-emerald-500/10' },
          { label: isGraph ? 'Edges Mapped' : isKeyValue ? 'List Elements' : isDynamo ? 'Key Schemas' : 'Relationships', value: isGraph ? 4 : totalFKs, icon: Link2, color: 'text-purple-500 bg-purple-500/10' },
          { label: isDocument ? 'Indexes Configured' : isGraph ? 'Unique Labels' : isKeyValue ? 'Index Keys' : isDynamo ? 'Partition/Sort Keys' : 'Primary Keys', value: isDocument ? 4 : isGraph ? 4 : totalPKs, icon: KeyRound, color: 'text-orange-500 bg-orange-500/10' },
          { label: isDocument ? 'Embedding Triggers' : isGraph ? 'Edge Attributes' : isDynamo ? 'Secondary Indexes' : 'Foreign Keys', value: isDocument ? 2 : isGraph ? 3 : totalFKs, icon: KeyRound, color: 'text-pink-500 bg-pink-500/10' },
        ].map((stat, i) => {
          const Icon = stat.icon
          return (
            <div key={i} className="bg-card rounded-xl border border-border px-4 py-3 flex items-center gap-3">
              <div className={cn('w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0', stat.color)}>
                <Icon className="w-4 h-4" />
              </div>
              <div>
                <p className="text-lg font-bold leading-tight">{stat.value}</p>
                <p className="text-[10px] text-muted-foreground mt-0.5 font-medium">{stat.label}</p>
              </div>
            </div>
          )
        })}
      </div>

      {/* Dynamic Visualizations Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        {/* Left Side: Diagram or JSON model */}
        <div className="lg:col-span-3 bg-card rounded-xl border border-border overflow-hidden flex flex-col justify-between">
          <div className="px-4 py-3.5 border-b border-border flex items-center justify-between">
            <h3 className="text-sm font-semibold flex items-center gap-2">
              {isRelational && <><Layers className="w-4 h-4 text-primary" /> Entity-Relationship Diagram</>}
              {isDocument && <><FileJson className="w-4 h-4 text-primary" /> Document Model Preview (Collection: {selectedEntity?.name})</>}
              {isDynamo && <><FileJson className="w-4 h-4 text-primary" /> DynamoDB Item Representation (Table: {selectedEntity?.name})</>}
              {isGraph && <><Share2 className="w-4 h-4 text-primary" /> Graph Network Model Map</>}
              {isWideColumn && <><Code2 className="w-4 h-4 text-primary" /> Cassandra CQL Schema Definition (Table: {selectedEntity?.name})</>}
              {isKeyValue && <><Code2 className="w-4 h-4 text-primary" /> Redis Cache CLI Lookup Simulator (Key: {selectedEntity?.name})</>}
            </h3>
            <span className="text-[10px] bg-primary/10 text-primary px-2.5 py-0.5 rounded-full font-semibold uppercase tracking-wider font-mono">
              {dbTech} View
            </span>
          </div>

          <div className="flex-1 overflow-auto min-h-[380px] p-5">
            {isDocument ? (
              // Document View (Render syntax colored JSON block)
              <div className="font-mono text-xs bg-muted/40 p-4 rounded-xl border border-border overflow-auto max-h-[380px] text-foreground leading-relaxed whitespace-pre-wrap text-left">
                {documentMockJSON[selectedEntity?.name?.toLowerCase() || 'employees'] || documentMockJSON['employees']}
              </div>
            ) : isDynamo ? (
              // DynamoDB JSON Item View
              <div className="font-mono text-xs bg-muted/40 p-4 rounded-xl border border-border overflow-auto max-h-[380px] text-foreground leading-relaxed whitespace-pre-wrap text-left">
                {dynamoMockJSON[selectedEntity?.name?.toLowerCase() || 'employees_table'] || dynamoMockJSON['employees_table']}
              </div>
            ) : isWideColumn ? (
              <div className="font-mono text-xs bg-slate-900 text-slate-100 p-5 rounded-xl border border-slate-800 overflow-auto max-h-[380px] leading-relaxed whitespace-pre-wrap text-left">
                {cassandraMockCQL[selectedEntity?.name || 'employees_by_department'] || cassandraMockCQL['employees_by_department']}
              </div>
            ) : isKeyValue ? (
              <div className="font-mono text-xs bg-black text-emerald-400 p-5 rounded-xl border border-zinc-800 overflow-auto max-h-[380px] leading-relaxed whitespace-pre-wrap text-left shadow-inner">
                {redisMockCLI[selectedEntity?.name || 'user:session:<session_id>'] || redisMockCLI['user:session:<session_id>']}
              </div>
            ) : isRendering ? (
              // Loading rendering for Mermaid SVGs
              <div className="flex flex-col items-center justify-center h-[350px] gap-3">
                <RefreshCw className="w-6 h-6 text-primary animate-spin" />
                <p className="text-sm text-muted-foreground">Rendering dynamic model...</p>
              </div>
            ) : (
              // Relational ER or Graph diagram
              <div className="flex items-center justify-center overflow-auto max-h-[350px]">
                <div className="origin-center transform scale-90"
                  dangerouslySetInnerHTML={{ __html: svgContent }} />
              </div>
            )}
          </div>
        </div>

        {/* Right Side: Entities/Collections List */}
        <div className="bg-card rounded-xl border border-border overflow-hidden">
          <div className="px-4 py-3.5 border-b border-border">
            <h3 className="text-sm font-semibold">
              {isDocument ? 'Collections' : isGraph ? 'Node Labels' : isWideColumn ? 'Column Families' : isKeyValue ? 'Key Patterns' : isDynamo ? 'DynamoDB Tables' : 'Tables'}
            </h3>
          </div>
          <div className="divide-y divide-border/60">
            {entities.map(entity => (
              <button
                key={entity.id}
                onClick={() => setSelectedEntity(entity)}
                className={cn(
                  'w-full px-4 py-3 flex items-center gap-2.5 hover:bg-muted/30 transition-all text-left',
                  selectedEntity?.id === entity.id && 'bg-primary/5 border-l-2 border-l-primary'
                )}
              >
                <Database className={cn('w-4 h-4 flex-shrink-0', selectedEntity?.id === entity.id ? 'text-primary' : 'text-muted-foreground')} />
                <div className="min-w-0">
                  <p className="text-xs font-semibold truncate text-foreground">{entity.name}</p>
                  <p className="text-[10px] text-muted-foreground mt-0.5">
                    {isGraph ? 'Edge rules configured' : isKeyValue ? 'Data structure mapped' : `${entity.fields.length} attributes/fields`}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Selected Entity / Collection / Node Detail Table */}
      {selectedEntity && (
        <div className="bg-card rounded-xl border border-border overflow-hidden">
          <div className="px-5 py-3.5 border-b border-border flex items-center gap-3">
            <Database className="w-4 h-4 text-primary" />
            <div>
              <h3 className="text-sm font-semibold text-foreground">{selectedEntity.name}</h3>
              <p className="text-[10px] text-muted-foreground mt-0.5">{selectedEntity.description}</p>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/20">
                  <th className="text-left px-5 py-2.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    {isGraph ? 'Property / Edge' : isDocument ? 'Field / Key' : isWideColumn ? 'Key Component / Column' : isKeyValue ? 'Hash Field / Value' : 'Column Name'}
                  </th>
                  <th className="text-left px-5 py-2.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Type</th>
                  <th className="text-left px-5 py-2.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    {isGraph ? 'Node Connection' : isKeyValue ? 'Key Type' : 'Index Key'}
                  </th>
                  <th className="text-left px-5 py-2.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    {isGraph ? 'Inverse Relationship' : isDocument ? 'Embedding Target' : isKeyValue ? 'Expiration TTL' : 'FK Reference'}
                  </th>
                  <th className="text-left px-5 py-2.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">{isKeyValue ? 'Persistence' : 'Nullable'}</th>
                  <th className="text-left px-5 py-2.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Description</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {selectedEntity.fields.map((field, i) => (
                  <tr key={i} className={cn('hover:bg-muted/15 transition-colors', field.pk && 'bg-blue-500/5', field.fk && 'bg-purple-500/5')}>
                    <td className="px-5 py-2.5 text-xs font-mono font-semibold text-foreground">{field.name}</td>
                    <td className="px-5 py-2.5 text-xs font-mono text-muted-foreground">{field.type}</td>
                    <td className="px-5 py-2.5">
                      {field.pk && (
                        <span className={cn('text-[9px] font-bold px-1.5 py-0.5 rounded', isGraph ? 'bg-emerald-500/10 text-emerald-600' : 'bg-blue-500/10 text-blue-600')}>
                          {isGraph ? 'ID PROPERTY' : isDocument ? 'PRIMARY KEY (_id)' : isWideColumn ? 'PARTITION KEY' : isKeyValue ? 'PRIMARY KEY' : 'PRIMARY KEY'}
                        </span>
                      )}
                      {field.fk && (
                        <span className="text-[9px] bg-purple-500/10 text-purple-600 px-1.5 py-0.5 rounded font-bold">
                          {isGraph ? 'RELATIONSHIP' : isDocument ? 'FOREIGN KEY REF' : isWideColumn ? 'CLUSTERING KEY' : 'FOREIGN KEY'}
                        </span>
                      )}
                      {!field.pk && !field.fk && <span className="text-[10px] text-muted-foreground/60">—</span>}
                    </td>
                    <td className="px-5 py-2.5 text-[11px] font-mono text-purple-500">{field.fk || '—'}</td>
                    <td className="px-5 py-2.5 text-xs text-muted-foreground">{isKeyValue ? 'N/A' : (field.nullable ? 'Yes' : 'No')}</td>
                    <td className="px-5 py-2.5 text-xs text-muted-foreground">{field.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
