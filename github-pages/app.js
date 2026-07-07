/**
 * app.js - Script principal para la página de inicio (index.html)
 * Carga datos de usuarios desde la API externa y los muestra en una tabla DataTables
 * 
 * Funcionalidades:
 * - Carga de datos desde API externa (jsonplaceholder.com)
 * - Tabla interactiva con búsqueda, paginación y ordenamiento
 * - Manejo de errores robusto
 * - Interfaz responsiva y profesional
 */

// Variables globales
let dataTable = null;
const API_URL = 'https://jsonplaceholder.typicode.com/users';
const CACHE_KEY = 'usuariosCache';
const CACHE_EXPIRY = 3600000; // 1 hora en milisegundos

/**
 * Inicialización del documento
 */
$(document).ready(function() {
    console.log('=== Inicializando Aplicación ===');
    
    // Inicializar DataTables
    inicializarDataTable();
    
    // Cargar datos de la API
    cargarDatosUsuarios();
    
    // Asignar eventos
    $('#btnRefresh').on('click', function() {
        console.log('Actualizando datos...');
        limpiarCache();
        cargarDatosUsuarios();
    });
});

/**
 * Función para inicializar DataTables con configuración profesional
 */
function inicializarDataTable() {
    console.log('Inicializando DataTables...');
    
    dataTable = $('#usuariosTable').DataTable({
        language: {
            url: 'https://cdn.datatables.net/plug-ins/1.13.6/i18n/es-ES.json'
        },
        pageLength: 10,
        lengthMenu: [5, 10, 25, 50, 100],
        ordering: true,
        searching: true,
        paging: true,
        info: true,
        autoWidth: false,
        responsive: true,
        dom: '<"row"<"col-sm-12 col-md-6"l><"col-sm-12 col-md-6"f>>' +
             '<"row"<"col-sm-12"tr>>' +
             '<"row"<"col-sm-12 col-md-5"i><"col-sm-12 col-md-7"p>>',
        columnDefs: [
            { 
                targets: 0, 
                width: '8%',
                className: 'text-center'
            },
            { 
                targets: 1, 
                width: '20%'
            },
            { 
                targets: 2, 
                width: '18%'
            },
            { 
                targets: 3, 
                width: '22%'
            },
            { 
                targets: 4, 
                width: '16%'
            },
            { 
                targets: 5, 
                width: '16%'
            }
        ],
        initComplete: function() {
            console.log('DataTables inicializado correctamente');
            
            // Personalizar estilos de búsqueda
            $('#usuariosTable_filter input').addClass('form-control form-control-lg');
            $('#usuariosTable_filter input').attr('placeholder', 'Buscar usuario...');
            
            // Personalizar selector de registros
            $('#usuariosTable_length select').addClass('form-select');
        }
    });
}

/**
 * Función para cargar datos de usuarios desde la API externa
 * Implementa caché para optimizar las peticiones
 */
function cargarDatosUsuarios() {
    console.log('Cargando datos de usuarios...');
    
    // Verificar si hay datos en caché
    const datosEnCache = obtenerDelCache();
    if (datosEnCache) {
        console.log('Usando datos del caché');
        poblarTabla(datosEnCache);
        mostrarAlerta('info', 'Datos cargados desde caché', 'Los datos se actualizan cada hora');
        return;
    }
    
    // Mostrar indicador de carga
    mostrarCargando(true);
    
    // Realizar petición AJAX
    $.ajax({
        url: API_URL,
        type: 'GET',
        dataType: 'json',
        timeout: 10000, // Timeout de 10 segundos
        success: function(datos) {
            console.log('Datos recibidos:', datos.length, 'usuarios');
            
            // Guardar en caché
            guardarEnCache(datos);
            
            // Poblar tabla
            poblarTabla(datos);
            
            // Mostrar mensaje de éxito
            mostrarAlerta('success', 'Datos cargados correctamente', 
                         'Se han cargado ' + datos.length + ' usuarios de la API');
            
            mostrarCargando(false);
        },
        error: function(xhr, status, error) {
            console.error('Error al cargar datos:', error, status);
            
            mostrarCargando(false);
            
            // Intentar usar datos del caché expirado
            const datosExpirados = obtenerDelCache(true);
            if (datosExpirados) {
                console.log('Usando datos del caché expirado como fallback');
                poblarTabla(datosExpirados);
                mostrarAlerta('warning', 'Error de conexión', 
                             'Se muestran datos del caché anterior. Intenta actualizar más tarde.');
                return;
            }
            
            // Si no hay caché, mostrar error
            let mensajeError = 'No se pudieron cargar los datos de la API';
            
            if (status === 'timeout') {
                mensajeError = 'La solicitud tardó demasiado tiempo. Por favor, intenta nuevamente.';
            } else if (error === 'error') {
                mensajeError = 'Error de conexión. Verifica tu conexión a internet.';
            } else if (status === 'parsererror') {
                mensajeError = 'Error al procesar los datos recibidos.';
            }
            
            mostrarAlerta('danger', 'Error al cargar datos', mensajeError);
            mostrarTablaVacia();
        }
    });
}

/**
 * Función para poblar la tabla con datos
 * @param {Array} usuarios - Array de usuarios desde la API
 */
function poblarTabla(usuarios) {
    console.log('Poblando tabla con', usuarios.length, 'registros');
    
    if (!dataTable) {
        console.error('DataTable no está inicializado');
        return;
    }
    
    // Limpiar la tabla
    dataTable.clear();
    
    // Agregar filas a la tabla
    usuarios.forEach(function(usuario) {
        const telefonoFormato = usuario.phone ? usuario.phone : '<span class="text-muted">N/A</span>';
        const sitioWebFormato = usuario.website ? 
            '<a href="https://' + usuario.website + '" target="_blank" rel="noopener noreferrer">' + 
            usuario.website + 
            '<i class="fas fa-external-link-alt ms-1"></i></a>' : 
            '<span class="text-muted">N/A</span>';
        
        dataTable.row.add([
            usuario.id,
            usuario.name,
            usuario.username,
            '<a href="mailto:' + usuario.email + '">' + usuario.email + '</a>',
            telefonoFormato,
            sitioWebFormato
        ]).draw(false);
    });
    
    // Redibujar la tabla
    dataTable.draw();
    
    console.log('Tabla poblada exitosamente');
}

/**
 * Función para mostrar tabla vacía
 */
function mostrarTablaVacia() {
    if (dataTable) {
        dataTable.clear().draw();
    }
}

/**
 * Función para mostrar/ocultar indicador de carga
 * @param {Boolean} mostrar - true para mostrar, false para ocultar
 */
function mostrarCargando(mostrar) {
    if (mostrar) {
        $('#usuariosTable tbody').html(
            '<tr><td colspan="6" class="text-center py-5">' +
            '<div class="spinner-border text-primary" role="status">' +
            '<span class="visually-hidden">Cargando...</span>' +
            '</div>' +
            '<p class="mt-3 text-muted">Cargando datos de usuarios...</p>' +
            '</td></tr>'
        );
    }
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
    
    // Auto-cerrar alertas después de 5 segundos (excepto errores)
    if (tipo !== 'danger') {
        setTimeout(function() {
            alerta.fadeOut(function() {
                $(this).remove();
            });
        }, 5000);
    }
}

/**
 * Función para guardar datos en caché local
 * @param {Array} datos - Datos a guardar
 */
function guardarEnCache(datos) {
    try {
        const cacheData = {
            datos: datos,
            timestamp: new Date().getTime()
        };
        localStorage.setItem(CACHE_KEY, JSON.stringify(cacheData));
        console.log('Datos guardados en caché');
    } catch (e) {
        console.warn('No se pudo guardar en caché:', e);
    }
}

/**
 * Función para obtener datos del caché
 * @param {Boolean} ignorarExpiracion - Si true, devuelve datos aunque estén expirados
 * @returns {Array|null} - Datos del caché o null si no existen o están expirados
 */
function obtenerDelCache(ignorarExpiracion = false) {
    try {
        const cacheData = localStorage.getItem(CACHE_KEY);
        if (!cacheData) return null;
        
        const parsed = JSON.parse(cacheData);
        const ahora = new Date().getTime();
        const tiempoTranscurrido = ahora - parsed.timestamp;
        
        if (!ignorarExpiracion && tiempoTranscurrido > CACHE_EXPIRY) {
            console.log('Caché expirado');
            return null;
        }
        
        return parsed.datos;
    } catch (e) {
        console.warn('Error al obtener del caché:', e);
        return null;
    }
}

/**
 * Función para limpiar el caché
 */
function limpiarCache() {
    try {
        localStorage.removeItem(CACHE_KEY);
        console.log('Caché limpiado');
    } catch (e) {
        console.warn('Error al limpiar caché:', e);
    }
}

/**
 * Función para exportar datos (preparado para futuras mejoras)
 */
function exportarDatos() {
    console.log('Función de exportación lista para implementar');
}

// Logging de depuración
console.log('Script app.js cargado correctamente');
