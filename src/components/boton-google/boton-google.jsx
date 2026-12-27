
import { useEffect, useRef, useState } from 'react'
import './boton-google.css'

const { VITE_GOOGLE_CLIENT_ID } = import.meta.env

/* Google pide preparar su librería una sola vez por página, así que guardamos aquí fuera la carga
del script y la función que recibe el token; el componente solo cambia esa función */
let carga = null
let alRecibir = null

/* Añade el script de Google la primera vez que se muestra el botón y lo deja preparado */
const cargarGoogle = () => {

    if (carga) return carga

    carga = new Promise( (resolve, reject) => {

        const script = document.createElement('script')
        script.src = 'https://accounts.google.com/gsi/client'
        script.async = true

        script.onload = () => {
            window.google.accounts.id.initialize({
                client_id: VITE_GOOGLE_CLIENT_ID,
                callback: ({ credential }) => alRecibir?.(credential)
            })
            resolve()
        }

        /* Si falla lo olvidamos para poder intentarlo otra vez al volver al login */
        script.onerror = () => {
            carga = null
            script.remove()
            reject()
        }

        document.head.append(script)
    })

    return carga
}

/* Botón oficial de Google. Al elegir la cuenta llama a onToken con el token que hay que mandar a la API */
export const BotonGoogle = ({ onToken }) => {

    const hueco = useRef(null)

    const [ fallo, setFallo ] = useState(false)

    /* Siempre avisamos a la función del último render, y a ninguna al salir del login */
    useEffect(() => {
        alRecibir = onToken

        return () => { alRecibir = null }
    }, [onToken])

    useEffect(() => {

        if (!VITE_GOOGLE_CLIENT_ID) return

        let montado = true

        cargarGoogle()
            .then(() => {
                if (!montado) return

                /* Google dibuja el botón dentro del hueco; su ancho va en píxeles y 400 es el máximo */
                window.google.accounts.id.renderButton( hueco.current, {
                    type: 'standard',
                    size: 'large',
                    text: 'continue_with',
                    locale: 'es',
                    width: Math.min( hueco.current.offsetWidth, 400 )
                })
            })
            .catch(() => montado && setFallo(true))

        return () => { montado = false }
    }, [])

    /* Sin el ID de cliente no hay botón: queda el formulario de siempre */
    if (!VITE_GOOGLE_CLIENT_ID) return null

    return (
        <div className="BotonGoogle">
            { fallo
                ? <p className="BotonGoogle-aviso">No se ha podido cargar el acceso con Google. Revisa tu conexión o el bloqueador de anuncios.</p>
                : <div className="BotonGoogle-hueco" ref={hueco}></div>
            }
            <p className="BotonGoogle-ayuda">¿Tienes mascota y eres nuevo? Tu cuenta se crea sola la primera vez.</p>
            <p className="BotonGoogle-separador">o con tu correo</p>
        </div>
    )
}
