
import { useState, useEffect,useRef, useContext } from 'react'
import { Link } from 'react-router-dom'
import { AuthContext } from '@context/auth-context'
import { leerFoto } from '@components/fotos/fotos'
import { NOMBRES_SERVICIO } from '@const/servicios'
import { pedir } from '@components/peticiones/peticiones'
import "./perfil-usuario.css"

export const PerfilUsuario = () => {

    const { VITE_EXPRESS } = import.meta.env
    const { usuario, cerrarSesion } = useContext(AuthContext)

    const [ perfil, setPerfil ] = useState(null)
    const [ reservas, setReservas ] = useState([])
    const [ cuidadores, setCuidadores ] = useState([])
    const [ editandoDatos, setEditandoDatos ] = useState(false)
    const [ anadiendo, setAnadiendo ] = useState(false)
    /* Mensaje de error de la última petición que haya fallado */
    const [ error, setError ] = useState('')

    const formularioDatos = useRef(null)
    const formularioMascota = useRef(null)

    const getPerfil = async () => {
        try {
            const data = await pedir(`${VITE_EXPRESS}/perfiles/${usuario._id}`)

            setPerfil( data )
        } catch (fallo) {
            setError( fallo.message )
        }
    }

    const getReservas = async () => {
        try {
            const data = await pedir(`${VITE_EXPRESS}/reservas/usuario/${usuario._id}`)

            setReservas( data )
        } catch (fallo) {
            setError( fallo.message )
        }
    }

    const getCuidadores = async () => {
        try {
            const data = await pedir(`${VITE_EXPRESS}/cuidadores`)

            setCuidadores( data )
        } catch (fallo) {
            setError( fallo.message )
        }
    }

    useEffect(() => {
        getPerfil()
        getReservas()
        getCuidadores()
    }, [])

    const guardarDatos = async ( e ) => {
        e.preventDefault()

        const { nombre, telefono, direccion, avatar } = formularioDatos.current

        const datos = {
            nombre: nombre.value,
            telefono: telefono.value,
            direccion: direccion.value,
            avatarUrl: await leerFoto(avatar, perfil.avatarUrl)
        }

        const options = {
            method: 'PATCH',
            headers: { 
                'Content-type': 'application/json' 
            },
            body: JSON.stringify( datos )
        }
        try {
            await pedir(`${VITE_EXPRESS}/perfiles/${usuario._id}`, options)

            await getPerfil()
            setEditandoDatos(false)
        } catch (fallo) {
            setError( fallo.message )
        }
    }

    const guardarMascota = async ( e ) => {
        e.preventDefault()

        const { nombre, raza, especie, edadMeses, foto, vacunada } = formularioMascota.current

        const datos = {
            nombre: nombre.value,
            raza: raza.value,
            especie: especie.value,
            edadMeses: edadMeses.value,
            vacunada: vacunada.checked,
            fotoUrl: await leerFoto(foto)
        }

        const options = {
            method: 'POST',
            headers: { 
                'Content-type': 'application/json' 
            },
            body: JSON.stringify( datos )
        }

        try {
            await pedir(`${VITE_EXPRESS}/perfiles/${usuario._id}/mascotas`, options)

            await getPerfil()
            setAnadiendo(false)
        } catch (fallo) {
            setError( fallo.message )
        }
    }

    const editarMascota = async (_id, datos) => {

        const options = {
            method: 'PATCH',
            headers: { 
                'Content-type': 'application/json' 
            },
            body: JSON.stringify( datos )
        }

        try {
            await pedir(`${VITE_EXPRESS}/perfiles/${usuario._id}/mascotas/${_id}`, options)

            await getPerfil()
        } catch (fallo) {
            setError( fallo.message )
        }
    }

    const eliminarMascota = async (_id) => {
        const options = { 
            method: 'DELETE' 
        }
        try {
            await pedir(`${VITE_EXPRESS}/perfiles/${usuario._id}/mascotas/${_id}`, options)

            getPerfil()
        } catch (fallo) {
            setError( fallo.message )
        }
    }

    /* Al cerrar la sesión, VerificacionRuta lleva al login, que muestra el mensaje.
    Si falla, el error lo enseña BorrarCuenta junto a su botón */
    const borrarCuenta = async () => {
        await pedir(`${VITE_EXPRESS}/perfiles/${usuario._id}`, { method: 'DELETE' })

        cerrarSesion('Tu cuenta y tus datos se han borrado')
    }

    /* Si la API falla antes de tener el perfil mostramos el motivo en vez del Cargando */
    if (error && !perfil) {
        return <p className="AppLayout-error">{error}</p>
    }

    if (!perfil) {
        return <p className="MiPerfil-cargando">Cargando…</p>
    }

    /* Dividimos la página en 2 columnas: datos y últimas reservas a la izquierda, mascotas a la derecha */
    return(
        <main className="MiPerfil">
            <h1 className="MiPerfil-titulo">Mi perfil</h1>
            <p className="MiPerfil-subtitulo">Gestiona tu información personal, tus mascotas y tus reservas.</p>
            {/* Sin mascotas no se puede reservar: lo decimos aquí, donde se añaden */}
            { perfil.mascotas.length === 0 &&
                <p className="MiPerfil-aviso">Para reservar, añade tu primera mascota. Completa también tu teléfono y tu dirección en Mis datos.</p>
            }
            { error && <p className="AppLayout-error">{error}</p> }
            <div className="MiPerfil-grid">
                <div className="MiPerfil-columna">
                    <section className="MiPerfil-wrapper">
                        <div className="MiPerfil-cabecera">
                            <h2>Mis datos</h2>
                            { !editandoDatos &&
                              <button className="MiPerfil-editar" type="button" onClick={ () => setEditandoDatos(true) }>Editar</button>
                            }
                        </div>
                        { editandoDatos
                        ? <form ref={formularioDatos} onSubmit={guardarDatos}>
                            {/* Si no se elige archivo se mantiene la foto actual */}
                            <label className="MiPerfil-campo">
                                <span>Foto</span>
                                <input name="avatar" type="file" accept="image/*" />
                            </label>
                            <label className="MiPerfil-campo">
                                <span>Nombre completo</span>
                                <input name="nombre" defaultValue={perfil.nombre} />
                            </label>
                            <label className="MiPerfil-campo">
                                <span>Teléfono de contacto</span>
                                <input name="telefono" defaultValue={perfil.telefono} />
                            </label>
                            <label className="MiPerfil-campo">
                                <span>Dirección</span>
                                <input name="direccion" defaultValue={perfil.direccion} />
                            </label>
                            <div className="MiPerfil-acciones">
                                <button className="MiPerfil-cancelar" type="button" onClick={() => setEditandoDatos(false)}>Cancelar</button>
                                    <button className="MiPerfil-guardar" type="submit">Guardar cambios</button>
                            </div>
                        </form>
                        : <div className="MiPerfil-datos">
                                {/* Sin foto mostramos la imagen por defecto; las de Google se piden sin decir desde
                                qué página, porque a veces las rechaza */}
                                <img className="MiPerfil-avatar" src={perfil.avatarUrl || '/usuario-default.svg'} alt={perfil.nombre} referrerPolicy="no-referrer" />
                                <div className="MiPerfil-textos">
                                    <p className="MiPerfil-nombre">{perfil.nombre}</p>
                                    <p>{perfil.telefono}</p>
                                    <p>{perfil.direccion}</p>
                                </div>
                           </div>
                        }
                    </section>
                     <section className="MiPerfil-bloque">
                        <h2>Últimas reservas</h2>
                        { reservas.length === 0
                            ? <p>No tienes reservas todavía.</p>
                            : <ul className="MiPerfil-reservas">
                                { reservas.map(reserva => <ReservaResumen key={reserva._id} {...reserva}
                                  cuidadorActual={ cuidadores.find( ({ _id }) => _id === reserva.cuidador.cuidadorId ) } />
                                )}
                            </ul>
                        }
                        <Link className="MiPerfil-irReservas" to="/mis-reservas">Ir a mis reservas →</Link>
                    </section>
                </div>
                <section className="MiPerfil-bloque">
                    <div className="MiPerfil-cabecera">
                        <h2>Mis mascotas</h2>
                        <button className="MiPerfil-anadir" type="button" onClick={() => setAnadiendo(true)}> Añadir mascota </button>
                    </div>
                    <div className="MiPerfil-mascotas">
                        { perfil.mascotas && perfil.mascotas.map( mascota =>
                            <Mascota key={mascota._id} {...mascota} editarMascota={editarMascota} eliminarMascota={eliminarMascota} />
                        )}
                        { anadiendo &&
                            <form className="Mascota Mascota--form" ref={formularioMascota} onSubmit={guardarMascota}>
                                <input name="nombre" placeholder="Nombre" required />
                                <input name="raza" placeholder="Raza" />
                                <select name="especie">
                                    <option value="perro">Perro</option>
                                    <option value="gato">Gato</option>
                                </select>
                                <label className="Mascota-campo">
                                    <span>Edad (meses)</span>
                                    <input name="edadMeses" type="number" />
                                </label>
                                <label className="Mascota-campo">
                                    <span>Foto</span>
                                    <input name="foto" type="file" accept="image/*" />
                                </label>
                                <label className="Mascota-check">
                                    <input name="vacunada" type="checkbox" />
                                    <span>Vacunado/a</span>
                                </label>
                                <div className="Mascota-acciones">
                                    <button className="Mascota-cancelar" type="button" onClick={() => setAnadiendo(false)}>Cancelar</button>
                                    <button className="Mascota-guardar" type="submit"> Guardar </button>
                                </div>
                            </form>
                        }
                    </div>
                </section>
            </div>
            {/* Las cuentas con contraseña son de prueba y no se borran */}
            { usuario.google && <BorrarCuenta borrarCuenta={borrarCuenta} /> }
        </main>
    )
}

/* No se puede deshacer, así que el primer botón solo enseña qué se borra y pide confirmarlo */
const BorrarCuenta = ( { borrarCuenta } ) => {

    const [ confirmando, setConfirmando ] = useState(false)
    const [ borrando, setBorrando ] = useState(false)
    const [ error, setError ] = useState('')

    const borrar = async () => {
        setError('')
        setBorrando(true)

        try {
            await borrarCuenta()
        } catch (fallo) {
            setError( fallo.message )
            setBorrando(false)
        }
    }

    return (
        <section className="MiPerfil-bloque MiPerfil-borrar">
            <h2>Borrar mi cuenta</h2>
            { confirmando
            ? <>
                <p>Se borrarán tu perfil, tus mascotas y todas tus reservas, también las confirmadas, con sus mensajes y opiniones. No se puede deshacer.</p>
                { error && <p className="AppLayout-error" role="alert">{error}</p> }
                <div className="MiPerfil-acciones">
                    {/* El foco empieza en No borrar para que un Intro de más no borre nada */}
                    <button className="MiPerfil-editar" type="button" autoFocus disabled={borrando} onClick={() => setConfirmando(false)}>No borrar</button>
                    <button className="MiPerfil-cancelar" type="button" disabled={borrando} onClick={borrar}>{ borrando ? 'Borrando…' : 'Sí, borrar mi cuenta' }</button>
                </div>
              </>
            : <>
                <p>Borra tu cuenta de PawCare y todos tus datos. Tu cuenta de Google no cambia.</p>
                <div className="MiPerfil-acciones">
                    <button className="MiPerfil-cancelar" type="button" onClick={() => setConfirmando(true)}>Borrar mi cuenta</button>
                </div>
              </>
            }
        </section>
    )
}

const ReservaResumen = ( { cuidador, cuidadorActual, tipoServicio, fechaInicio, fechaFin, estado } ) => {

    const nombreCuidador = cuidadorActual?.nombre || cuidador.nombre

    return (
        <li className="MiPerfil-reserva">
            {/* Nombre, debajo el servicio y debajo las fechas y horas de la reserva */}
            <span>
                <span className="MiPerfil-cuidadorNombre">{nombreCuidador}</span>
                <span className="MiPerfil-servicio">{NOMBRES_SERVICIO[tipoServicio] || tipoServicio}</span>
                <span className="MiPerfil-fecha">{fechaInicio} / {fechaFin}</span>
            </span>
            <span className="MiPerfil-estado">{estado}</span>
        </li>
    )
}

const Mascota = ( { _id, nombre, raza, especie, edadMeses, fotoUrl, vacunada, editarMascota, eliminarMascota } ) => {

    const [ editando, setEditando ] = useState(false)
    const formulario = useRef(null)

    const guardar = async ( e ) => {
        e.preventDefault()

        const { nombre, raza, especie, edadMeses, foto, vacunada } = formulario.current

        const datos = {
            nombre: nombre.value,
            raza: raza.value,
            especie: especie.value,
            edadMeses: edadMeses.value,
            fotoUrl: await leerFoto(foto, fotoUrl),
            vacunada: vacunada.checked
        }

        await editarMascota( _id, datos )

        setEditando(false)
    }
    if (editando) {
        return (
            <form className="Mascota Mascota--form" ref={formulario} onSubmit={guardar}>
                <input name="nombre" defaultValue={nombre} placeholder="Nombre" required />
                <input name="raza" defaultValue={raza} placeholder="Raza" />
                <select name="especie" defaultValue={especie}>
                    <option value="perro"> Perro </option>
                    <option value="gato"> Gato </option>
                </select>
                <label className="Mascota-campo">
                    <span>Edad (meses)</span>
                    <input name="edadMeses" type="number" defaultValue={edadMeses} />
                </label>
                {/* Si no se elige archivo se mantiene la foto actual */}
                <label className="Mascota-campo">
                    <span>Foto</span>
                    <input name="foto" type="file" accept="image/*" />
                </label>
                <label className="Mascota-check">
                    <input name="vacunada" type="checkbox" defaultChecked={vacunada} />
                    <span>Vacunado/a</span>
                </label>
                <div className="Mascota-acciones">
                    <button className="Mascota-cancelar" type="button" onClick={() => setEditando(false)}>Cancelar</button>
                    <button className="Mascota-guardar" type="submit">Guardar</button>
                </div>
            </form>
        )
    }

    return (
        <article className="Mascota">
            <div className="Mascota-imagen">
                {/* Si la mascota no tiene foto mostramos la imagen por defecto */}
                <img src={fotoUrl || '/mascota-default.svg'} alt={nombre} loading="lazy" />
            </div>
            <div className="Mascota-cuerpo">
                <div className="Mascota-fila">
                    <h4 className="Mascota-nombre">{nombre}</h4>
                    <span className="Mascota-edad">{edadMeses} meses</span>
                </div>
                <p className="Mascota-raza">{raza}</p>
                <div className="Mascota-tags">
                    <span className="Mascota-tag">{especie}</span>
                    { vacunada && <span className="Mascota-tag Mascota-tag--ok">Vacunado/a</span> }
                </div>
                <div className="Mascota-acciones">
                    <button className="Mascota-editar" type="button" onClick={() => setEditando(true)}>Editar</button>
                    <button className="Mascota-eliminar" type="button" onClick={() => eliminarMascota(_id)}>Eliminar</button>
                </div>
            </div>
        </article>
    )
}
