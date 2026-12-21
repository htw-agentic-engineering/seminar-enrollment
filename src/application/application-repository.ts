import type { Application } from '../domain/application.ts'

export interface ApplicationRepository {
  findAll(): Promise<Application[]>
}
