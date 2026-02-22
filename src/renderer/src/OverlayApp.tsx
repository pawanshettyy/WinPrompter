import { useState, useEffect, useRef } from 'react'
import { Settings } from './types'
import { Play, Pause, ChevronRight, ChevronLeft, Type as TypeIcon } from 'lucide-react'

export default function OverlayApp() {
    const [script, setScript] = useState('')
    const [settings, setSettings] = useState<Settings>({
        fontSize: 48,
        fontFamily: 'Inter',
        textColor: '#ffffff',
        bgColor: '#121121',
        opacity: 85,
        speed: 5,
        isMirrored: false,
        isInverted: false,
    })
    const [isPlaying, setIsPlaying] = useState(false)
    const [offset, setOffset] = useState(0)
    const requestRef = useRef<number | undefined>(undefined)
    const lastTimeRef = useRef<number | undefined>(undefined)
    const containerRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        // @ts-ignore
        const a = window.electron.ipcRenderer.on('script-update', (_e: any, v: string) => setScript(v))
        // @ts-ignore
        const b = window.electron.ipcRenderer.on('settings-update', (_e: any, v: any) => setSettings((p) => ({ ...p, ...v })))
        // @ts-ignore
        const c = window.electron.ipcRenderer.on('control-playback', (_e: any, action: string) => {
            if (action === 'play') setIsPlaying(true)
            if (action === 'pause') setIsPlaying(false)
            if (action === 'toggle') setIsPlaying((p) => !p)
            if (action === 'reset') { setIsPlaying(false); setOffset(0) }
            if (action === 'speed-up') setSettings((p) => ({ ...p, speed: Math.min(p.speed + 1, 20) }))
            if (action === 'speed-down') setSettings((p) => ({ ...p, speed: Math.max(p.speed - 1, 1) }))
        })
        return () => { a(); b(); c() }
    }, [])

    const animate = (time: number) => {
        if (lastTimeRef.current !== undefined && isPlaying) {
            const dt = time - lastTimeRef.current
            setOffset((p) => p + (settings.speed * 10 * dt) / 1000)
        }
        lastTimeRef.current = time
        requestRef.current = requestAnimationFrame(animate)
    }

    useEffect(() => {
        requestRef.current = requestAnimationFrame(animate)
        return () => { if (requestRef.current) cancelAnimationFrame(requestRef.current) }
    }, [isPlaying, settings.speed])

    const paragraphs = script.split('\n').filter((p) => p.trim() !== '')
    const lineHeight = 120

    return (
        <div style={{
            height: '100vh', width: '100vw', display: 'flex', flexDirection: 'column',
            background: `rgba(18, 17, 33, ${settings.opacity / 100})`,
            border: '1px solid rgba(255,255,255,0.08)', borderRadius: 16,
            fontFamily: "'Inter', 'Segoe UI', system-ui, sans-serif",
            overflow: 'hidden', userSelect: 'none',
            transform: settings.isMirrored ? 'scaleX(-1)' : 'none',
        }}>
            {/* Progress Bar */}
            <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: 3, background: 'rgba(255,255,255,0.05)', zIndex: 50 }}>
                <div style={{ height: '100%', width: '32%', background: '#5048e5', boxShadow: '0 0 10px rgba(80,72,229,0.5)', transition: 'width 0.3s' }} />
            </div>

            {/* Script Area */}
            <div ref={containerRef} style={{
                flex: 1, position: 'relative', overflow: 'hidden', padding: '80px 40px 0',
                maskImage: 'linear-gradient(to bottom, transparent 0%, black 20%, black 75%, transparent 100%)',
                WebkitMaskImage: 'linear-gradient(to bottom, transparent 0%, black 20%, black 75%, transparent 100%)',
            }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: lineHeight * 0.3, textAlign: 'center', transform: `translateY(${220 - offset}px)`, transition: 'transform 75ms linear' }}>
                    {paragraphs.map((text, i) => {
                        const lineY = i * lineHeight - offset + 220
                        const distFromCenter = Math.abs(lineY - 220)
                        const isFocused = distFromCenter < 60
                        const isNear = distFromCenter < 140

                        return (
                            <div key={i} style={{ position: 'relative', minHeight: 90, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 40px' }}>
                                {/* Chevron indicators */}
                                {isFocused && (
                                    <>
                                        <div style={{ position: 'absolute', left: 0, color: '#5048e5', opacity: 0.7 }}>
                                            <ChevronRight size={28} strokeWidth={3} />
                                        </div>
                                        <div style={{ position: 'absolute', right: 0, color: '#5048e5', opacity: 0.7 }}>
                                            <ChevronLeft size={28} strokeWidth={3} />
                                        </div>
                                    </>
                                )}
                                <p style={{
                                    margin: 0, lineHeight: 1.2, transition: 'all 0.3s ease',
                                    fontSize: isFocused ? settings.fontSize : isNear ? settings.fontSize * 0.65 : settings.fontSize * 0.5,
                                    fontWeight: isFocused ? 800 : isNear ? 500 : 400,
                                    color: isFocused ? '#ffffff' : isNear ? 'rgba(255,255,255,0.35)' : 'rgba(255,255,255,0.15)',
                                    transform: isFocused ? 'scale(1.02)' : 'scale(1)',
                                    textShadow: isFocused ? '0 2px 20px rgba(255,255,255,0.15)' : 'none',
                                    fontFamily: settings.fontFamily === 'Inter' ? "'Inter', sans-serif" : settings.fontFamily,
                                }}>
                                    {text}
                                </p>
                            </div>
                        )
                    })}
                    {paragraphs.length === 0 && (
                        <p style={{ fontSize: 24, color: 'rgba(255,255,255,0.3)', fontWeight: 400 }}>No script loaded...</p>
                    )}
                </div>
            </div>

            {/* Bottom Controls Bar */}
            <div style={{
                height: 70, background: 'rgba(15,23,42,0.6)', borderTop: '1px solid rgba(255,255,255,0.05)',
                display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 28px', flexShrink: 0, zIndex: 50,
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
                    <button onClick={() => setIsPlaying(!isPlaying)} style={{
                        width: 44, height: 44, borderRadius: '50%', background: '#5048e5', border: 'none', cursor: 'pointer',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff',
                        boxShadow: '0 4px 16px rgba(80,72,229,0.4)', transition: 'transform 0.15s',
                    }}>
                        {isPlaying ? <Pause size={20} fill="white" stroke="white" /> : <Play size={20} fill="white" stroke="white" style={{ marginLeft: 2 }} />}
                    </button>
                    <div>
                        <div style={{ fontSize: 9, fontWeight: 800, color: '#64748b', textTransform: 'uppercase', letterSpacing: 2 }}>Speed</div>
                        <div style={{ fontSize: 14, fontWeight: 700, color: '#e2e8f0' }}>{settings.speed * 4} wpm</div>
                    </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
                    <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: 9, fontWeight: 800, color: '#64748b', textTransform: 'uppercase', letterSpacing: 2 }}>Remaining</div>
                        <div style={{ fontSize: 14, fontWeight: 700, color: '#e2e8f0' }}>04:12</div>
                    </div>
                    <div style={{ width: 1, height: 28, background: 'rgba(255,255,255,0.1)' }} />
                    <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8', padding: 4 }}>
                        <TypeIcon size={18} />
                    </button>
                </div>
            </div>

            {/* Speed Bubble */}
            <div style={{
                position: 'absolute', bottom: 80, right: 20,
                padding: '4px 12px', borderRadius: 999, background: 'rgba(80,72,229,0.2)', border: '1px solid rgba(80,72,229,0.3)',
                backdropFilter: 'blur(8px)',
            }}>
                <span style={{ fontSize: 10, fontWeight: 700, color: '#5048e5' }}>{(settings.speed / 5).toFixed(1)}x</span>
            </div>
        </div>
    )
}
