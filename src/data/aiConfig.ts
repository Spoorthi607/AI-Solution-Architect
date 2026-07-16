export interface ModuleModelMapping {
  requirementExtraction: string
  businessFlow: string
  architecture: string
  database: string
  reports: string
  aiChat: string
}

export interface AiConfig {
  provider: string
  defaultModel: string
  moduleModels: ModuleModelMapping
  temperature: number
  maxTokens: number
  responseFormat: 'JSON Object' | 'Markdown' | 'Structured Text' | 'Raw Text'
  apiKey?: string
  endpointUrl?: string
}

export interface ProviderDefinition {
  id: string
  name: string
  description: string
  models: string[]
  requiresEndpoint?: boolean
}

export const AI_PROVIDERS: ProviderDefinition[] = [
  {
    id: 'azure-openai',
    name: 'Azure OpenAI',
    description: 'Enterprise-grade managed OpenAI models on Microsoft Azure',
    models: ['gpt-4o', 'gpt-4o-mini', 'gpt-4-turbo', 'gpt-35-turbo'],
    requiresEndpoint: true,
  },
  {
    id: 'openai',
    name: 'OpenAI',
    description: 'Official OpenAI cloud services platform API',
    models: ['gpt-4o', 'gpt-4o-mini', 'o1-preview', 'o3-mini', 'gpt-4-turbo'],
  },
  {
    id: 'anthropic-claude',
    name: 'Anthropic Claude',
    description: 'Anthropic flagship reasoning & analysis models',
    models: ['claude-3-5-sonnet-20241022', 'claude-3-5-haiku', 'claude-3-opus'],
  },
  {
    id: 'google-gemini',
    name: 'Google Gemini',
    description: 'Google Multimodal High-Performance AI Platform',
    models: ['gemini-1.5-pro', 'gemini-1.5-flash', 'gemini-2.0-flash'],
  },
  {
    id: 'aws-bedrock',
    name: 'AWS Bedrock',
    description: 'Amazon Web Services managed foundation models platform',
    models: ['anthropic.claude-v2', 'amazon.titan-text-express-v1', 'meta.llama3-70b-instruct-v1:0'],
  },
  {
    id: 'ollama',
    name: 'Ollama',
    description: 'Self-hosted local open-weight LLMs runner',
    models: ['llama3.2', 'mistral', 'deepseek-r1:14b', 'codellama'],
    requiresEndpoint: true,
  },
  {
    id: 'azure-ai-foundry',
    name: 'Azure AI Foundry',
    description: 'Microsoft Azure unified AI developer studio platform',
    models: ['phi-3-mini-4k-instruct', 'mistral-large-2407', 'llama-3.1-405b-instruct'],
    requiresEndpoint: true,
  },
  {
    id: 'custom-endpoint',
    name: 'Custom Endpoint',
    description: 'Private or proprietary API gateway (vLLM, OpenRouter, TGI)',
    models: ['custom-llm-v1', 'llama-3-70b-custom', 'vllm-model'],
    requiresEndpoint: true,
  },
]

export const DEFAULT_AI_CONFIG: AiConfig = {
  provider: 'Azure OpenAI',
  defaultModel: 'gpt-4o',
  moduleModels: {
    requirementExtraction: 'gpt-4o',
    businessFlow: 'gpt-4o-mini',
    architecture: 'gpt-4o',
    database: 'gpt-4o',
    reports: 'gpt-4o',
    aiChat: 'gpt-4o-mini',
  },
  temperature: 0.7,
  maxTokens: 4096,
  responseFormat: 'JSON Object',
  endpointUrl: 'https://acme-openai.openai.azure.com/',
  apiKey: '••••••••••••••••••••••••••••••••',
}

export const MODULE_LABEL_MAP: Record<keyof ModuleModelMapping, string> = {
  requirementExtraction: 'Requirement Extraction',
  businessFlow: 'Business Flow Generation',
  architecture: 'Solution Architecture Generation',
  database: 'Database Design Generation',
  reports: 'Report Generation',
  aiChat: 'AI Chat',
}
