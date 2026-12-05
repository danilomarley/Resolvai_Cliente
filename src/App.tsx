import { Toaster } from 'sonner'
import { AppRoutes } from './routes'

function App() {
  return (
    <>
      <AppRoutes />
      <Toaster
        position="bottom-right"
        richColors
        closeButton
        toastOptions={{
          className: 'font-sans text-sm',
        }}
      />
    </>
  )
}

export default App
