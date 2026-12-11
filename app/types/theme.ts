export type SurfaceToken =
  | 'surface-deep'
  | 'surface-dark'
  | 'surface-page'
  | 'surface-alt'
  | 'surface-swatch-sand'
  | 'surface-swatch-dust'
  | 'surface-swatch-warm'

export type TextToken =
  | 'text-body'
  | 'text-muted'
  | 'text-muted-strong'
  | 'text-inverse'
  | 'text-inverse-muted'

export type AccentToken = 'accent' | 'accent-hover' | 'accent-inverse' | 'accent-warm'

export type BorderToken =
  | 'border-hairline'
  | 'border-hairline-inverse'
  | 'border-input'
  | 'border-input-inverse'

export type StateToken =
  | 'state-error'
  | 'state-error-inverse'
  | 'state-success'
  | 'state-success-inverse'

export type ColorRole = SurfaceToken | TextToken | AccentToken | BorderToken | StateToken

/** Light or dark context — drives focus ring, chip border and link colour choices. */
export type Tone = 'light' | 'dark'
