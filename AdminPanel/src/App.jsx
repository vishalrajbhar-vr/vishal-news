import React from 'react'
import AppRoutes from './routes/AppRoutes'
import { LanguageProvider } from './context/LanguageContext'
import { SuperAdminAuthProvider } from './context/SuperAdminAuthContext'
import { ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'

function App() {
  return (
    <LanguageProvider>
      <SuperAdminAuthProvider>
        <AppRoutes/>
        <ToastContainer
          position="top-right"
          autoClose={3500}
          newestOnTop
          closeOnClick
          pauseOnFocusLoss
          draggable
          pauseOnHover
          theme="light"
        />
      </SuperAdminAuthProvider>
    </LanguageProvider>
  )
}

export default App