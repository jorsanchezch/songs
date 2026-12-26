export type SqlValue = string | number | null

export type SqlStatement = { sql: string; params?: SqlValue[] }

export type Sql = {
  exec(sql: string): Promise<void>
  all<T extends Record<string, unknown>>(sql: string, params?: SqlValue[]): Promise<T[]>
  get<T extends Record<string, unknown>>(sql: string, params?: SqlValue[]): Promise<T | undefined>
  run(sql: string, params?: SqlValue[]): Promise<{ changes: number }>
  batch(statements: SqlStatement[]): Promise<void>
  transaction<T>(fn: (tx: Sql) => Promise<T>): Promise<T>
}

export const SQL_BATCH_SIZE = 40

export async function runBatches(sql: Sql, statements: SqlStatement[]): Promise<void> {
  for (let index = 0; index < statements.length; index += SQL_BATCH_SIZE) {
    await sql.batch(statements.slice(index, index + SQL_BATCH_SIZE))
  }
}
