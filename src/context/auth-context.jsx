
import { createContext, useEffect, useState } from 'react'

export const AuthContext = createContext()

/* Leemos la sesión guardada solo en el primer render; si alguien ha dejado
un valor mal formado en localStorage lo borramos en vez de romper la app */
const leerSesion = () => {
    try {
        return JSON.parse( localStorage.getItem('usuario') )
    } catch {
        localStorage.removeItem('usuario')
        return null
    }
}

export const AuthProvider = ({ children }) => {

    const [ usuario, setUsuario ] = useState( leerSesion )
    /* Mensaje para el login cuando la sesión se cierra sin pulsar Salir */
    const [ aviso, setAviso ] = useState('')

    const iniciarSesion = (datos) => {

        /* nuevo solo sirve para la primera redirección: si lo guardáramos, la persona seguiría yendo a Mi perfil */
        localStorage.setItem('usuario', JSON.stringify({ ...datos, nuevo: undefined }))
        /* Guardamos el token aparte para que las peticiones lo lean directamente */
        localStorage.setItem('token', datos.token)

        setAviso('')
        setUsuario(datos)
    }

    const cerrarSesion = (mensaje = '') => {

        localStorage.removeItem('usuario')
        localStorage.removeItem('token')
        
        setAviso(mensaje)
        setUsuario(null)
    }

    /* pedir() avisa con este evento si la API ya no acepta el token. Al quedar sin usuario,
    VerificacionRuta lleva al login */
    useEffect(() => {
        const caducar = () => cerrarSesion('Tu sesión ha caducado, vuelve a entrar')

        window.addEventListener('sesion-caducada', caducar)

        return () => window.removeEventListener('sesion-caducada', caducar)
    }, [])

    return (
        <AuthContext.Provider value={{ usuario, aviso, iniciarSesion, cerrarSesion }}>
            {children}
        </AuthContext.Provider>
    )
}
