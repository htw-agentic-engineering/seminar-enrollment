import type { User } from '../domain/user.ts'

export interface UserRepository {
  findAll(): Promise<User[]>
  findByLoginName(loginName: string): Promise<User | null>
}
