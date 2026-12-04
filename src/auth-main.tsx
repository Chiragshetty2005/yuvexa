import React from 'react'
import ReactDOM from 'react-dom/client'

import '@fontsource/instrument-sans/400.css'
import '@fontsource/instrument-sans/500.css'
import '@fontsource/instrument-sans/600.css'
import '@fontsource/instrument-sans/700.css'
import '@fontsource/ibm-plex-mono/400.css'
import '@fontsource/ibm-plex-mono/500.css'

import './styles.css'
import './auth.css'
import AuthPage from './AuthPage'
import { MotionConfig } from './lib/motion'

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <MotionConfig reducedMotion="user">
      <AuthPage />
    </MotionConfig>
  </React.StrictMode>,
)
