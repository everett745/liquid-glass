import  { CoreOptions, Mode } from './types'

export const DEFAULTS: Omit<Required<CoreOptions>, 'backgroundSource'> = {
  mode: 'auto' as Mode,
  blur: 0,
  saturation: 1.4,
  brightness: 1.05,
  displacement: 60,
  aberration: 0,
  interactive: false,
}
