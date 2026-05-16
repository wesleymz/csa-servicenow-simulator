import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import CSASimulator from '../simulado-csa-servicenow.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <CSASimulator />
  </StrictMode>
)
