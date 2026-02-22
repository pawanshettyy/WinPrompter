export interface Settings {
  fontSize: number
  fontFamily: string
  textColor: string
  bgColor: string
  opacity: number
  speed: number
  isMirrored: boolean
  isInverted: boolean
}

export interface PlaybackState {
  isPlaying: boolean
  progress: number
  currentTime: number
  totalTime: number
}

export type PlaybackAction = 'play' | 'pause' | 'toggle' | 'reset' | 'speed-up' | 'speed-down'
