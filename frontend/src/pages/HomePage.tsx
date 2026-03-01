import { useEffect, useState } from 'react'
import { useNavigate } from "react-router-dom"
import { Logout } from "../services/apiQuery";
import { Link } from "react-router-dom"
import reactLogo from '../assets/react.svg'
import viteLogo from '/vite.svg'

const HomePage = () => {
    const [count, setCount] = useState(0)
    const navigate = useNavigate()

    const handleLogout = async () => {
        try {
            const logout = await Logout()

            if (!logout.success) {
                console.log("Logout Error", logout.error)

                return
            }

            navigate("/signup")
            console.log("Logged out successfully")

        } catch (error) {
            console.log("Logout error: ", error)
        }
    }

    return (
        <>
            <div>
                <a href="https://vite.dev" target="_blank">
                <img src={viteLogo} className="logo" alt="Vite logo" />
                </a>
                <a href="https://react.dev" target="_blank">
                <img src={reactLogo} className="logo react" alt="React logo" />
                </a>
            </div>

            <h1>Vite + React</h1>

            <div className="card">
                <button onClick={() => handleLogout() }>
                    Logout
                </button>
                <p>
                Edit <code>src/App.jsx</code> and save to test HMR
                </p>
            </div>

            <div className="card">
                <Link to="/signup">
                Sign Up
                </Link>
            </div>

            <p className="read-the-docs">
                Click on the Vite and React logos to learn more
            </p>
        </>
    )
}

export default HomePage

