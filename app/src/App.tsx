import { Routes, Route } from 'react-router'
import Home from './pages/Home'
import Predict from './pages/Predict'
import Scenarios from './pages/Scenarios'
import Analytics from './pages/Analytics'
import HistoryPage from './pages/History'
import Login from './pages/Login'
import NotFound from './pages/NotFound'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/predict" element={<Predict />} />
      <Route path="/scenarios" element={<Scenarios />} />
      <Route path="/analytics" element={<Analytics />} />
      <Route path="/history" element={<HistoryPage />} />
      <Route path="/login" element={<Login />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}
