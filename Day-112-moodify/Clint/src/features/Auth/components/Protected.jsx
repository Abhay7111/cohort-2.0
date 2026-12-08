import { useAuth } from '../hooks/useAuth'
import {useNavigate} from 'react-router'
import Loading from './Loading'

function Protected({ children }) {
    const {user, loading} = useAuth()
    const navigate = useNavigate()

    if(loading) {
        return <p><Loading/></p>
    }

    if(!loading && !user) {
            return navigate('/login')
        }

  return children
}

export default Protected
