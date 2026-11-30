export interface ApiErrorPayload {
  code: string
  message: string
  details: Record<string, string>
}

export interface ApiEnvelope<T> {
  success: boolean
  data: T
  meta: PageMetadata | null
  error: ApiErrorPayload | null
}

export interface PageMetadata {
  page: number
  size: number
  totalElements: number
  totalPages: number
  last: boolean
}

export interface AuthUser {
  id: number
  email: string
  displayName: string
  roles: string[]
}

export interface AuthResponse {
  accessToken: string
  tokenType: string
  expiresAt: string
  user: AuthUser
}

export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'COMPLETED'
export type TaskPriority = 'LOW' | 'MEDIUM' | 'HIGH'

export interface Task {
  id: number
  title: string
  description: string | null
  status: TaskStatus
  priority: TaskPriority
  deadline: string | null
  createdAt: string
  updatedAt: string
}

export interface TaskStatistics {
  total: number
  completed: number
  inProgress: number
  todo: number
  overdue: number
}
