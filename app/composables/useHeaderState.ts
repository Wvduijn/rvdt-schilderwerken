import type { Tone } from '~/types/theme'

/**
 * Shared header state.
 * compact: the bar gets its translucent material once the hero's stroke starts or the pin releases.
 * tone: follows the surface under the bar — sections declare it with data-header-tone="dark|light".
 */
export function useHeaderState() {
  const compact = useState('header-compact', () => false)
  const tone = useState<Tone>('header-tone', () => 'dark')
  return { compact, tone }
}
