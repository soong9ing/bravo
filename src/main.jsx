import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

// 홈 화면에 추가한 앱(iPhone)에서 화면 높이가 상태 표시줄만큼 짧게 잡히는 문제 보정
// → 실제 화면 높이와의 차이를 --vp-gap에 넣어요 (index.css 참고). 문제가 없으면 0이에요.
function fitStandaloneHeight() {
  const standalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true
  const portrait = window.innerHeight > window.innerWidth
  const gap = standalone && portrait ? Math.round(window.screen.height - window.innerHeight) : 0
  // 키보드가 열렸을 때처럼 큰 차이는 무시해요 (상태 표시줄 높이 정도만 메워요)
  const fill = gap > 0 && gap <= 100 ? gap : 0
  document.documentElement.style.setProperty('--vp-gap', `${fill}px`)
}
fitStandaloneHeight()
window.addEventListener('resize', fitStandaloneHeight)
window.addEventListener('orientationchange', fitStandaloneHeight)

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
