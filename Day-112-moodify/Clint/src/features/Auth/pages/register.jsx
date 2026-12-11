import '../../../globle/form.scss'
import FormGroup from '../components/FormGroup'
import {Link} from "react-router"
import { useAuth } from '../hooks/useAuth' 
import { useNavigate } from 'react-router'
import { useState } from 'react'
import Loading from '../components/Loading'
import Message from '../components/Message'

function Register() {

    const {loading, handelRegister} = useAuth()
    const [username, setUsername] = useState()
    const [email, setEmail] = useState()
    const [password, setPassword] = useState()
    const [serverMessage, setServerMessage] = useState()

    const navigate = useNavigate()

    async function handelSubmit(e) {
        e.preventDefault()
        try{await handelRegister({username, email, password})
        navigate("/")
        } catch(error) {
            setServerMessage(error.response?.data?.message)
        }
    }

  return (
    <main className="auth-page">
      <h1>Register</h1>
      <form onSubmit={handelSubmit}>
        <FormGroup 
            value={username}
            type="text"
            onChange={(e) => setUsername(e.target.value)}
            lable="Username" placeholder="Enter your username" />
        <FormGroup 
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            type="email"
            lable="Email" placeholder="Enter your email" />
        <FormGroup 
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            type="password"
            lable="Password" placeholder="Enter your password" />
        <button type="submit">Register</button>
      </form>
      <p>Already have an account? <Link to="/login">Login</Link></p>
        <div className='message-loading'>
            {serverMessage ? <Message serverMessage={serverMessage}/> : loading && <Loading/>}
        </div>
    </main>
  )
}

export default Register
