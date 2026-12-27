
/* Todas las páginas piden a la API por aquí: si la respuesta no es ok lanzamos
el mensaje que manda el servidor para que la página pueda mostrarlo.
Si hay sesión iniciada añadimos su token en la cabecera Authorization */
export const pedir = async ( url, options = {} ) => {

    const token = localStorage.getItem('token')

    if (token) {
        options.headers = { ...options.headers, Authorization: `Bearer ${token}` }
    }

    let respuesta

    try {
        respuesta = await fetch( url, options )
    } catch {
        throw new Error('No se ha podido conectar con el servidor')
    }

    /* Leemos el cuerpo de la respuesta; si no es JSON (por ejemplo un error del servidor) seguimos sin romper */
    const { message, data } = await respuesta.json().catch( () => ({}) )

    /* Un 401 con sesión iniciada es que el token ha caducado: avisamos al AuthProvider para que la cierre */
    if (respuesta.status === 401 && token) {
        window.dispatchEvent( new Event('sesion-caducada') )
    }

    if (!respuesta.ok) {
        throw new Error( message || 'Error del servidor' )
    }

    return data
}
