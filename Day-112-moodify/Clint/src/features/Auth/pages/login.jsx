import '../../../globle/form.scss'
import FormGroup from '../components/FormGroup'
import {Link} from "react-router"
import {useAuth} from '../hooks/useAuth'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import Loading from '../components/Loading'
import Message from '../components/Message'

function Login() {

    const {loading, handelLogin} = useAuth()
    const [username, setUsername] = useState("")
    const [password, setPassword] = useState("")
    const [serverMessage, setServerMessage] = useState("")
    const navigate = useNavigate()

    async function handelSubmit(e) {
        e.preventDefault()
        setServerMessage("")
        try{
            await handelLogin({username, password})
        navigate('/')
        } catch(error) {
            setServerMessage(
                error.response?.data?.message || "Unable to login, plese try again"
            )
        }
    }

  return (
    <main className="auth-page">
        <h1>Login</h1>
        <form onSubmit={handelSubmit}>
            <FormGroup
                value={username} 
                onChange={(e)=> setUsername(e.target.value)}
                type="text"
                lable="Username" placeholder="Enter your username" />
            <FormGroup
                value={password} 
                onChange={(e)=> setPassword(e.target.value)}
                type="password"
                lable="Password" placeholder="Enter your password" />
            <button type="submit">Login</button>
        </form>
        <p>Don't have an account? <Link to="/register">Register</Link></p>
        <div className='message-loading'>
            {serverMessage ? <Message serverMessage={serverMessage}/> : loading && <Loading/>}
        </div>
    </main>
  )
}

export default Login
