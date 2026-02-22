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
} from 'lucide-react'

type SidebarTab = 'script' | 'settings' | 'support'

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
        isMirrored: false,
        isInverted: false,
    })
    const [isPlaying, setIsPlaying] = useState(false)
    const [isOverlayVisible, setIsOverlayVisible] = useState(true)
    const [activeTab, setActiveTab] = useState<SidebarTab>('script')
    const [elapsedSeconds, setElapsedSeconds] = useState(0)

    // Timer
    useEffect(() => {
        const interval = setInterval(() => {
            setElapsedSeconds((s) => s + 1)
        }, 1000)
        return () => clearInterval(interval)
    }, [])

    const formatTime = (s: number) => {
        const h = String(Math.floor(s / 3600)).padStart(2, '0')
        const m = String(Math.floor((s % 3600) / 60)).padStart(2, '0')
        const sec = String(s % 60).padStart(2, '0')
        return `${h}:${m}:${sec}`
    }

    // Init data from main process
    useEffect(() => {
        // @ts-ignore
        const removeInitListener = window.electron.ipcRenderer.on('init-data', (_event: any, data: any) => {
            if (data.script) setScript(data.script)
            if (data.settings && Object.keys(data.settings).length > 0) {
                setSettings((prev) => ({ ...prev, ...data.settings }))
            }
        })
        return () => { removeInitListener() }
    }, [])

    // Sync script to overlay
    useEffect(() => {
        // @ts-ignore
        window.electron.ipcRenderer.send('script-update', script)
    }, [script])

    // Sync settings to overlay
    useEffect(() => {
        // @ts-ignore
        window.electron.ipcRenderer.send('settings-update', settings)
    }, [settings])

    const handlePlayPause = () => {
        const next = !isPlaying
        setIsPlaying(next)
        // @ts-ignore
        window.electron.ipcRenderer.send('control-playback', next ? 'play' : 'pause')
    }

    const handleReset = () => {
        setIsPlaying(false)
        // @ts-ignore
        window.electron.ipcRenderer.send('control-playback', 'reset')
    }

    const handleOpenFile = async () => {
        // @ts-ignore
        const file = await window.api.openFile()
        if (file) setScript(file.content)
    }

    const toggleOverlay = () => {
        setIsOverlayVisible(!isOverlayVisible)
        // @ts-ignore
        window.electron.ipcRenderer.send('toggle-overlay')
    }

    const wordCount = script.split(/\s+/).filter(Boolean).length
    const readingMinutes = Math.ceil(wordCount / 150)
    const readingFormatted = `${Math.floor(readingMinutes)}:${String((wordCount % 150) > 75 ? 30 : 0).padStart(2, '0')}`

    return (
        <div className="flex flex-col h-screen bg-[#0c0f1a] text-slate-200 font-display select-none overflow-hidden">
            {/* ── Title Bar ── */}
            <div className="h-9 bg-[#0e1221] flex items-center px-4 border-b border-white/5 shrink-0 drag-region">
                <div className="flex items-center gap-2">
                    <EyeOff size={14} className="text-primary" />
                    <span className="text-[11px] font-bold uppercase tracking-widest text-slate-300">Invisible Teleprompter</span>
                </div>
                <div className="ml-auto flex gap-1">
                    <button className="size-7 flex items-center justify-center hover:bg-white/5 rounded text-slate-500 text-xs">─</button>
                    <button className="size-7 flex items-center justify-center hover:bg-white/5 rounded text-slate-500 text-xs">□</button>
                    <button className="size-7 flex items-center justify-center hover:bg-red-500/20 rounded text-slate-500 hover:text-red-400 text-xs">✕</button>
                </div>
            </div>

            <div className="flex flex-1 min-h-0">
                {/* ── Sidebar ── */}
                <aside className="w-[160px] bg-[#0e1221] border-r border-white/5 flex flex-col p-4 gap-1 shrink-0">
                    <SidebarItem
                        icon={<FileText size={18} />}
                        label="Script"
                        active={activeTab === 'script'}
                        onClick={() => setActiveTab('script')}
                    />
                    <SidebarItem
                        icon={<SettingsIcon size={18} />}
                        label="Settings"
                        active={activeTab === 'settings'}
                        onClick={() => setActiveTab('settings')}
                    />
                    <SidebarItem
                        icon={<HelpCircle size={18} />}
                        label="Support"
                        active={activeTab === 'support'}
                        onClick={() => setActiveTab('support')}
                    />

                    {/* Status Card */}
                    <div className="mt-auto">
                        <div className="bg-[#141829] border border-white/5 rounded-xl p-4 mb-4">
                            <p className="text-[10px] font-extrabold uppercase tracking-[0.15em] text-primary mb-1">Status</p>
                            <div className="flex items-center gap-2">
                                <div className="size-2 rounded-full bg-green-500 animate-pulse" />
                                <span className="text-xs font-semibold text-white">Live Overlay</span>
                            </div>
                        </div>

                        <div className="flex items-center gap-3 px-2">
                            <div className="size-8 rounded-full bg-primary/20 flex items-center justify-center text-primary text-xs font-bold">P</div>
                            <div>
                                <p className="text-[11px] font-bold text-white leading-none">Pro Speaker</p>
                                <p className="text-[9px] text-slate-500">Speaker License</p>
                            </div>
                        </div>
                    </div>
                </aside>

                {/* ── Main Content ── */}
                <div className="flex flex-1 min-w-0">
                    {/* Script Editor Pane */}
                    <div className="flex-[3] flex flex-col min-w-0 border-r border-white/5">
                        {/* Editor Header */}
                        <div className="h-14 flex items-center justify-between px-6 border-b border-white/5 shrink-0">
                            <div className="flex items-center gap-3">
                                <h2 className="text-base font-bold text-white">Script Editor</h2>
                                <span className="px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-wider rounded-full bg-primary/15 text-primary border border-primary/20">
                                    Autosaved
                                </span>
                            </div>
                            <div className="flex items-center gap-2">
                                <button className="p-2 hover:bg-white/5 rounded-lg text-slate-500 hover:text-slate-300 transition-colors">
                                    <Undo size={16} />
                                </button>
                                <button className="p-2 hover:bg-white/5 rounded-lg text-slate-500 hover:text-slate-300 transition-colors">
                                    <Redo size={16} />
                                </button>
                                <button
                                    onClick={handleOpenFile}
                                    className="ml-2 flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-white text-xs font-bold hover:brightness-110 active:scale-95 transition-all shadow-lg shadow-primary/20"
                                >
                                    <Save size={14} />
                                    Save
                                </button>
                            </div>
                        </div>

                        {/* Textarea */}
                        <div className="flex-1 p-6 min-h-0">
                            <div className="h-full bg-[#141829] border border-white/5 rounded-xl overflow-hidden flex flex-col">
                                <textarea
                                    className="flex-1 w-full bg-transparent p-6 text-[15px] leading-[1.8] text-slate-300 resize-none outline-none custom-scrollbar placeholder:text-slate-700"
                                    value={script}
                                    onChange={(e) => setScript(e.target.value)}
                                    placeholder="Compose your speech here..."
                                    spellCheck={false}
                                />
                                <div className="h-10 flex items-center justify-end gap-6 px-6 border-t border-white/5 text-[10px] font-bold text-slate-500 uppercase tracking-widest shrink-0">
                                    <span>Words: {wordCount}</span>
                                    <span>Time: {readingFormatted} min</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* ── Right Panel ── */}
                    <aside className="w-[280px] bg-[#0e1221] flex flex-col overflow-y-auto custom-scrollbar shrink-0">
                        <div className="p-5 space-y-6">

                            {/* Playback Control */}
                            <Section title="Playback Control">
                                <div className="flex items-center gap-2">
                                    <button
                                        className="flex-1 py-3 rounded-lg bg-[#141829] hover:bg-[#1a1e33] border border-white/5 flex flex-col items-center gap-1 transition-colors"
                                    >
                                        <SkipBack size={18} className="text-slate-400" />
                                        <span className="text-[9px] font-bold text-slate-500">Start</span>
                                    </button>
                                    <button
                                        onClick={handlePlayPause}
                                        className="flex-[2] py-3 rounded-lg bg-[#1a1e33] hover:bg-[#222744] border border-primary/20 flex flex-col items-center gap-1 transition-colors"
                                    >
                                        {isPlaying ? <Pause size={22} className="text-white" /> : <Play size={22} className="text-white ml-0.5" />}
                                        <span className="text-[10px] font-bold text-slate-300">{isPlaying ? 'Pause' : 'Play Script'}</span>
                                    </button>
                                    <button
                                        onClick={handleReset}
                                        className="flex-1 py-3 rounded-lg bg-[#141829] hover:bg-[#1a1e33] border border-white/5 flex flex-col items-center gap-1 transition-colors"
                                    >
                                        <RotateCcw size={18} className="text-slate-400" />
                                        <span className="text-[9px] font-bold text-slate-500">Reset</span>
                                    </button>
                                </div>
                            </Section>

                            {/* Scroll Speed */}
                            <Section title="">
                                <SliderControl
                                    icon="⚡"
                                    label="Scroll Speed"
                                    value={settings.speed}
                                    suffix="x"
                                    min={1}
                                    max={20}
                                    onChange={(v) => setSettings({ ...settings, speed: v })}
                                    leftLabel="SLOW"
                                    rightLabel="FAST"
                                />

                                <div className="mt-5" />

                                <SliderControl
                                    icon="𝐓𝐓"
                                    label="Font Size"
                                    value={settings.fontSize}
                                    suffix="px"
                                    min={16}
                                    max={100}
                                    onChange={(v) => setSettings({ ...settings, fontSize: v })}
                                />

                                <div className="mt-5" />

                                <SliderControl
                                    icon="◉"
                                    label="Overlay Opacity"
                                    value={settings.opacity}
                                    suffix="%"
                                    min={10}
                                    max={100}
                                    onChange={(v) => setSettings({ ...settings, opacity: v })}
                                />
                            </Section>

                            {/* Font Family + Theme Colors */}
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <p className="text-[9px] font-extrabold text-slate-500 uppercase tracking-[0.15em] mb-2">Font Family</p>
                                    <select
                                        value={settings.fontFamily}
                                        onChange={(e) => setSettings({ ...settings, fontFamily: e.target.value })}
                                        className="w-full bg-[#141829] border border-white/5 rounded-lg px-3 py-2 text-xs text-slate-300 outline-none cursor-pointer"
                                    >
                                        <option value="Inter">Inter (UI)</option>
                                        <option value="Georgia">Georgia</option>
                                        <option value="Courier New">Courier New</option>
                                        <option value="Arial">Arial</option>
                                        <option value="Times New Roman">Times New Roman</option>
                                    </select>
                                </div>
                                <div>
                                    <p className="text-[9px] font-extrabold text-slate-500 uppercase tracking-[0.15em] mb-2">Theme Colors</p>
                                    <div className="flex gap-2 items-center">
                                        <input
                                            type="color"
                                            value={settings.textColor}
                                            onChange={(e) => setSettings({ ...settings, textColor: e.target.value })}
                                            className="size-8 rounded-full bg-transparent border border-white/10 cursor-pointer"
                                            title="Text color"
                                        />
                                        <input
                                            type="color"
                                            value={settings.bgColor}
                                            onChange={(e) => setSettings({ ...settings, bgColor: e.target.value })}
                                            className="size-8 rounded-full bg-transparent border border-white/10 cursor-pointer"
                                            title="Background color"
                                        />
                                    </div>
                                    <div className="flex gap-6 mt-1">
                                        <span className="text-[8px] font-bold text-slate-600 uppercase">Text</span>
                                        <span className="text-[8px] font-bold text-slate-600 uppercase">BG</span>
                                    </div>
                                </div>
                            </div>

                            {/* Toggles */}
                            <div className="bg-[#141829] border border-white/5 rounded-xl divide-y divide-white/5">
                                <ToggleRow
                                    label="Mirror Mode"
                                    description="Horizontal Flip (Teleprompter Glass)"
                                    active={settings.isMirrored}
                                    onToggle={() => setSettings({ ...settings, isMirrored: !settings.isMirrored })}
                                />
                                <ToggleRow
                                    label="Invert Vertically"
                                    description="Rotate text 180 degrees"
                                    active={settings.isInverted}
                                    onToggle={() => setSettings({ ...settings, isInverted: !settings.isInverted })}
                                />
                                <ToggleRow
                                    label="Overlay Visibility"
                                    description="Show/Hide the floating window"
                                    active={isOverlayVisible}
                                    onToggle={toggleOverlay}
                                />
                            </div>

                            {/* Hotkeys */}
                            <Section title="Hotkeys">
                                <div className="grid grid-cols-2 gap-x-4 gap-y-2">
                                    <HotkeyRow label="Play/Pause" keys="Space" />
                                    <HotkeyRow label="Scroll Up/Dn" keys="Arrows" />
                                    <HotkeyRow label="Reset Script" keys="R" />
                                    <HotkeyRow label="Toggle Window" keys="C+S+T" />
                                </div>
                            </Section>
                        </div>
                    </aside>
                </div>
            </div>

            {/* ── Footer / Status Bar ── */}
            <div className="h-7 bg-[#0a0d18] border-t border-white/5 flex items-center justify-between px-5 shrink-0">
                <div className="flex items-center gap-4 text-[9px] font-bold text-slate-600 uppercase tracking-widest">
                    <span className="flex items-center gap-1.5">
                        <span className="text-slate-500">■</span> Connected to Overlay 01
                    </span>
                    <span className="flex items-center gap-1.5">
                        <span className="text-slate-500">⏱</span> {formatTime(elapsedSeconds)}
                    </span>
                </div>
                <span className="text-[9px] font-bold text-slate-600 uppercase tracking-widest">
                    V2.4.0 • Invisible Teleprompter Pro
                </span>
            </div>
        </div>
    )
}

/* ── Sub-components ── */

function SidebarItem({ icon, label, active, onClick }: { icon: React.ReactNode; label: string; active: boolean; onClick: () => void }) {
    return (
        <button
            onClick={onClick}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold transition-colors w-full text-left ${active ? 'bg-primary/10 text-primary' : 'text-slate-500 hover:bg-white/5 hover:text-slate-300'
                }`}
        >
            {icon}
            {label}
        </button>
    )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
    return (
        <div>
            {title && (
                <h3 className="text-[9px] font-extrabold text-slate-500 uppercase tracking-[0.15em] mb-3">{title}</h3>
            )}
            {children}
        </div>
    )
}

function SliderControl({
    icon,
    label,
    value,
    suffix,
    min,
    max,
    onChange,
    leftLabel,
    rightLabel,
}: {
    icon: string
    label: string
    value: number
    suffix: string
    min: number
    max: number
    onChange: (v: number) => void
    leftLabel?: string
    rightLabel?: string
}) {
    return (
        <div>
            <div className="flex justify-between items-center mb-2">
                <span className="text-xs font-bold text-slate-300 flex items-center gap-2">
                    <span className="text-primary text-sm">{icon}</span> {label}
                </span>
                <span className="text-xs font-bold text-primary">{value}{suffix}</span>
            </div>
            <input
                type="range"
                min={min}
                max={max}
                value={value}
                onChange={(e) => onChange(parseInt(e.target.value))}
                className="w-full h-1.5 bg-[#1e2240] rounded-full appearance-none cursor-pointer accent-primary"
            />
            {leftLabel && rightLabel && (
                <div className="flex justify-between mt-1">
                    <span className="text-[8px] font-bold text-slate-600 uppercase">{leftLabel}</span>
                    <span className="text-[8px] font-bold text-slate-600 uppercase">{rightLabel}</span>
                </div>
            )}
        </div>
    )
}

function ToggleRow({
    label,
    description,
    active,
    onToggle,
}: {
    label: string
    description: string
    active: boolean
    onToggle: () => void
}) {
    return (
        <div className="flex items-center justify-between px-4 py-3">
            <div>
                <p className="text-xs font-bold text-white">{label}</p>
                <p className="text-[9px] text-slate-500">{description}</p>
            </div>
            <button
                onClick={onToggle}
                className={`w-10 h-[22px] rounded-full p-[3px] transition-colors ${active ? 'bg-primary' : 'bg-slate-700'}`}
            >
                <div className={`size-4 rounded-full bg-white transition-transform ${active ? 'translate-x-4' : ''}`} />
            </button>
        </div>
    )
}

function HotkeyRow({ label, keys }: { label: string; keys: string }) {
    return (
        <div className="flex items-center justify-between">
            <span className="text-[9px] font-bold text-slate-500 uppercase">{label}</span>
            <kbd className="px-2 py-0.5 bg-[#1a1e33] border border-white/10 rounded text-[10px] font-bold text-slate-300">
                {keys}
            </kbd>
        </div>
    )
}
