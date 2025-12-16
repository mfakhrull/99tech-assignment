import { CurrencySwapForm } from "@/components/CurrencySwapForm"
import { Header } from "@/components/Header"
import { Footer } from "@/components/Footer"
import { Toaster } from "@/components/ui/sonner"

function App() {
  return (
    <div className="min-h-screen bg-linear-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center p-4">
      <div className="w-full max-w-120">
        <Header />
        <CurrencySwapForm />
        <Footer />
      </div>
      <Toaster />
    </div>
  )
}

export default App