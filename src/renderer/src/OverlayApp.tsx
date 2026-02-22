import { useState, useEffect, useRef } from 'react'
import { Settings } from './types'
import {
    Play,
    Pause,
    ChevronRight,
    ChevronLeft,
    Type as TypeIcon
} from 'lucide-react'

export default function OverlayApp() {
    const [script, setScript] = useState('')
    const [settings, setSettings] = useState<Settings>({
        fontSize: 48,
        fontFamily: 'display',
        textColor: '#ffffff',
        bgColor: '#121121',
        opacity: 85,
        speed: 5,
        isMirrored: false,
        isInverted: false
    })
    const [isPlaying, setIsPlaying] = useState(false)
    const [offset, setOffset] = useState(0)

    const requestRef = useRef<number | undefined>(undefined)
    const lastTimeRef = useRef<number | undefined>(undefined)

    useEffect(() => {
        // @ts-ignore
        const removeScriptListener = window.electron.ipcRenderer.on('script-update', (_event, value) => {
            setScript(value)
        })
        // @ts-ignore
        const removeSettingsListener = window.electron.ipcRenderer.on('settings-update', (_event, value) => {
            setSettings(prev => ({ ...prev, ...value }))
        })
        // @ts-ignore
        const removeControlListener = window.electron.ipcRenderer.on('control-playback', (_event, action) => {
            if (action === 'play') setIsPlaying(true)
            if (action === 'pause') setIsPlaying(false)
            if (action === 'toggle') setIsPlaying(prev => !prev)
            if (action === 'reset') {
                setIsPlaying(false)
                setOffset(0)
            }
            if (action === 'speed-up') setSettings(prev => ({ ...prev, speed: Math.min(prev.speed + 1, 20) }))
            if (action === 'speed-down') setSettings(prev => ({ ...prev, speed: Math.max(prev.speed - 1, 1) }))
        })

        return () => {
            removeScriptListener()
            removeSettingsListener()
            removeControlListener()
        }
    }, [])

    const animate = (time: number) => {
        if (lastTimeRef.current !== undefined && isPlaying) {
            const deltaTime = time - lastTimeRef.current
            const movement = (settings.speed * 10 * deltaTime) / 1000
            setOffset(prev => prev + movement)
        }
        lastTimeRef.current = time
        requestRef.current = requestAnimationFrame(animate)
    }

    useEffect(() => {
        requestRef.current = requestAnimationFrame(animate)
        return () => {
            if (requestRef.current) cancelAnimationFrame(requestRef.current)
        }
    }, [isPlaying, settings.speed])

    // Split script into paragraphs for better rendering
    const paragraphs = script.split('\n').filter(p => p.trim() !== '')

    return (
        <div
            className="h-screen w-screen border border-white/10 rounded-2xl shadow-2xl flex flex-col font-display overflow-hidden select-none"
            style={{
                backgroundColor: `rgba(18, 17, 33, ${settings.opacity / 100})`,
                backdropFilter: 'blur(12px)',
                transform: settings.isMirrored ? 'scaleX(-1)' : 'none'
            }}
        >
            {/* Progress Bar */}
            <div className="absolute top-0 left-0 w-full h-1 bg-white/5 z-50">
                <div
                    className="h-full bg-primary shadow-[0_0_10px_rgba(80,72,229,0.5)] transition-all duration-300"
                    style={{ width: '32%' }}
                />
            </div>

            {/* Script Area */}
            <div
                className="flex-1 relative overflow-hidden px-10 pt-24"
                style={{
                    maskImage: 'linear-gradient(to bottom, transparent 0%, black 20%, black 80%, transparent 100%)',
                    WebkitMaskImage: 'linear-gradient(to bottom, transparent 0%, black 20%, black 80%, transparent 100%)'
                }}
            >
                <div
                    className="flex flex-col gap-12 text-center transition-transform duration-75 ease-linear"
                    style={{ transform: `translateY(${(220 - offset)}px)` }}
                >
                    {paragraphs.map((text, i) => {
                        // Basic focus detection: if the text is roughly in center
                        const lineY = i * 120 - offset + 220
                        const isFocused = Math.abs(lineY - 220) < 60

                        return (
                            <div key={i} className="relative group min-h-[100px] flex items-center justify-center">
                                {isFocused && (
                                    <>
                                        <div className="absolute -left-8 text-primary animate-pulse">
                                            <ChevronRight size={32} strokeWidth={3} />
                                        </div>
                                        <div className="absolute -right-8 text-primary animate-pulse">
                                            <ChevronLeft size={32} strokeWidth={3} />
                                        </div>
                                    </>
                                )}
                                <p
                                    className={`transition-all duration-300 leading-tight ${isFocused
                                            ? 'text-5xl font-extrabold text-white drop-shadow-lg scale-105'
                                            : 'text-3xl font-medium text-slate-100 opacity-20'
                                        }`}
                                    style={{
                                        fontFamily: settings.fontFamily === 'display' ? 'Inter' : settings.fontFamily,
                                        fontSize: isFocused ? `${settings.fontSize}px` : `${settings.fontSize * 0.7}px`
                                    }}
                                >
                                    {text}
                                </p>
                            </div>
                        )
                    })}
                    {paragraphs.length === 0 && (
                        <div className="text-2xl text-white opacity-40">No script loaded...</div>
                    )}
                </div>
            </div>

            {/* Bottom Controls Bar */}
            <div className="h-20 bg-[#0f172a]/60 border-t border-white/5 flex items-center justify-between px-8 z-50">
                <div className="flex items-center gap-6">
                    <button
                        onClick={() => setIsPlaying(!isPlaying)}
                        className="size-12 rounded-full bg-primary flex items-center justify-center text-white hover:scale-110 transition-transform active:scale-95 shadow-lg shadow-primary/30"
                    >
                        {isPlaying ? <Pause size={24} fill="white" /> : <Play size={24} fill="white" className="ml-1" />}
                    </button>

                    <div className="flex flex-col">
                        <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Speed</span>
                        <span className="text-sm font-bold text-slate-200 tracking-tight">{settings.speed * 4} wpm</span>
                    </div>
                </div>

                <div className="flex items-center gap-8">
                    <div className="flex flex-col items-end">
                        <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Remaining</span>
                        <span className="text-sm font-bold text-slate-200">04:12</span>
                    </div>
                    <div className="h-8 w-px bg-white/10" />
                    <button className="text-slate-400 hover:text-white transition-colors">
                        <TypeIcon size={20} />
                    </button>
                </div>
            </div>

            {/* Floating Speed Bubble */}
            <div className="absolute bottom-24 right-6 px-3 py-1 bg-primary/20 border border-primary/30 rounded-full backdrop-blur-md">
                <span className="text-[10px] font-bold text-primary">{(settings.speed / 5).toFixed(1)}x</span>
            </div>
        </div>
    )
}
