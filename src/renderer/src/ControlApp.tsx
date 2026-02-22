import { useState, useEffect } from 'react'
import { Settings } from './types'
import {
    Play,
    Pause,
    RotateCcw,
    Settings as SettingsIcon,
    Eye,
    EyeOff,
    Save,
    Undo,
    Redo,
    FileText,
    HelpCircle,
    SkipBack,
    Check,
} from 'lucide-react'

type Tab = 'script' | 'settings' | 'support'

export default function ControlApp() {
    const [script, setScript] = useState(
        `Welcome to the Invisible Teleprompter. This professional tool is designed to assist you during your presentations and video recordings.\n\nYou can control everything from this panel. Adjust the speed, font size, and transparency to match your comfort level. The "Invisible" mode ensures your audience only sees your professional delivery, not your script.\n\nKey Features:\n- Real-time scroll control\n- Mirror and Flip modes for glass reflections\n- Custom overlay opacity\n- Full keyboard shortcut support\n\nStart by editing this text or clearing it to begin your new masterpiece.`
    )
    const [settings, setSettings] = useState<Settings>({
        fontSize: 32,
        fontFamily: 'Inter',
        textColor: '#ffffff',
        bgColor: '#121121',
        opacity: 85,
        speed: 5,
        isMirrored: true,
        isInverted: false,
    })
    const [isPlaying, setIsPlaying] = useState(false)
    const [isOverlayVisible, setIsOverlayVisible] = useState(true)
    const [activeTab, setActiveTab] = useState<Tab>('script')
    const [elapsed, setElapsed] = useState(0)

    useEffect(() => {
        const t = setInterval(() => setElapsed((s) => s + 1), 1000)
        return () => clearInterval(t)
    }, [])

    const fmt = (s: number) => {
        const h = String(Math.floor(s / 3600)).padStart(2, '0')
        const m = String(Math.floor((s % 3600) / 60)).padStart(2, '0')
        const sec = String(s % 60).padStart(2, '0')
        return `${h}:${m}:${sec}`
    }

    useEffect(() => {
        // @ts-ignore
        const off = window.electron.ipcRenderer.on('init-data', (_e: any, d: any) => {
            if (d.script) setScript(d.script)
            if (d.settings && Object.keys(d.settings).length > 0) setSettings((p) => ({ ...p, ...d.settings }))
        })
        return () => off()
    }, [])

    useEffect(() => {
        // @ts-ignore
        window.electron.ipcRenderer.send('script-update', script)
    }, [script])

    useEffect(() => {
        // @ts-ignore
        window.electron.ipcRenderer.send('settings-update', settings)
    }, [settings])

    const playPause = () => {
        const n = !isPlaying
        setIsPlaying(n)
        // @ts-ignore
        window.electron.ipcRenderer.send('control-playback', n ? 'play' : 'pause')
    }

    const reset = () => {
        setIsPlaying(false)
        // @ts-ignore
        window.electron.ipcRenderer.send('control-playback', 'reset')
    }

    const openFile = async () => {
        // @ts-ignore
        const f = await window.api.openFile()
        if (f) setScript(f.content)
    }

    const toggleOverlay = () => {
        setIsOverlayVisible(!isOverlayVisible)
        // @ts-ignore
        window.electron.ipcRenderer.send('toggle-overlay')
    }

    const wc = script.split(/\s+/).filter(Boolean).length
    const mins = (wc / 150).toFixed(0)
    const secs = String(Math.round((wc / 150 - Math.floor(wc / 150)) * 60)).padStart(2, '0')

    return (
        <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', background: '#0c0f1a', color: '#cbd5e1', fontFamily: "'Inter', 'Segoe UI', system-ui, sans-serif", fontSize: 13, overflow: 'hidden' }}>
            {/* Title bar */}
            <div style={{ height: 36, background: '#0e1221', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', padding: '0 16px', flexShrink: 0, WebkitAppRegion: 'drag' as any }}>
                <EyeOff size={14} color="#5048e5" />
                <span style={{ marginLeft: 8, fontSize: 11, fontWeight: 700, letterSpacing: 2, textTransform: 'uppercase', color: '#94a3b8' }}>Invisible Teleprompter</span>
            </div>

            <div style={{ display: 'flex', flex: 1, minHeight: 0 }}>
                {/* Sidebar */}
                <div style={{ width: 160, background: '#0e1221', borderRight: '1px solid rgba(255,255,255,0.05)', display: 'flex', flexDirection: 'column', padding: 16, gap: 4, flexShrink: 0 }}>
                    <SideBtn icon={<FileText size={18} />} label="Script" active={activeTab === 'script'} onClick={() => setActiveTab('script')} />
                    <SideBtn icon={<SettingsIcon size={18} />} label="Settings" active={activeTab === 'settings'} onClick={() => setActiveTab('settings')} />
                    <SideBtn icon={<HelpCircle size={18} />} label="Support" active={activeTab === 'support'} onClick={() => setActiveTab('support')} />

                    <div style={{ marginTop: 'auto' }}>
                        {/* Status Card */}
                        <div style={{ background: '#141829', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 12, padding: 16, marginBottom: 16 }}>
                            <div style={{ fontSize: 9, fontWeight: 800, letterSpacing: 2, textTransform: 'uppercase', color: '#5048e5', marginBottom: 4 }}>Status</div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#22c55e', boxShadow: '0 0 6px #22c55e' }} />
                                <span style={{ fontSize: 12, fontWeight: 600, color: '#fff' }}>Live Overlay</span>
                            </div>
                        </div>
                        {/* User */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '0 4px' }}>
                            <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'rgba(80,72,229,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#5048e5', fontSize: 12, fontWeight: 700 }}>P</div>
                            <div>
                                <div style={{ fontSize: 11, fontWeight: 700, color: '#fff' }}>Pro Speaker</div>
                                <div style={{ fontSize: 9, color: '#64748b' }}>Speaker License</div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Editor + Right Panel */}
                <div style={{ display: 'flex', flex: 1, minWidth: 0 }}>
                    {/* Editor Column */}
                    <div style={{ flex: 3, display: 'flex', flexDirection: 'column', borderRight: '1px solid rgba(255,255,255,0.05)', minWidth: 0 }}>
                        {/* Editor Header */}
                        <div style={{ height: 56, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 24px', borderBottom: '1px solid rgba(255,255,255,0.05)', flexShrink: 0 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                <span style={{ fontSize: 16, fontWeight: 700, color: '#fff' }}>Script Editor</span>
                                <span style={{ padding: '2px 10px', fontSize: 9, fontWeight: 700, letterSpacing: 1, textTransform: 'uppercase', borderRadius: 999, background: 'rgba(80,72,229,0.15)', color: '#5048e5', border: '1px solid rgba(80,72,229,0.2)' }}>Autosaved</span>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                <button style={{ background: 'none', border: 'none', padding: 8, cursor: 'pointer', color: '#64748b', borderRadius: 8 }}><Undo size={16} /></button>
                                <button style={{ background: 'none', border: 'none', padding: 8, cursor: 'pointer', color: '#64748b', borderRadius: 8 }}><Redo size={16} /></button>
                                <button onClick={openFile} style={{ marginLeft: 8, display: 'flex', alignItems: 'center', gap: 8, padding: '8px 16px', borderRadius: 8, background: '#5048e5', color: '#fff', border: 'none', fontSize: 12, fontWeight: 700, cursor: 'pointer', boxShadow: '0 4px 12px rgba(80,72,229,0.3)' }}>
                                    <Save size={14} /> Save
                                </button>
                            </div>
                        </div>

                        {/* Textarea Area */}
                        <div style={{ flex: 1, padding: 24, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
                            <div style={{ flex: 1, background: '#141829', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 12, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                                <textarea
                                    value={script}
                                    onChange={(e) => setScript(e.target.value)}
                                    placeholder="Compose your speech here..."
                                    spellCheck={false}
                                    style={{
                                        flex: 1, width: '100%', background: 'transparent', border: 'none', outline: 'none', resize: 'none',
                                        padding: 24, fontSize: 15, lineHeight: 1.8, color: '#cbd5e1', fontFamily: 'inherit',
                                    }}
                                />
                                <div style={{ height: 40, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 24, padding: '0 24px', borderTop: '1px solid rgba(255,255,255,0.05)', fontSize: 10, fontWeight: 700, color: '#475569', letterSpacing: 1.5, textTransform: 'uppercase', flexShrink: 0 }}>
                                    <span>Words: {wc}</span>
                                    <span>Time: {mins}:{secs} min</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Right Panel */}
                    <div style={{ width: 280, background: '#0e1221', overflowY: 'auto', flexShrink: 0, padding: 20 }}>
                        {/* PLAYBACK CONTROL */}
                        <SectionTitle>Playback Control</SectionTitle>
                        <div style={{ display: 'flex', gap: 8, marginBottom: 24 }}>
                            <PanelBtn icon={<SkipBack size={18} />} label="Start" onClick={() => { }} />
                            <button onClick={playPause} style={{
                                flex: 2, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 4,
                                padding: '14px 0', background: '#1a1e33', border: '1px solid rgba(80,72,229,0.25)', borderRadius: 10, cursor: 'pointer', color: '#fff',
                            }}>
                                {isPlaying ? <Pause size={22} /> : <Play size={22} style={{ marginLeft: 2 }} />}
                                <span style={{ fontSize: 10, fontWeight: 700 }}>{isPlaying ? 'Pause' : 'Play Script'}</span>
                            </button>
                            <PanelBtn icon={<RotateCcw size={18} />} label="Reset" onClick={reset} />
                        </div>

                        {/* Sliders */}
                        <Slider icon={<Check size={16} color="#5048e5" />} label="Scroll Speed" value={settings.speed} suffix="x" min={1} max={20} onChange={(v) => setSettings({ ...settings, speed: v })} lo="SLOW" hi="FAST" />
                        <Slider icon={<span style={{ fontSize: 14, fontWeight: 800, color: '#5048e5' }}>𝐓𝐓</span>} label="Font Size" value={settings.fontSize} suffix="px" min={16} max={100} onChange={(v) => setSettings({ ...settings, fontSize: v })} />
                        <Slider icon={<Eye size={16} color="#5048e5" />} label="Overlay Opacity" value={settings.opacity} suffix="%" min={10} max={100} onChange={(v) => setSettings({ ...settings, opacity: v })} />

                        {/* Font Family + Colors */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginTop: 20, marginBottom: 20 }}>
                            <div>
                                <SectionTitle>Font Family</SectionTitle>
                                <select value={settings.fontFamily} onChange={(e) => setSettings({ ...settings, fontFamily: e.target.value })}
                                    style={{ width: '100%', background: '#141829', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 8, padding: '8px 12px', color: '#cbd5e1', fontSize: 12, outline: 'none', cursor: 'pointer' }}>
                                    <option value="Inter">Inter (UI)</option>
                                    <option value="Georgia">Georgia</option>
                                    <option value="Courier New">Courier New</option>
                                    <option value="Arial">Arial</option>
                                </select>
                            </div>
                            <div>
                                <SectionTitle>Theme Colors</SectionTitle>
                                <div style={{ display: 'flex', gap: 8 }}>
                                    <input type="color" value={settings.textColor} onChange={(e) => setSettings({ ...settings, textColor: e.target.value })} title="Text" style={{ width: 32, height: 32, borderRadius: '50%', border: '2px solid rgba(255,255,255,0.1)', cursor: 'pointer', background: 'transparent', padding: 0 }} />
                                    <input type="color" value={settings.bgColor} onChange={(e) => setSettings({ ...settings, bgColor: e.target.value })} title="BG" style={{ width: 32, height: 32, borderRadius: '50%', border: '2px solid rgba(255,255,255,0.1)', cursor: 'pointer', background: 'transparent', padding: 0 }} />
                                </div>
                                <div style={{ display: 'flex', gap: 24, marginTop: 4, fontSize: 8, fontWeight: 700, color: '#475569', textTransform: 'uppercase' }}>
                                    <span>Text</span><span>BG</span>
                                </div>
                            </div>
                        </div>

                        {/* Toggles */}
                        <div style={{ background: '#141829', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 12, marginBottom: 20 }}>
                            <Toggle label="Mirror Mode" desc="Horizontal Flip (Teleprompter Glass)" on={settings.isMirrored} onToggle={() => setSettings({ ...settings, isMirrored: !settings.isMirrored })} />
                            <div style={{ height: 1, background: 'rgba(255,255,255,0.05)' }} />
                            <Toggle label="Invert Vertically" desc="Rotate text 180 degrees" on={settings.isInverted} onToggle={() => setSettings({ ...settings, isInverted: !settings.isInverted })} />
                            <div style={{ height: 1, background: 'rgba(255,255,255,0.05)' }} />
                            <Toggle label="Overlay Visibility" desc="Show/Hide the floating window" on={isOverlayVisible} onToggle={toggleOverlay} />
                        </div>

                        {/* Hotkeys */}
                        <SectionTitle>Hotkeys</SectionTitle>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px 16px' }}>
                            <HK label="Play/Pause" k="Space" />
                            <HK label="Scroll Up/Dn" k="Arrows" />
                            <HK label="Reset Script" k="R" />
                            <HK label="Toggle Window" k="C+S+T" />
                        </div>
                    </div>
                </div>
            </div>

            {/* Footer */}
            <div style={{ height: 28, background: '#0a0d18', borderTop: '1px solid rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 20px', flexShrink: 0 }}>
                <div style={{ display: 'flex', gap: 16, fontSize: 9, fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: 1.5 }}>
                    <span>■ Connected to Overlay 01</span>
                    <span>⏱ {fmt(elapsed)}</span>
                </div>
                <span style={{ fontSize: 9, fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: 1.5 }}>V2.4.0 • Invisible Teleprompter Pro</span>
            </div>
        </div>
    )
}

/* ── Sub Components ── */

function SideBtn({ icon, label, active, onClick }: { icon: React.ReactNode; label: string; active: boolean; onClick: () => void }) {
    return (
        <button onClick={onClick} style={{
            display: 'flex', alignItems: 'center', gap: 12, padding: '10px 12px', borderRadius: 8, border: 'none',
            background: active ? 'rgba(80,72,229,0.12)' : 'transparent', color: active ? '#5048e5' : '#64748b',
            fontWeight: 600, fontSize: 13, cursor: 'pointer', width: '100%', textAlign: 'left',
        }}>
            {icon}{label}
        </button>
    )
}

function SectionTitle({ children }: { children: React.ReactNode }) {
    return <div style={{ fontSize: 9, fontWeight: 800, color: '#64748b', textTransform: 'uppercase', letterSpacing: 2, marginBottom: 10 }}>{children}</div>
}

function PanelBtn({ icon, label, onClick }: { icon: React.ReactNode; label: string; onClick: () => void }) {
    return (
        <button onClick={onClick} style={{
            flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, padding: '14px 0',
            background: '#141829', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 10, cursor: 'pointer', color: '#94a3b8',
        }}>
            {icon}
            <span style={{ fontSize: 9, fontWeight: 700 }}>{label}</span>
        </button>
    )
}

function Slider({ icon, label, value, suffix, min, max, onChange, lo, hi }: {
    icon: React.ReactNode; label: string; value: number; suffix: string; min: number; max: number; onChange: (v: number) => void; lo?: string; hi?: string
}) {
    return (
        <div style={{ marginBottom: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, fontWeight: 700, color: '#cbd5e1' }}>{icon} {label}</span>
                <span style={{ fontSize: 12, fontWeight: 700, color: '#5048e5' }}>{value}{suffix}</span>
            </div>
            <input type="range" min={min} max={max} value={value} onChange={(e) => onChange(parseInt(e.target.value))}
                style={{ width: '100%', height: 6, borderRadius: 999, background: '#1e2240', outline: 'none', cursor: 'pointer', accentColor: '#5048e5' }} />
            {lo && hi && (
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4, fontSize: 8, fontWeight: 700, color: '#475569', textTransform: 'uppercase' }}>
                    <span>{lo}</span><span>{hi}</span>
                </div>
            )}
        </div>
    )
}

function Toggle({ label, desc, on, onToggle }: { label: string; desc: string; on: boolean; onToggle: () => void }) {
    return (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px' }}>
            <div>
                <div style={{ fontSize: 12, fontWeight: 700, color: '#fff' }}>{label}</div>
                <div style={{ fontSize: 9, color: '#64748b' }}>{desc}</div>
            </div>
            <button onClick={onToggle} style={{
                width: 40, height: 22, borderRadius: 999, padding: 3, border: 'none', cursor: 'pointer',
                background: on ? '#5048e5' : '#334155', transition: 'background 0.2s',
            }}>
                <div style={{
                    width: 16, height: 16, borderRadius: '50%', background: '#fff',
                    transform: on ? 'translateX(18px)' : 'translateX(0)', transition: 'transform 0.2s',
                }} />
            </button>
        </div>
    )
}

function HK({ label, k }: { label: string; k: string }) {
    return (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: 9, fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>{label}</span>
            <span style={{ padding: '2px 8px', background: '#1a1e33', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 4, fontSize: 10, fontWeight: 700, color: '#cbd5e1' }}>{k}</span>
        </div>
    )
}
