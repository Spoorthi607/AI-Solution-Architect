import { useState } from 'react'
import { useApp } from '@/context/AppContext'
import { cn } from '@/lib/utils'
import { AiConfigurationSection } from '@/components/AiConfigurationSection'
import {
  Sun, Moon, Monitor, User, Bell, Download, GitBranch, Info,
} from 'lucide-react'

function Toggle({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      onClick={() => onChange(!checked)}
      className={cn(
        'relative w-10 h-[22px] rounded-full transition-colors',
        checked ? 'bg-primary' : 'bg-muted'
      )}
    >
      <div className={cn(
        'absolute top-[3px] w-4 h-4 rounded-full bg-white shadow transition-transform',
        checked ? 'translate-x-[22px]' : 'translate-x-[3px]'
      )} />
    </button>
  )
}

export default function SettingsPage() {
  const { state, setTheme } = useApp()
  const [notifications, setNotifications] = useState({
    email: true, push: true, archChange: true, exportComplete: true, weeklyDigest: false,
  })
  const [exportPrefs, setExportPrefs] = useState({
    defaultFormat: 'PDF', includeMetadata: true, includeTimestamps: true, autoDownload: false,
  })
  const [diagramPrefs, setDiagramPrefs] = useState({
    theme: 'Light', showGrid: true, showMinimap: true, autoLayout: true, snapToGrid: true,
  })

  const themes = [
    { value: 'light' as const, label: 'Light', icon: Sun, desc: 'Clean, bright interface' },
    { value: 'dark' as const, label: 'Dark', icon: Moon, desc: 'Easy on the eyes' },
    { value: 'system' as const, label: 'System', icon: Monitor, desc: 'Follows OS preference' },
  ]

  return (
    <div className="space-y-6 animate-fade-in max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold">Settings</h1>
        <p className="text-sm text-muted-foreground mt-1">Customize your AI Copilot experience</p>
      </div>

      {/* AI Configuration Section */}
      <AiConfigurationSection />


      {/* Appearance */}
      <div className="bg-card rounded-xl border border-border p-5">
        <h3 className="text-sm font-semibold mb-4 flex items-center gap-2"><Sun className="w-4 h-4 text-primary" />Appearance</h3>
        <div className="grid grid-cols-3 gap-3">
          {themes.map(theme => {
            const Icon = theme.icon
            return (
              <button
                key={theme.value}
                onClick={() => setTheme(theme.value)}
                className={cn(
                  'flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all',
                  state.theme === theme.value ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/30'
                )}
              >
                <Icon className={cn('w-6 h-6', state.theme === theme.value ? 'text-primary' : 'text-muted-foreground')} />
                <span className="text-sm font-medium">{theme.label}</span>
                <span className="text-[10px] text-muted-foreground">{theme.desc}</span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Profile */}
      <div className="bg-card rounded-xl border border-border p-5">
        <h3 className="text-sm font-semibold mb-4 flex items-center gap-2"><User className="w-4 h-4 text-primary" />Profile</h3>
        <div className="flex items-center gap-4 mb-4">
          <div className="w-14 h-14 rounded-full bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center text-white text-lg font-bold">SA</div>
          <div>
            <p className="text-sm font-semibold">Solution Architect</p>
            <p className="text-xs text-muted-foreground">Enterprise Architect</p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {[
            { label: 'Name', value: 'Solution Architect' },
            { label: 'Email', value: 'architect@enterprise.com' },
            { label: 'Role', value: 'Enterprise Architect' },
            { label: 'Organization', value: 'Acme Corporation' },
          ].map(field => (
            <div key={field.label}>
              <label className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">{field.label}</label>
              <input defaultValue={field.value} className="w-full mt-1 px-3 py-2 rounded-lg border border-border bg-background text-sm outline-none focus:border-primary transition-colors" />
            </div>
          ))}
        </div>
      </div>

      {/* Notifications */}
      <div className="bg-card rounded-xl border border-border p-5">
        <h3 className="text-sm font-semibold mb-4 flex items-center gap-2"><Bell className="w-4 h-4 text-primary" />Notification Preferences</h3>
        <div className="space-y-3">
          {[
            { key: 'email', label: 'Email Notifications', desc: 'Receive email for important updates' },
            { key: 'push', label: 'Push Notifications', desc: 'Browser push notifications' },
            { key: 'archChange', label: 'Architecture Change Alerts', desc: 'Notified when architecture is modified' },
            { key: 'exportComplete', label: 'Export Completion Alerts', desc: 'Notified when exports are ready' },
            { key: 'weeklyDigest', label: 'Weekly Digest', desc: 'Weekly summary of all AI activity' },
          ].map(item => (
            <div key={item.key} className="flex items-center justify-between py-1">
              <div>
                <p className="text-sm font-medium">{item.label}</p>
                <p className="text-[10px] text-muted-foreground">{item.desc}</p>
              </div>
              <Toggle
                checked={notifications[item.key as keyof typeof notifications]}
                onChange={v => setNotifications(prev => ({ ...prev, [item.key]: v }))}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Export Preferences */}
      <div className="bg-card rounded-xl border border-border p-5">
        <h3 className="text-sm font-semibold mb-4 flex items-center gap-2"><Download className="w-4 h-4 text-primary" />Export Preferences</h3>
        <div className="space-y-3">
          <div className="flex items-center justify-between py-1">
            <div><p className="text-sm font-medium">Default Format</p></div>
            <select
              value={exportPrefs.defaultFormat}
              onChange={e => setExportPrefs(prev => ({ ...prev, defaultFormat: e.target.value }))}
              className="px-3 py-1.5 rounded-lg border border-border bg-background text-xs outline-none focus:border-primary"
            >
              <option>PDF</option><option>DOCX</option><option>PNG</option><option>JSON</option>
            </select>
          </div>
          {[
            { key: 'includeMetadata', label: 'Include Metadata', desc: 'Add generation metadata to exports' },
            { key: 'includeTimestamps', label: 'Include Timestamps', desc: 'Add timestamps to exported files' },
            { key: 'autoDownload', label: 'Auto-Download', desc: 'Automatically download after generation' },
          ].map(item => (
            <div key={item.key} className="flex items-center justify-between py-1">
              <div>
                <p className="text-sm font-medium">{item.label}</p>
                <p className="text-[10px] text-muted-foreground">{item.desc}</p>
              </div>
              <Toggle
                checked={exportPrefs[item.key as keyof typeof exportPrefs] as boolean}
                onChange={v => setExportPrefs(prev => ({ ...prev, [item.key]: v }))}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Diagram Preferences */}
      <div className="bg-card rounded-xl border border-border p-5">
        <h3 className="text-sm font-semibold mb-4 flex items-center gap-2"><GitBranch className="w-4 h-4 text-primary" />Diagram Preferences</h3>
        <div className="space-y-3">
          <div className="flex items-center justify-between py-1">
            <div><p className="text-sm font-medium">Default Theme</p></div>
            <select
              value={diagramPrefs.theme}
              onChange={e => setDiagramPrefs(prev => ({ ...prev, theme: e.target.value }))}
              className="px-3 py-1.5 rounded-lg border border-border bg-background text-xs outline-none focus:border-primary"
            >
              <option>Light</option><option>Dark</option><option>High Contrast</option>
            </select>
          </div>
          {[
            { key: 'showGrid', label: 'Show Grid', desc: 'Display grid on architecture canvas' },
            { key: 'showMinimap', label: 'Show Minimap', desc: 'Display minimap navigator' },
            { key: 'autoLayout', label: 'Auto Layout', desc: 'Automatically arrange components' },
            { key: 'snapToGrid', label: 'Snap to Grid', desc: 'Components snap to grid when moving' },
          ].map(item => (
            <div key={item.key} className="flex items-center justify-between py-1">
              <div>
                <p className="text-sm font-medium">{item.label}</p>
                <p className="text-[10px] text-muted-foreground">{item.desc}</p>
              </div>
              <Toggle
                checked={diagramPrefs[item.key as keyof typeof diagramPrefs] as boolean}
                onChange={v => setDiagramPrefs(prev => ({ ...prev, [item.key]: v }))}
              />
            </div>
          ))}
        </div>
      </div>

      {/* About */}
      <div className="bg-card rounded-xl border border-border p-5">
        <h3 className="text-sm font-semibold mb-4 flex items-center gap-2"><Info className="w-4 h-4 text-primary" />About</h3>
        <div className="grid grid-cols-2 gap-3">
          {[
            { label: 'Application', value: 'AI Solution Architect Copilot' },
            { label: 'Version', value: '2.1.0' },
            { label: 'Build', value: '2026.07.09' },
            { label: 'Engine', value: 'GPT-4o Architecture Agent' },
          ].map(item => (
            <div key={item.label} className="bg-muted/30 rounded-lg p-3">
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider">{item.label}</p>
              <p className="text-sm font-medium mt-0.5">{item.value}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
