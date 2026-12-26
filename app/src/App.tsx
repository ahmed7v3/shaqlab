import { useCallback, useEffect, useState } from 'react'
import { Shell } from './components/Shell'
import Home from './screens/Home'
import Palette from './screens/Palette'
import FloatDemo from './screens/FloatDemo'
import Library from './screens/Library'
import Vault from './screens/Vault'
import ShotEditor from './screens/ShotEditor'
import Models from './screens/Models'
import Settings from './screens/Settings'
import Onboarding from './screens/Onboarding'
import ToolRunner from './screens/ToolRunner'
import { applyTheme, getState } from './lib/store'
import { TOOLS } from './lib/tools/registry'

const ROUTES = ['home', 'palette', 'float', 'library', 'vault', 'shot', 'models', 'settings', 'onboarding', 'tool']

function readRoute(): { route: string; tool?: string } {
  const hash = window.location.hash.replace(/^#\/?/, '')
  const [route, tool] = hash.split('/')
  if (!route) return { route: 'home' }
  return { route: ROUTES.includes(route) ? route : 'home', tool }
}

export default function App() {
  const [nav, setNav] = useState(readRoute)
  const state = getState()

  useEffect(() => {
    applyTheme(state.settings.theme)
  }, [state.settings.theme])

  useEffect(() => {
    const onHash = () => setNav(readRoute())
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  const go = useCallback((route: string, tool?: string) => {
    window.location.hash = `#/${route}${tool ? `/${tool}` : ''}`
    setNav({ route, tool })
  }, [])

  const openTool = useCallback((id: string) => go('tool', id), [go])

  if (nav.route === 'float') {
    return (
      <div className="stage">
        <FloatDemo />
      </div>
    )
  }

  return (
    <Shell route={nav.route} onRoute={(r) => go(r)} usage={state.usage} counts={{ library: TOOLS.length, vault: state.vault.length }}>
      {nav.route === 'home' && <Home onOpenTool={openTool} onRoute={go} />}
      {nav.route === 'palette' && <Palette onOpenTool={openTool} />}
      {nav.route === 'library' && <Library onOpenTool={openTool} />}
      {nav.route === 'vault' && <Vault />}
      {nav.route === 'shot' && <ShotEditor />}
      {nav.route === 'models' && <Models />}
      {nav.route === 'settings' && <Settings />}
      {nav.route === 'onboarding' && <Onboarding />}
      {nav.route === 'tool' && nav.tool && <ToolRunner toolId={nav.tool} onBack={() => go('library')} />}
    </Shell>
  )
}
