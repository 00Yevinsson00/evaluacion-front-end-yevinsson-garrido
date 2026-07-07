/**
 * formulario.js - Script para la validación del formulario (formulario.html)
 * 
 * Funcionalidades:
 * - Validación en tiempo real de todos los campos
 * - Validaciones específicas según el tipo de dato
 * - Mensajes de error claros y descriptivos
 * - Simulación de envío de datos a API
 * - Almacenamiento en localStorage
 * - Interfaz responsiva y profesional
 */

// Expresiones regulares para validación
const REGEX = {
    nombre: /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]{3,}$/,
    usuario: /^[a-zA-Z0-9_]{3,}$/,
    email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    url: /^(https?:\/\/)?([\da-z\.-]+)\.([a-z\.]{2,6})([\/\w \.-]*)*\/?$/i,
    fecha: /^\d{4}-\d{2}-\d{2}$/
};

// Mensajes de validación
const MENSAJES = {
    nombre: {
        requerido: 'El nombre es obligatorio',
        minimo: 'El nombre debe tener al menos 3 caracteres',
        formato: 'El nombre solo debe contener letras y espacios'
    },
    usuario: {
        requerido: 'El usuario es obligatorio',
        minimo: 'El usuario debe tener al menos 3 caracteres',
        formato: 'El usuario solo puede contener letras, números y guiones bajos'
    },
    fecha: {
        requerido: 'La fecha de ingreso es obligatoria',
        formato: 'La fecha debe estar en formato válido',
        futura: 'La fecha de ingreso no puede ser futura'
    },
    email: {
        requerido: 'El email es obligatorio',
        formato: 'El email debe tener un formato válido (usuario@servidor.com)'
    },
    sitio: {
        requerido: 'El sitio web es obligatorio',
        formato: 'El sitio web debe tener un formato válido (https://ejemplo.com)'
    }
};

/**
 * Inicialización del documento
 */
$(document).ready(function() {
    console.log('=== Inicializando Formulario ===');
    
    // Asignar eventos
    $('#formularioRegistro').on('submit', validarYEnviarFormulario);
    $('#btnCancelar').on('click', limpiarFormulario);
    
    // Validación en tiempo real (blur)
    $('#nombre').on('blur', validarNombre);
    $('#usuario').on('blur', validarUsuario);
    $('#fechaIngreso').on('blur', validarFecha);
    $('#email').on('blur', validarEmail);
    $('#sitioWeb').on('blur', validarSitioWeb);
    
    // Validación en tiempo real (input) para feedback visual
    $('#nombre').on('input', function() {
        if ($(this).val().length > 0) validarNombre();
    });
    $('#usuario').on('input', function() {
        if ($(this).val().length > 0) validarUsuario();
    });
    $('#email').on('input', function() {
        if ($(this).val().length > 0) validarEmail();
    });
    $('#sitioWeb').on('input', function() {
        if ($(this).val().length > 0) validarSitioWeb();
    });
    
    console.log('Formulario inicializado correctamente');
});

/**
 * Función principal para validar y enviar el formulario
 * @param {Event} e - Evento del formulario
 */
function validarYEnviarFormulario(e) {
    e.preventDefault();
    console.log('Validando formulario...');
    
    // Limpiar mensajes previos
    limpiarMensajes();
    
    // Validar todos los campos
    let esValido = true;
    
    esValido = validarNombre() && esValido;
    esValido = validarUsuario() && esValido;
    esValido = validarFecha() && esValido;
    esValido = validarEmail() && esValido;
    esValido = validarSitioWeb() && esValido;
    
    // Si es válido, enviar datos
    if (esValido) {
        console.log('Formulario válido. Enviando datos...');
        enviarDatos();
    } else {
        console.log('Formulario contiene errores');
        mostrarAlerta('danger', 'Errores en el formulario', 
                     'Por favor, corrige los errores antes de enviar');
    }
}

/**
 * Validar campo Nombre
 * @returns {Boolean} - true si es válido, false si no
 */
function validarNombre() {
    const nombre = $('#nombre').val().trim();
    const errorDiv = $('#errorNombre');
    
    // Validar si está vacío
    if (nombre === '') {
        mostrarErrorCampo($('#nombre'), errorDiv, MENSAJES.nombre.requerido);
        return false;
    }
    
    // Validar longitud mínima
    if (nombre.length < 3) {
        mostrarErrorCampo($('#nombre'), errorDiv, MENSAJES.nombre.minimo);
        return false;
    }
    
    // Validar formato
    if (!REGEX.nombre.test(nombre)) {
        mostrarErrorCampo($('#nombre'), errorDiv, MENSAJES.nombre.formato);
        return false;
    }
    
    // Campo válido
    mostrarCampoValido($('#nombre'), errorDiv);
    return true;
}

/**
 * Validar campo Usuario
 * @returns {Boolean} - true si es válido, false si no
 */
function validarUsuario() {
    const usuario = $('#usuario').val().trim();
    const errorDiv = $('#errorUsuario');
    
    // Validar si está vacío
    if (usuario === '') {
        mostrarErrorCampo($('#usuario'), errorDiv, MENSAJES.usuario.requerido);
        return false;
    }
    
    // Validar longitud mínima
    if (usuario.length < 3) {
        mostrarErrorCampo($('#usuario'), errorDiv, MENSAJES.usuario.minimo);
        return false;
    }
    
    // Validar formato
    if (!REGEX.usuario.test(usuario)) {
        mostrarErrorCampo($('#usuario'), errorDiv, MENSAJES.usuario.formato);
        return false;
    }
    
    // Campo válido
    mostrarCampoValido($('#usuario'), errorDiv);
    return true;
}

/**
 * Validar campo Fecha de Ingreso
 * @returns {Boolean} - true si es válido, false si no
 */
function validarFecha() {
    const fecha = $('#fechaIngreso').val();
    const errorDiv = $('#errorFecha');
    
    // Validar si está vacío
    if (fecha === '') {
        mostrarErrorCampo($('#fechaIngreso'), errorDiv, MENSAJES.fecha.requerido);
        return false;
    }
    
    // Validar formato
    if (!REGEX.fecha.test(fecha)) {
        mostrarErrorCampo($('#fechaIngreso'), errorDiv, MENSAJES.fecha.formato);
        return false;
    }
    
    // Validar que no sea futura
    const fechaObj = new Date(fecha);
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    
    if (fechaObj > hoy) {
        mostrarErrorCampo($('#fechaIngreso'), errorDiv, MENSAJES.fecha.futura);
        return false;
    }
    
    // Campo válido
    mostrarCampoValido($('#fechaIngreso'), errorDiv);
    return true;
}

/**
 * Validar campo Email
 * @returns {Boolean} - true si es válido, false si no
 */
function validarEmail() {
    const email = $('#email').val().trim();
    const errorDiv = $('#errorEmail');
    
    // Validar si está vacío
    if (email === '') {
        mostrarErrorCampo($('#email'), errorDiv, MENSAJES.email.requerido);
        return false;
    }
    
    // Validar formato
    if (!REGEX.email.test(email)) {
        mostrarErrorCampo($('#email'), errorDiv, MENSAJES.email.formato);
        return false;
    }
    
    // Campo válido
    mostrarCampoValido($('#email'), errorDiv);
    return true;
}

/**
 * Validar campo Sitio Web
 * @returns {Boolean} - true si es válido, false si no
 */
function validarSitioWeb() {
    const sitio = $('#sitioWeb').val().trim();
    const errorDiv = $('#errorSitio');
    
    // Validar si está vacío
    if (sitio === '') {
        mostrarErrorCampo($('#sitioWeb'), errorDiv, MENSAJES.sitio.requerido);
        return false;
    }
    
    // Validar formato
    if (!REGEX.url.test(sitio)) {
        mostrarErrorCampo($('#sitioWeb'), errorDiv, MENSAJES.sitio.formato);
        return false;
    }
    
    // Campo válido
    mostrarCampoValido($('#sitioWeb'), errorDiv);
    return true;
}

/**
 * Función para mostrar error en un campo
 * @param {jQuery} campo - Elemento del campo
 * @param {jQuery} errorDiv - Elemento donde mostrar el error
 * @param {String} mensaje - Mensaje de error
 */
function mostrarErrorCampo(campo, errorDiv, mensaje) {
    campo.addClass('is-invalid').removeClass('is-valid');
    errorDiv.text(mensaje).addClass('d-block');
    console.log('Error en campo:', campo.attr('id'), '-', mensaje);
}

/**
 * Función para mostrar campo válido
 * @param {jQuery} campo - Elemento del campo
 * @param {jQuery} errorDiv - Elemento de error
 */
function mostrarCampoValido(campo, errorDiv) {
    campo.addClass('is-valid').removeClass('is-invalid');
    errorDiv.text('').removeClass('d-block');
}

/**
 * Función para limpiar mensajes de error
 */
function limpiarMensajes() {
    $('.invalid-feedback').text('').removeClass('d-block');
    $('#alertContainer').empty();
}

/**
 * Función para limpiar el formulario
 * @param {Event} e - Evento del botón
 */
function limpiarFormulario(e) {
    if (e) e.preventDefault();
    
    console.log('Limpiando formulario...');
    
    // Limpiar campos
    $('#formularioRegistro')[0].reset();
    
    // Limpiar clases de validación
    $('.form-control').removeClass('is-valid is-invalid');
    
    // Limpiar mensajes
    limpiarMensajes();
    
    // Enfocar en el primer campo
    $('#nombre').focus();
}

/**
 * Función para enviar datos del formulario
 * Simula el envío de datos a una API
 */
function enviarDatos() {
    console.log('Enviando datos del formulario...');
    
    // Obtener datos del formulario
    const datos = {
        nombre: $('#nombre').val().trim(),
        usuario: $('#usuario').val().trim(),
        fechaIngreso: $('#fechaIngreso').val(),
        email: $('#email').val().trim(),
        sitioWeb: $('#sitioWeb').val().trim(),
        timestamp: new Date().toISOString()
    };
    
    console.log('Datos a enviar:', datos);
    
    // Guardar en localStorage
    guardarEnLocalStorage(datos);
    
    // Deshabilitar botón de envío
    $('#btnEnviar').prop('disabled', true).html(
        '<i class="fas fa-spinner fa-spin"></i> Enviando...'
    );
    
    // Simular envío con AJAX
    $.ajax({
        url: 'https://jsonplaceholder.typicode.com/posts',
        type: 'POST',
        contentType: 'application/json',
        data: JSON.stringify({
            title: datos.nombre,
            body: JSON.stringify(datos),
            userId: 1
        }),
        timeout: 10000,
        success: function(response) {
            console.log('Respuesta del servidor:', response);
            
            // Habilitar botón
            $('#btnEnviar').prop('disabled', false).html(
                '<i class="fas fa-paper-plane"></i> Enviar'
            );
            
            mostrarAlerta('success', '¡Éxito!', 
                         'Los datos han sido registrados correctamente. ID: ' + response.id);
            
            // Limpiar formulario después de 2 segundos
            setTimeout(function() {
                limpiarFormulario();
            }, 2000);
        },
        error: function(xhr, status, error) {
            console.error('Error al enviar datos:', error, status);
            
            // Habilitar botón
            $('#btnEnviar').prop('disabled', false).html(
                '<i class="fas fa-paper-plane"></i> Enviar'
            );
            
            let mensajeError = 'No se pudo enviar el formulario. Por favor, intenta nuevamente.';
            
            if (status === 'timeout') {
                mensajeError = 'La solicitud tardó demasiado tiempo. Por favor, intenta nuevamente.';
            } else if (error === 'error') {
                mensajeError = 'Error de conexión. Verifica tu conexión a internet.';
            }
            
            mostrarAlerta('danger', 'Error al enviar', mensajeError);
        }
    });
}

/**
 * Función para mostrar alertas
 * @param {String} tipo - Tipo de alerta (success, danger, warning, info)
 * @param {String} titulo - Título de la alerta
 * @param {String} mensaje - Mensaje de la alerta
 */
function mostrarAlerta(tipo, titulo, mensaje) {
    const iconos = {
        success: 'fa-check-circle',
        danger: 'fa-exclamation-circle',
        warning: 'fa-exclamation-triangle',
        info: 'fa-info-circle'
    };
    
    const icono = iconos[tipo] || 'fa-info-circle';
    
    const alerta = $(`
        <div class="alert alert-${tipo} alert-dismissible fade show" role="alert">
            <i class="fas ${icono}"></i>
            <strong>${titulo}:</strong> ${mensaje}
            <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
        </div>
    `);
    
    $('#alertContainer').prepend(alerta);
    
    // Auto-cerrar alertas después de 6 segundos (excepto errores)
    if (tipo !== 'danger') {
        setTimeout(function() {
            alerta.fadeOut(function() {
                $(this).remove();
            });
        }, 6000);
    }
}

/**
 * Función para guardar datos en localStorage
 * @param {Object} datos - Datos a guardar
 */
function guardarEnLocalStorage(datos) {
    try {
        let registros = JSON.parse(localStorage.getItem('registrosFormulario')) || [];
        registros.push(datos);
        localStorage.setItem('registrosFormulario', JSON.stringify(registros));
        console.log('Datos guardados en localStorage. Total registros:', registros.length);
    } catch (e) {
        console.warn('No se pudo guardar en localStorage:', e);
    }
}

// Logging de depuración
console.log('Script formulario.js cargado correctamente');
