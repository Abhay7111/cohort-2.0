import {createBrowserRouter} from "react-router"
import Login from "./features/Auth/pages/login"
import Register from "./features/Auth/pages/register"
import { FaceExpressionDetector } from "./features/Expression/Component/fileExpression"
import Protected from "./features/Auth/components/Protected"
import Home from "./features/home/pages/Home"

export const router = createBrowserRouter([
    {path: '/', element: <Protected><Home/></Protected>},
    {path: '/login', element: <Login/>},
    {path: '/register', element: <Register/>},
])