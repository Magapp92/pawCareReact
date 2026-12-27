
import { useRef, useState, useContext } from 'react'
import { useNavigate } from 'react-router-dom'
import { AuthContext } from '@context/auth-context'
import { pedir } from '@components/peticiones/peticiones'
import { BotonGoogle } from '@components/boton-google/boton-google'
import "./login.css"

export const Login = () => {
    
    const { iniciarSesion, aviso } = useContext( AuthContext )

    const navigate = useNavigate()

    const { VITE_EXPRESS } = import.meta.env

    const formulario = useRef(null)

    /* Mensaje de error visible si el login falla */
    const [ error, setError ] = useState('')

    const entrar = async ( e ) => {
        e.preventDefault()
        setError('')

        const { email, password, perfil } = formulario.current

        const datos = {
            email: email.value,
            password: password.value,
            rol: perfil.value
        }

        const options = {
            method: 'POST',
            headers: {
                "Content-type" : "application/json"
            },
            body : JSON.stringify( datos )
        }

        try {
            const data = await pedir( `${VITE_EXPRESS}/login`, options )

            iniciarSesion( data )

            if ( data.rol === 'cuidador' ){
                navigate('/panel')
            } else {
                navigate('/')
            }
        } catch (fallo) {
            /* 401: credenciales incorrectas · 503: base de datos no disponible · sin red: su mensaje */
            setError( fallo.message )
        }
    }

    /* El botón de Google nos da su token; la API lo comprueba y devuelve la misma sesión que el formulario.
    A la página de después lleva el Wrapper de app.jsx: Mi perfil la primera vez, Inicio las siguientes */
    const entrarConGoogle = async ( credential ) => {
        setError('')

        const options = {
            method: 'POST',
            headers: {
                "Content-type" : "application/json"
            },
            body : JSON.stringify({ credential })
        }

        try {
            iniciarSesion( await pedir( `${VITE_EXPRESS}/login/google`, options ) )
        } catch (fallo) {
            setError( fallo.message )
        }
    }

    return (
    <> 
        <main className="Login">
          {/* Imagen de fondo de la pantalla, decorativa */}
          <img className="Login-fondo" src="/fondo_login.webp" alt="" />
          <form className="Login-card" ref={formulario} onSubmit={entrar}>
            <h1 className="Login-h1">
                <img className="Login-logoImg" src="/PawCare.png" alt="fondo" />
                PawCare
            </h1>
            <p className="Login-subtitulo">Bienvenido a tu comunidad PawCare</p>
            {/* Aviso al volver aquí porque la sesión ha caducado o se ha borrado la cuenta */}
            { aviso && !error && <p className="Login-aviso" role="status">{aviso}</p> }
            <BotonGoogle onToken={entrarConGoogle} />
            <label className="Login-email">
                <span>Correo electrónico</span>
                <input type="email" name="email" placeholder="email@email.com" required />
            </label>
             <label className="Login-contrasena">
                <span>Contraseña</span>
                <input type="password" name="password" placeholder="Tu contraseña" required />
            </label>
            <label className="Login-perfil">
                <span>Tipo de perfil</span>
                  <select name="perfil" defaultValue="" required>
                    {/* hidden oculta el placeholder dentro de la lista desplegable */}
                    <option value="" disabled hidden>Selecciona tu perfil</option>
                    <option value="usuario">Usuario con mascota</option>
                    <option value="cuidador">Cuidador</option>
                  </select>
            </label>
            { error && <p className="Login-error" role="alert">{error}</p> }
            <button className="Login-boton" type="submit">Iniciar sesión</button>
          </form>
        </main>
    </>
    )
}
