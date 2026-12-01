export type LlmModelType = 'chat' | 'embedding';

export type LlmProviderId =
  | 'openai'
  | 'aws_bedrock'
  | 'azure_openai'
  | 'local_llm'
  | 'google_gemini'
  | 'anthropic'
  | 'groq'
  | 'nvidia_nim';

export interface ProviderFieldSchema {
  key: string;
  label: string;
  type: 'text' | 'password' | 'url';
  placeholder: string;
  helperText?: string;
  required?: boolean;
  chips?: string[];
  fullWidth?: boolean;
}

export interface ProviderMeta {
  id: LlmProviderId;
  name: string;
  shortLabel: string;
  accentText: string;
  accentBg: string;
  accentBorder: string;
  fields: ProviderFieldSchema[];
  chatModels: string[];
  embeddingModels: string[];
  defaultChatModel: string;
  defaultEmbeddingModel: string;
}

export interface LlmConfiguration {
  id: string;
  organization: string;
  modelType: LlmModelType;
  provider: LlmProviderId;
  name: string;
  modelName: string;
  isActive: boolean;
  credentials: Record<string, string>;
  // Chat params
  maxTokens?: number;
  temperature?: number;
  topP?: number;
  // Embedding params
  dimensions?: number;
  contextWindow?: number;
  // Common params
  timeoutSeconds: number;
  maxRetries: number;
  createdAt: string;
  updatedAt: string;
}

export const ORGANIZATIONS = [
  'Enterprise FinOps',
  'Platform & Cloud',
  'Data & AI Ops',
];

export const PROVIDER_META: Record<LlmProviderId, ProviderMeta> = {
  openai: {
    id: 'openai',
    name: 'OpenAI',
    shortLabel: 'OA',
    accentText: 'text-emerald-700 dark:text-emerald-300',
    accentBg: 'bg-emerald-50 dark:bg-emerald-950/50',
    accentBorder: 'border-emerald-200 dark:border-emerald-800/60',
    fields: [
      {
        key: 'apiKey',
        label: 'API Key',
        type: 'password',
        placeholder: 'sk-proj-...',
        helperText: 'OpenAI secret API key with model inference permissions.',
        required: true,
      },
      {
        key: 'baseUrl',
        label: 'Base URL',
        type: 'url',
        placeholder: 'https://api.openai.com/v1',
        helperText: 'Optional custom or proxy endpoint.',
        required: false,
      },
    ],
    chatModels: ['gpt-4o', 'gpt-4o-mini', 'gpt-4-turbo', 'o3-mini'],
    embeddingModels: ['text-embedding-3-small', 'text-embedding-3-large', 'text-embedding-ada-002'],
    defaultChatModel: 'gpt-4o',
    defaultEmbeddingModel: 'text-embedding-3-small',
  },
  aws_bedrock: {
    id: 'aws_bedrock',
    name: 'AWS Bedrock',
    shortLabel: 'BR',
    accentText: 'text-orange-700 dark:text-orange-300',
    accentBg: 'bg-orange-50 dark:bg-orange-950/50',
    accentBorder: 'border-orange-200 dark:border-orange-800/60',
    fields: [
      {
        key: 'accessKey',
        label: 'AWS Access Key',
        type: 'text',
        placeholder: 'AKIA...',
        helperText: 'AWS IAM access key with bedrock:InvokeModel permission.',
        required: true,
      },
      {
        key: 'secretKey',
        label: 'AWS Secret Key',
        type: 'password',
        placeholder: '••••••••••••••••',
        helperText: 'Matching AWS IAM secret access key.',
        required: true,
      },
      {
        key: 'region',
        label: 'AWS Region',
        type: 'text',
        placeholder: 'us-east-1',
        helperText: 'Region where Bedrock is enabled for your account.',
        required: true,
        chips: ['us-east-1', 'us-west-2', 'eu-central-1', 'ap-southeast-1'],
      },
      {
        key: 'sessionToken',
        label: 'Session Token',
        type: 'password',
        placeholder: 'Optional STS token',
        helperText: 'Optional. For temporary credentials from STS.',
        required: false,
      },
    ],
    chatModels: [
      'anthropic.claude-3-5-sonnet-20240620-v1:0',
      'anthropic.claude-3-haiku-20240307-v1:0',
      'amazon.nova-pro-v1:0',
      'amazon.nova-lite-v1:0',
    ],
    embeddingModels: ['amazon.titan-embed-text-v2:0', 'cohere.embed-english-v3'],
    defaultChatModel: 'anthropic.claude-3-5-sonnet-20240620-v1:0',
    defaultEmbeddingModel: 'amazon.titan-embed-text-v2:0',
  },
  azure_openai: {
    id: 'azure_openai',
    name: 'Azure OpenAI',
    shortLabel: 'AZ',
    accentText: 'text-blue-700 dark:text-blue-300',
    accentBg: 'bg-blue-50 dark:bg-blue-950/50',
    accentBorder: 'border-blue-200 dark:border-blue-800/60',
    fields: [
      {
        key: 'endpoint',
        label: 'Azure Endpoint',
        type: 'url',
        placeholder: 'https://my-resource.openai.azure.com',
        helperText: 'Your Azure OpenAI resource endpoint URL.',
        required: true,
      },
      {
        key: 'apiKey',
        label: 'API Key',
        type: 'password',
        placeholder: '••••••••••••••••',
        helperText: 'Primary or secondary key from Azure Portal.',
        required: true,
      },
      {
        key: 'deploymentName',
        label: 'Deployment Name',
        type: 'text',
        placeholder: 'finops-gpt4o',
        helperText: 'Azure model deployment identifier.',
        required: true,
      },
      {
        key: 'apiVersion',
        label: 'API Version',
        type: 'text',
        placeholder: '2024-06-01',
        helperText: 'Azure OpenAI REST API version.',
        required: true,
        chips: ['2024-06-01', '2024-08-01-preview'],
      },
    ],
    chatModels: ['gpt-4o', 'gpt-4-turbo', 'gpt-35-turbo'],
    embeddingModels: ['text-embedding-3-small', 'text-embedding-ada-002'],
    defaultChatModel: 'gpt-4o',
    defaultEmbeddingModel: 'text-embedding-3-small',
  },
  local_llm: {
    id: 'local_llm',
    name: 'Local LLM',
    shortLabel: 'LC',
    accentText: 'text-slate-700 dark:text-slate-300',
    accentBg: 'bg-slate-100 dark:bg-slate-800/70',
    accentBorder: 'border-slate-300 dark:border-slate-700',
    fields: [
      {
        key: 'baseUrl',
        label: 'Server Base URL',
        type: 'url',
        placeholder: 'http://localhost:11434/v1',
        helperText: 'OpenAI-compatible Ollama, vLLM, or LM Studio endpoint.',
        required: true,
      },
      {
        key: 'apiKey',
        label: 'Bearer Token',
        type: 'password',
        placeholder: 'Optional local token',
        helperText: 'Optional if local server requires authentication.',
        required: false,
      },
    ],
    chatModels: ['llama3.1:70b', 'qwen2.5:32b', 'mistral:7b', 'deepseek-r1:14b'],
    embeddingModels: ['bge-large-en-v1.5', 'nomic-embed-text', 'mxbai-embed-large'],
    defaultChatModel: 'llama3.1:70b',
    defaultEmbeddingModel: 'bge-large-en-v1.5',
  },
  google_gemini: {
    id: 'google_gemini',
    name: 'Google Gemini',
    shortLabel: 'GM',
    accentText: 'text-indigo-700 dark:text-indigo-300',
    accentBg: 'bg-indigo-50 dark:bg-indigo-950/50',
    accentBorder: 'border-indigo-200 dark:border-indigo-800/60',
    fields: [
      {
        key: 'apiKey',
        label: 'Gemini API Key',
        type: 'password',
        placeholder: 'AIza...',
        helperText: 'Google AI Studio or Vertex AI API key.',
        required: true,
      },
      {
        key: 'projectId',
        label: 'GCP Project ID',
        type: 'text',
        placeholder: 'finops-prod-ai',
        helperText: 'Optional if using Vertex AI.',
        required: false,
      },
    ],
    chatModels: ['gemini-2.5-pro', 'gemini-2.5-flash', 'gemini-1.5-pro'],
    embeddingModels: ['text-embedding-004', 'gemini-embedding-001'],
    defaultChatModel: 'gemini-2.5-pro',
    defaultEmbeddingModel: 'text-embedding-004',
  },
  anthropic: {
    id: 'anthropic',
    name: 'Anthropic',
    shortLabel: 'AN',
    accentText: 'text-amber-800 dark:text-amber-300',
    accentBg: 'bg-amber-50 dark:bg-amber-950/50',
    accentBorder: 'border-amber-200 dark:border-amber-800/60',
    fields: [
      {
        key: 'apiKey',
        label: 'Anthropic API Key',
        type: 'password',
        placeholder: 'sk-ant-...',
        helperText: 'Anthropic console API key.',
        required: true,
      },
    ],
    chatModels: ['claude-3-5-sonnet-20241022', 'claude-3-5-haiku-20241022', 'claude-3-opus-20240229'],
    embeddingModels: ['voyage-3', 'voyage-finance-2'],
    defaultChatModel: 'claude-3-5-sonnet-20241022',
    defaultEmbeddingModel: 'voyage-finance-2',
  },
  groq: {
    id: 'groq',
    name: 'Groq',
    shortLabel: 'GQ',
    accentText: 'text-rose-700 dark:text-rose-300',
    accentBg: 'bg-rose-50 dark:bg-rose-950/50',
    accentBorder: 'border-rose-200 dark:border-rose-800/60',
    fields: [
      {
        key: 'apiKey',
        label: 'Groq API Key',
        type: 'password',
        placeholder: 'gsk_...',
        helperText: 'GroqCloud LPU inference API key.',
        required: true,
      },
    ],
    chatModels: ['llama-3.3-70b-versatile', 'mixtral-8x7b-32768', 'gemma2-9b-it'],
    embeddingModels: ['nomic-embed-text-v1.5'],
    defaultChatModel: 'llama-3.3-70b-versatile',
    defaultEmbeddingModel: 'nomic-embed-text-v1.5',
  },
  nvidia_nim: {
    id: 'nvidia_nim',
    name: 'NVIDIA NIM',
    shortLabel: 'NV',
    accentText: 'text-lime-700 dark:text-lime-300',
    accentBg: 'bg-lime-50 dark:bg-lime-950/50',
    accentBorder: 'border-lime-200 dark:border-lime-800/60',
    fields: [
      {
        key: 'apiKey',
        label: 'NVIDIA API Key',
        type: 'password',
        placeholder: 'nvapi-...',
        helperText: 'NVIDIA NGC / NIM inference key.',
        required: true,
      },
      {
        key: 'baseUrl',
        label: 'NIM Endpoint URL',
        type: 'url',
        placeholder: 'https://integrate.api.nvidia.com/v1',
        helperText: 'NVIDIA NIM cloud or self-hosted URL.',
        required: true,
      },
    ],
    chatModels: ['meta/llama-3.1-70b-instruct', 'nvidia/nemotron-4-340b-instruct'],
    embeddingModels: ['nvidia/nv-embedqa-e5-v5'],
    defaultChatModel: 'meta/llama-3.1-70b-instruct',
    defaultEmbeddingModel: 'nvidia/nv-embedqa-e5-v5',
  },
};

export const INITIAL_LLM_CONFIGS: LlmConfiguration[] = [
  {
    id: 'llm-1',
    organization: 'Enterprise FinOps',
    modelType: 'chat',
    provider: 'aws_bedrock',
    name: 'Production AWS Bedrock',
    modelName: 'amazon.nova-lite-v1:0',
    isActive: true,
    credentials: {
      accessKey: 'AKIAIOSFODNN7EXAMPLE',
      secretKey: '••••••••••••••••••••••••',
      region: 'us-east-1',
    },
    maxTokens: 4096,
    temperature: 0.7,
    topP: 1.0,
    timeoutSeconds: 60,
    maxRetries: 3,
    createdAt: 'Nov 12, 2026',
    updatedAt: 'Nov 13, 2026',
  },
  {
    id: 'llm-2',
    organization: 'Enterprise FinOps',
    modelType: 'chat',
    provider: 'openai',
    name: 'Secondary OpenAI GPT-4o',
    modelName: 'gpt-4o',
    isActive: false,
    credentials: {
      apiKey: '••••••••••••••••••••••••',
      baseUrl: 'https://api.openai.com/v1',
    },
    maxTokens: 8192,
    temperature: 0.2,
    topP: 0.95,
    timeoutSeconds: 45,
    maxRetries: 3,
    createdAt: 'Nov 15, 2026',
    updatedAt: 'Nov 18, 2026',
  },
  {
    id: 'llm-3',
    organization: 'Enterprise FinOps',
    modelType: 'embedding',
    provider: 'openai',
    name: 'Invoice Vector Embeddings',
    modelName: 'text-embedding-3-small',
    isActive: true,
    credentials: {
      apiKey: '••••••••••••••••••••••••',
      baseUrl: 'https://api.openai.com/v1',
    },
    dimensions: 1536,
    contextWindow: 8191,
    timeoutSeconds: 30,
    maxRetries: 3,
    createdAt: 'Nov 10, 2026',
    updatedAt: 'Nov 20, 2026',
  },
];
