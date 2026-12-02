import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

// ── 홈 화면에 추가한 앱(iPhone) 화면 보정 (index.css의 --vp-gap, --safe-top) ──
// 일부 iOS 버전은 홈 화면 앱에서
//  ① 화면 높이를 상태 표시줄만큼 짧게 잡아 아래에 빈 띠가 생기고
//  ② 상태 표시줄 높이(safe-area-inset-top)를 0으로 알려 줘서 위쪽 버튼이 가려져요.
// 그래서 CSS 단위로 직접 재 봐요: 100lvh(화면 전체)와 100dvh(iOS가 잡은 높이)의 차이 = 빈 띠.
function measure(css) {
  const el = document.createElement('div')
  el.style.cssText = `position:fixed;left:0;top:0;width:1px;visibility:hidden;pointer-events:none;${css}`
  document.body.appendChild(el)
  const r = el.getBoundingClientRect()
  const top = parseFloat(getComputedStyle(el).paddingTop) || 0
  el.remove()
  return { h: r.height, top }
}
function fitStandalone() {
  const root = document.documentElement
  const ios = window.navigator.standalone === true || /iPhone|iPad|iPod/.test(navigator.userAgent)
  const standalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true
  const portrait = window.innerHeight > window.innerWidth
  if (!document.body || !standalone || !ios || !portrait) {
    root.style.setProperty('--vp-gap', '0px')
    root.style.removeProperty('--safe-top')
    return
  }
  const full = measure('height:100lvh').h
  const dyn = measure('height:100dvh').h
  const byUnits = full - dyn
  const byScreen = window.screen.height - window.innerHeight
  let gap = Math.round(Math.max(byUnits, byScreen, 0))
  if (gap > 100) gap = 0 // 키보드 등으로 생긴 큰 차이는 무시
  root.style.setProperty('--vp-gap', `${gap}px`)

  const envTop = measure('height:0;padding-top:env(safe-area-inset-top,0px)').top
  if (envTop > 0) root.style.removeProperty('--safe-top')
  else root.style.setProperty('--safe-top', `${gap > 0 ? gap : 47}px`) // iOS가 0으로 알려 줄 때: 상태 표시줄 높이로
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fitStandalone)
else fitStandalone()
window.addEventListener('resize', fitStandalone)
window.addEventListener('orientationchange', () => setTimeout(fitStandalone, 300))
window.addEventListener('pageshow', fitStandalone)

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
