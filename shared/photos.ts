/**
 * Limits for photos sent with the offerte form. Photos are never stored: the browser shrinks them,
 * the server attaches them to the e-mail. Netlify accepts 6 MB per request including base64 overhead (+33%),
 * so the whole request stays under 4 MB.
 */
export const MAX_PHOTOS = 5
/** Largest file a visitor can pick, before shrinking */
export const MAX_SOURCE_BYTES = 20_000_000
/** Longest edge and size the browser shrinks each photo to */
export const MAX_EDGE_PX = 1600
export const TARGET_PHOTO_BYTES = 700_000
/** Hard limits on the server */
export const MAX_PHOTO_BYTES = 800_000
export const MAX_REQUEST_BYTES = 4_000_000
