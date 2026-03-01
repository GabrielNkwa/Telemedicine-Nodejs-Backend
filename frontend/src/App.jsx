import { BrowserRouter, Routes, Route, data } from "react-router-dom";
import SignupPage from './pages/SignupPage'
import HomePage from './pages/HomePage'
import './App.css'

const  App = () => {

  return (
    <BrowserRouter >
      <Routes>
        <Route path="/">
          <Route index element={<HomePage />} />
          <Route path="signup" element={<SignupPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
