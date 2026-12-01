import DataComponent from './components/DataComponent'
import ErrorComponent from './components/ErrorComponent'
import LoadingComponent from './components/LoadingComponent'
import './App.css'

function App() {
  return (
    <main className="app">
      <h1>useJsonFetch</h1>
      <DataComponent />
      <ErrorComponent />
      <LoadingComponent />
    </main>
  )
}

export default App
