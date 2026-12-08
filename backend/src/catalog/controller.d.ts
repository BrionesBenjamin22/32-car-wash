type VercelResponse = {
  setHeader(name: string, value: string): void
  status(code: number): VercelResponse
  json(body: unknown): unknown
}

declare const catalogController: (request: { method?: string } | null, response: VercelResponse, dependencies?: unknown) => Promise<void>
export default catalogController
