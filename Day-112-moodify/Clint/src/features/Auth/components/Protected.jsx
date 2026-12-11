import { useAuth } from '../hooks/useAuth'
import { Navigate } from 'react-router'
import Loading from './Loading'

function Protected({ children }) {
    const {user, loading} = useAuth()

    if(loading) {
            return <Loading fullScreen />
    }

    if(!loading && !user) {
            return <Navigate to="/login" replace />
        }

  return children
}

export default Protected
