import { TABS, type Tab } from './tabs'

const tablist = document.querySelector('nav')!
const panels = document.querySelector('main')!
// A frame is only created on the first visit of its tab, then kept, so that switching tabs loses nothing.
const frames = new Map<Tab['id'], HTMLIFrameElement>()

// The URL of the shell is `#/<tab><route>`, where the route is the hash of the frame.
function readRoute(): { tab: Tab; route: string } {
  const [, id = '', route = ''] = location.hash.match(/^#\/([^/?]*)(.*)$/) ?? []
  return { tab: TABS.find((tab) => tab.id === id) ?? TABS[0], route }
}

const routeOf = (frame: HTMLIFrameElement | undefined) => frame?.contentWindow?.location.hash.slice(1) ?? ''

function createFrame(tab: Tab, route: string): HTMLIFrameElement {
  const frame = Object.assign(document.createElement('iframe'), { id: `panel-${tab.id}`, title: tab.label, src: `/${tab.id}/${route && `#${route}`}` })
  frame.setAttribute('role', 'tabpanel')
  frame.addEventListener('load', () => {
    frame.contentWindow?.addEventListener('hashchange', () => {
      if (readRoute().tab !== tab) return
      history.replaceState(null, '', `#/${tab.id}${routeOf(frame)}`)
    })
  })
  frames.set(tab.id, frame)
  panels.append(frame)
  return frame
}

function show() {
  const { tab, route } = readRoute()
  const existing = frames.get(tab.id)
  const frame = existing ?? createFrame(tab, route)
  if (existing && route && route !== routeOf(existing)) existing.contentWindow?.location.replace(`#${route}`)
  for (const other of frames.values()) other.classList.toggle('active', other === frame)
  for (const button of tablist.querySelectorAll('button')) button.setAttribute('aria-selected', String(button.value === tab.id))
  document.title = `${tab.label} · Dev simulators`
}

tablist.append(...TABS.map((tab) => {
  const button = Object.assign(document.createElement('button'), { type: 'button', value: tab.id, textContent: tab.label })
  button.setAttribute('role', 'tab')
  button.setAttribute('aria-controls', `panel-${tab.id}`)
  button.addEventListener('click', () => { location.hash = `/${tab.id}${routeOf(frames.get(tab.id))}` })
  return button
}))

window.addEventListener('hashchange', show)
show()
