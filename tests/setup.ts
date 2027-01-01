/** Stand-in for h3's createError, which Nitro auto-imports in server code */
Object.assign(globalThis, {
  createError: (input: { statusCode: number; statusMessage?: string }) =>
    Object.assign(new Error(input.statusMessage), input),
})
