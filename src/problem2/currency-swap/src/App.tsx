import { CurrencySwapForm } from "@/components/CurrencySwapForm"

function App() {
  return (
    <div className="min-h-screen bg-linear-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <CurrencySwapForm />
      </div>
    </div>
  )
}

export default App