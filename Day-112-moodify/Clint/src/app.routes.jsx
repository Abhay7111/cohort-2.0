import {createBrowserRouter} from "react-router"
import Login from "./features/Auth/pages/login"
import Register from "./features/Auth/pages/register"
import Protected from "./features/Auth/components/Protected"
import Home from "./features/home/pages/Home"
import SongUpload from "./features/home/pages/SongUpload"

export const router = createBrowserRouter([
    {path: '/', element: <Protected><Home/></Protected>},
    {path: '/songs/upload', element: <Protected><SongUpload/></Protected>},
    {path: '/login', element: <Login/>},
    {path: '/register', element: <Register/>},
])