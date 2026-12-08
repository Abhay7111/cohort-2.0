import {createBrowserRouter} from "react-router"
import Login from "./features/Auth/pages/login"
import Register from "./features/Auth/pages/register"
import { FaceExpressionDetector } from "./features/Expression/Component/fileExpression"
import Protected from "./features/Auth/components/Protected"

export const router = createBrowserRouter([
    {path: '/', element: <Protected><h1>Hello World</h1></Protected>},
    {path: '/detect', element: <FaceExpressionDetector/>},
    {path: '/login', element: <Login/>},
    {path: '/register', element: <Register/>},
])