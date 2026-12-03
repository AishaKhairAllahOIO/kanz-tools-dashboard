export function getAccessTokenRoles(accessToken: string): string[] | null {
  const payloadSegment = accessToken.split('.')[1]
  if (!payloadSegment || !/^[A-Za-z0-9_-]+$/.test(payloadSegment)) return null

  const base64 = payloadSegment.replace(/-/g, '+').replace(/_/g, '/')
  if (base64.length % 4 === 1) return null

  let payloadJson: string
  try {
    const binaryPayload = atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, '='))
    const payloadBytes = Uint8Array.from(binaryPayload, (character) =>
      character.charCodeAt(0),
    )
    payloadJson = new TextDecoder().decode(payloadBytes)
  } catch (error) {
    if (error instanceof DOMException) return null
    throw error
  }

  let payload: unknown
  try {
    payload = JSON.parse(payloadJson)
  } catch (error) {
    if (error instanceof SyntaxError) return null
    throw error
  }

  if (typeof payload !== 'object' || payload === null || !('roles' in payload)) {
    return null
  }

  const { roles } = payload
  return Array.isArray(roles) && roles.every((role) => typeof role === 'string')
    ? roles
    : null
}
