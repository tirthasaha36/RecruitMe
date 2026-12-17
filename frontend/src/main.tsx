import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { ClerkProvider } from '@clerk/clerk-react'
import { Analytics } from '@vercel/analytics/react'
import './index.css'
import App from './App.tsx'

const PUBLISHABLE_KEY = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY

const root = createRoot(document.getElementById('root')!)

if (!PUBLISHABLE_KEY) {
  root.render(
    <>
      <div className="min-h-screen bg-[#122026] px-6 py-24 text-center text-[#FBE9D0]">
        <h1 className="text-3xl font-bold">RecruitMe is not configured</h1>
        <p className="mx-auto mt-4 max-w-lg text-sm leading-6 text-[#90AEAD]">
          Add VITE_CLERK_PUBLISHABLE_KEY to the Vercel project environment variables, then redeploy.
        </p>
      </div>
      <Analytics />
    </>
  )
} else {
  root.render(
    <StrictMode>
      <ClerkProvider publishableKey={PUBLISHABLE_KEY} afterSignOutUrl="/">
        <App />
      </ClerkProvider>
      <Analytics />
    </StrictMode>,
  )
}
