
import './privacidad.css'

/* Página estática con la política de privacidad, enlazada desde el footer */
export const Privacidad = () => {

    return (
        <main className="Privacidad">
            <h1>Política de privacidad</h1>

            {/* Cada apartado lleva su título y un párrafo de texto */}
            <h2>Datos que recogemos</h2>
            <p>
                Al registrarte guardamos tu nombre, correo electrónico, teléfono y dirección,
                junto con los datos de tus mascotas y las reservas que realices. No se recogen
                más datos que los necesarios para el funcionamiento de la aplicación.
            </p>
            <p>
                Si entras con Google, recibimos de tu cuenta de Google tu nombre, tu correo, tu foto
                y un identificador que nos permite reconocerte la próxima vez. No recibimos tu contraseña.
                El botón se carga desde los servidores de Google, así que Google recibe tu visita a la
                página de acceso aunque no lo uses.
            </p>
            <p>
                Al intentar entrar guardamos también tu dirección IP, solo para limitar los intentos
                seguidos. Ese dato caduca a los 15 minutos y se borra solo.
            </p>

            <h2>Para qué los usamos</h2>
            <p>
                Los datos se utilizan únicamente para gestionar tu cuenta, poner en contacto
                a dueños y cuidadores y mostrar el historial de reservas. Nunca se ceden a
                terceros ni se usan con fines publicitarios.
            </p>

            <h2>Conservación</h2>
            <p>
                Tus datos se conservan mientras mantengas tu cuenta activa. Al tratarse de un
                proyecto académico, la base de datos puede reiniciarse periódicamente.
            </p>

            <h2>Tus derechos</h2>
            <p>
                Puedes acceder, rectificar o eliminar tus datos en cualquier momento desde la
                página Mi perfil, o escribiendo a hola@pawcare.com.
            </p>
            <p>
                Si entraste con Google, en Mi perfil puedes borrar tu cuenta. Se borran tu perfil,
                tus mascotas y todas tus reservas, con sus mensajes y opiniones, y no se puede deshacer.
                Las cuentas con contraseña son de prueba y no se pueden borrar desde la web.
            </p>
        </main>
    )
}
