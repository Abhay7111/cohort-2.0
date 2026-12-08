import {loginUser, registerUser, getMe, logout} from '../services/auth.api';
import { useContext, useEffect } from 'react';
import { Authcontext } from '../auth.context';

 export const useAuth = () => {
    const context = useContext(Authcontext)
    const {user, setUser, loading, setLoading} = context

    async function handelRegister({username, email, password}){
        try {
            setLoading(true)
            const data = await registerUser({username, email, password})
            setUser(data.user)
        } finally {
            setLoading(false)
        }
    }

    async function handelLogin({username, email, password}) {
        try {
            setLoading(true)
            const data = await loginUser({username, email, password})
            setUser(data.user)
        } finally {
            setLoading(false)
        }
    }

    async function handelGetMe() {
        try {
            setLoading(true)
            const data = await getMe()
            setUser(data.user)
        } finally {
            setLoading(false)
        }
    }

    async function handelLogout() {
        try {
            setLoading(true)
            const data = await logout()
            setUser(null)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        handelGetMe()
    }, [])

    return ({
        user,
        loading,
        handelLogin,
        handelRegister,
        handelGetMe,
        handelLogout
    })
 }