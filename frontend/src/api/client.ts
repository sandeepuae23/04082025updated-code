import axios from 'axios'

const API_BASE_URL = 'http://localhost:8000/api'

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Types
export interface SystemMetrics {
  connections: number
  running: number
  completed: number
  records: string
  throughput: number
  latency: number
  errorRate: number
}

export interface Connection {
  id: string
  name: string
  type: string
  host: string
  port: number
  database?: string
  username?: string
  password?: string
  url?: string
  status: string
  created_at: string
}

export interface Migration {
  id: string
  name: string
  mapping_id: string
  source_query: string
  status: string
  progress: number
  total_records?: number
  processed_records?: number
  error_count?: number
  batch_size: number
  workers: number
  priority: string
  started_at?: string
  completed_at?: string
  error_message?: string
  created_at: string
}

export interface Mapping {
  id: string
  name: string
  source_connection_id: string
  target_connection_id: string
  field_mappings: any[]
  transformation_rules: any[]
  business_rules?: any[]
  created_at: string
}

export interface TransformationTest {
  source_data: any
  mapping_id: string
}

// API Functions
export const fetchSystemMetrics = async (): Promise<SystemMetrics> => {
  const response = await apiClient.get('/dashboard/metrics')
  return response.data
}

export const fetchConnections = async (): Promise<Connection[]> => {
  const response = await apiClient.get('/connections')
  return response.data
}

export const fetchMigrations = async (): Promise<Migration[]> => {
  const response = await apiClient.get('/migrations')
  return response.data
}

export const fetchMappings = async (): Promise<Mapping[]> => {
  const response = await apiClient.get('/mappings')
  return response.data
}

export const createConnection = async (connection: Partial<Connection>): Promise<Connection> => {
  const response = await apiClient.post('/connections', connection)
  return response.data
}

export const updateConnection = async (id: string, connection: Partial<Connection>): Promise<Connection> => {
  const response = await apiClient.put(`/connections/${id}`, connection)
  return response.data
}

export const deleteConnection = async (id: string): Promise<void> => {
  await apiClient.delete(`/connections/${id}`)
}

export const createMapping = async (mapping: Partial<Mapping>): Promise<Mapping> => {
  const response = await apiClient.post('/mappings', mapping)
  return response.data
}

export const createMigration = async (migration: Partial<Migration>): Promise<Migration> => {
  const response = await apiClient.post('/migrations', migration)
  return response.data
}

export const startMigration = async (id: string): Promise<void> => {
  await apiClient.post(`/migrations/${id}/start`)
}

export const stopMigration = async (id: string): Promise<void> => {
  await apiClient.post(`/migrations/${id}/stop`)
}

export const testTransformation = async (testData: TransformationTest): Promise<any> => {
  const response = await apiClient.post('/test/transformation', testData)
  return response.data
}

export default apiClient