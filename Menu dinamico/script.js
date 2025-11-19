//Para almacenar los datos del menu
let menuData = [];
let currentEditingItem = null;

//Cargar datos del menu desde el JSON
async function cargarMenuData() {
    try {
        const response = await fetch('menu-data.json');
        if (!response.ok) {
            throw new Error('Error al cargar el archivo JSON');
        }
        menuData = await response.json();
        inicializarAplicacion();
    } catch (error) {
        console.error('Error:', error);
        mostrarMensaje('Error al cargar el menu inicial', 'error');
        //Datos por defecto en caso de error
        menuData = [
            {
                "id": 1,
                "texto": "Menu Principal",
                "url": "#principal",
                "submenu": null
            }
        ];
        inicializarAplicacion();
    }
}

//Inicio de toda la aplicacion
function inicializarAplicacion() {
    renderizarMenu();
    actualizarJSONDisplay();
    inicializarEventos();
    actualizarEditorJSON();
}

//Renderizar el menu en el DOM
function renderizarMenu() {
    const menuContainer = document.getElementById('mainMenu');
    menuContainer.innerHTML = '';
    generarMenu(menuData, menuContainer);
}
//Funcion para generar el menu a partir de los datos
function generarMenu(menuData, contenedor) {
    const ul = document.createElement('ul');
    ul.className = 'menu';
    
    menuData.forEach(item => {
        const li = document.createElement('li');
        li.className = 'menu-item';
        
        const a = document.createElement('a');
        a.href = item.url;
        a.textContent = item.texto;
        a.className = 'menu-link';
        a.setAttribute('data-id', item.id);
        
        //Si el elemento tiene submenu, añadimos la clase y el evento
        if (item.submenu && item.submenu.length > 0) {
            a.classList.add('has-submenu');
            
            const submenu = document.createElement('ul');
            submenu.className = 'submenu';
            
            //Generar recursivamente el submenu
            generarSubmenu(item.submenu, submenu);
            //Añadir evento para mostrar u ocultar submenu
            a.addEventListener('click', function(e) {
                e.preventDefault();
                a.classList.toggle('open');
                submenu.classList.toggle('open');
            });
            
            li.appendChild(a);
            li.appendChild(submenu);
        } else {
            li.appendChild(a);
        }
        
        //Añadir evento de edicion
        a.addEventListener('click', function(e) {
            if (e.ctrlKey) {
                e.preventDefault();
                editarItem(item);
            }
        });
        //Efecto visual para elementos editables
        a.addEventListener('mouseenter', function() {
            this.classList.add('editable');
            this.title = 'Ctrl+Click para editar';
        });
        
        a.addEventListener('mouseleave', function() {
            this.classList.remove('editable');
        });
        
        ul.appendChild(li);
    });
    
    contenedor.appendChild(ul);
}

//Funcion para generar submenus recursivamente
function generarSubmenu(submenuData, contenedor) {
    submenuData.forEach(item => {
        const li = document.createElement('li');
        li.className = 'submenu-item';
        
        const a = document.createElement('a');
        a.href = item.url;
        a.textContent = item.texto;
        a.className = 'submenu-link';
        a.setAttribute('data-id', item.id);
        
        //Si hay mas niveles de submenu
        if (item.submenu && item.submenu.length > 0) {
            a.classList.add('has-submenu');
            
            const submenu = document.createElement('ul');
            submenu.className = 'submenu';
            
            //Generar recursivamente el submenu
            generarSubmenu(item.submenu, submenu);
            
            //Añadir evento para mostrar u ocultar submenu
            a.addEventListener('click', function(e) {
                e.preventDefault();
                a.classList.toggle('open');
                submenu.classList.toggle('open');
            });
            
            li.appendChild(a);
            li.appendChild(submenu);
        } else {
            li.appendChild(a);
        }

        //Añadir evento de edicion
        a.addEventListener('click', function(e) {
            if (e.ctrlKey) {
                e.preventDefault();
                editarItem(item);
            }
        });       
        //Efecto visual para elementos editables
        a.addEventListener('mouseenter', function() {
            this.classList.add('editable');
            this.title = 'Ctrl+Click para editar';
        });
        
        a.addEventListener('mouseleave', function() {
            this.classList.remove('editable');
        });
        
        contenedor.appendChild(li);
    });
}
//Funcion para editar un elemento
function editarItem(item) {
    currentEditingItem = item;
    
    document.getElementById('itemId').value = item.id;
    document.getElementById('itemText').value = item.texto;
    document.getElementById('itemUrl').value = item.url;
    
    //Mostrar u ocultar botones segun el contexto
    const deleteBtn = document.getElementById('btnDelete');
    const addSubmenuBtn = document.getElementById('btnAddSubmenu');
    
    deleteBtn.style.display = 'inline-block';
    addSubmenuBtn.style.display = item.submenu === null ? 'inline-block' : 'none';
    
    mostrarMensaje(`Editando: ${item.texto}`, 'success');
}

//Funcion para encontrar un elemento por ID
function encontrarItemPorId(id, menu = menuData) {
    for (let item of menu) {
        if (item.id == id) {
            return item;
        }
        if (item.submenu) {
            const found = encontrarItemPorId(id, item.submenu);
            if (found) return found;
        }
    }
    return null;
}

//Funcion para encontrar el padre de un elemento
function encontrarPadre(id, menu = menuData, parent = null) {
    for (let item of menu) {
        if (item.id == id) {
            return parent;
        }
        if (item.submenu) {
            const found = encontrarPadre(id, item.submenu, item);
            if (found) return found;
        }
    }
    return null;
}

//Inicializar eventos de la interfaz
function inicializarEventos() {
    //Formulario de edicion
    document.getElementById('menuItemForm').addEventListener('submit', function(e) {
        e.preventDefault();
        guardarCambios();
    });
    
    //Boton eliminar
    document.getElementById('btnDelete').addEventListener('click', eliminarItem);
    
    //Boton añadir submenu
    document.getElementById('btnAddSubmenu').addEventListener('click', añadirSubmenu);
    
    //Boton añadir elemento principal
    document.getElementById('btnAddItem').addEventListener('click', añadirElementoPrincipal);
    
    //Boton exportar JSON
    document.getElementById('btnExportJSON').addEventListener('click', exportarJSON);
    
    //Boton restablecer
    document.getElementById('btnReset').addEventListener('click', restablecerMenu);
    //Boton actualizar desde JSON
    document.getElementById('btnUpdateFromJSON').addEventListener('click', actualizarDesdeJSON);
}

//Guardar cambios del formulario
function guardarCambios() {
    if (!currentEditingItem) {
        mostrarMensaje('No hay elemento seleccionado para editar', 'error');
        return;
    }
    
    const nuevoTexto = document.getElementById('itemText').value.trim();
    const nuevoUrl = document.getElementById('itemUrl').value.trim();
    
    if (!nuevoTexto || !nuevoUrl) {
        mostrarMensaje('Texto y URL son obligatorios', 'error');
        return;
    }
    
    currentEditingItem.texto = nuevoTexto;
    currentEditingItem.url = nuevoUrl;
    
    renderizarMenu();
    actualizarJSONDisplay();
    actualizarEditorJSON();
    mostrarMensaje('Cambios guardados correctamente', 'success');
}

//Eliminar elemento actual
function eliminarItem() {
    if (!currentEditingItem) {
        mostrarMensaje('No hay elemento seleccionado para eliminar', 'error');
        return;
    }
    
    if (!confirm(`¿Estás seguro de que quieres eliminar "${currentEditingItem.texto}"?`)) {
        return;
    }
    
    const parent = encontrarPadre(currentEditingItem.id);
    
    if (parent) {
        parent.submenu = parent.submenu.filter(item => item.id != currentEditingItem.id);
        if (parent.submenu.length === 0) {
            parent.submenu = null;
        }
    } else {
        menuData = menuData.filter(item => item.id != currentEditingItem.id);
    }
    
    currentEditingItem = null;
    document.getElementById('menuItemForm').reset();
    document.getElementById('btnDelete').style.display = 'none';
    document.getElementById('btnAddSubmenu').style.display = 'none';
    
    renderizarMenu();
    actualizarJSONDisplay();
    actualizarEditorJSON();
    mostrarMensaje('Elemento eliminado correctamente', 'success');
}

//Añadir submenu al elemento actual
function añadirSubmenu() {
    if (!currentEditingItem) {
        mostrarMensaje('No hay elemento seleccionado', 'error');
        return;
    }
    
    if (currentEditingItem.submenu === null) {
        currentEditingItem.submenu = [];
    }
    
    const nuevoId = generarNuevoId(currentEditingItem.submenu);
    const nuevoItem = {
        id: nuevoId,
        texto: 'Nuevo Submenu',
        url: '#nuevo',
        submenu: null
    };
    
    currentEditingItem.submenu.push(nuevoItem);
    
    renderizarMenu();
    actualizarJSONDisplay();
    actualizarEditorJSON();
    mostrarMensaje('Submenu añadido correctamente', 'success');
}

//Añadir elemento principal
function añadirElementoPrincipal() {
    const nuevoId = generarNuevoId(menuData);
    const nuevoItem = {
        id: nuevoId,
        texto: 'Nuevo Elemento',
        url: '#nuevo',
        submenu: null
    };
    
    menuData.push(nuevoItem);
    
    renderizarMenu();
    actualizarJSONDisplay();
    actualizarEditorJSON();
    mostrarMensaje('Elemento principal añadido correctamente', 'success');
}

//Generar nuevo ID unico
function generarNuevoId(menu) {
    let maxId = 0;
    
    function encontrarMaxId(items) {
        items.forEach(item => {
            if (item.id > maxId) maxId = item.id;
            if (item.submenu) encontrarMaxId(item.submenu);
        });
    }
    
    encontrarMaxId(menuData);
    return maxId + 1;
}

//Exportar JSON
function exportarJSON() {
    const jsonString = JSON.stringify(menuData, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = 'menu-exportado.json';
    a.click();
    
    URL.revokeObjectURL(url);
    mostrarMensaje('JSON exportado correctamente', 'success');
}

//Restablecer menu
function restablecerMenu() {
    if (!confirm('¿Estas seguro de que quieres restablecer el menu a los valores por defecto?')) {
        return;
    }
    
    cargarMenuData();
    mostrarMensaje('Menu restablecido correctamente', 'success');
}

//Actualizar desde JSON del editor
function actualizarDesdeJSON() {
    const jsonEditor = document.getElementById('jsonEditor');
    
    try {
        const nuevoData = JSON.parse(jsonEditor.value);
        
        //Validar estructura basica
        if (!Array.isArray(nuevoData)) {
            throw new Error('El JSON debe ser un array');
        }
        //Validar cada elemento
        function validarElemento(item) {
            if (typeof item !== 'object' || item === null) {
                throw new Error('Cada elemento debe ser un objeto');
            }
            if (typeof item.id !== 'number') {
                throw new Error('Cada elemento debe tener un ID numérico');
            }
            if (typeof item.texto !== 'string') {
                throw new Error('Cada elemento debe tener un texto');
            }
            if (typeof item.url !== 'string') {
                throw new Error('Cada elemento debe tener una URL');
            }
            if (item.submenu !== null && !Array.isArray(item.submenu)) {
                throw new Error('El submenu debe ser null o un array');
            }
            if (item.submenu) {
                item.submenu.forEach(validarElemento);
            }
        }
        
        nuevoData.forEach(validarElemento);
        
        menuData = nuevoData;
        renderizarMenu();
        actualizarJSONDisplay();
        currentEditingItem = null;
        document.getElementById('menuItemForm').reset();
        document.getElementById('btnDelete').style.display = 'none';
        document.getElementById('btnAddSubmenu').style.display = 'none';

        mostrarMensaje('Menu actualizado desde JSON correctamente', 'success');
    } catch (error) {
        mostrarMensaje(`Error en el JSON: ${error.message}`, 'error');
    }
}

//Actualizar display del JSON
function actualizarJSONDisplay() {
    const jsonContainer = document.getElementById('jsonData');
    jsonContainer.textContent = JSON.stringify(menuData, null, 2);
}

// Actualizar editor JSON
function actualizarEditorJSON() {
    const jsonEditor = document.getElementById('jsonEditor');
    jsonEditor.value = JSON.stringify(menuData, null, 2);
}

//Mostrar mensajes de estado
function mostrarMensaje(mensaje, tipo) {
    // Eliminar mensajes anteriores
    const mensajesAnteriores = document.querySelectorAll('.message');
    mensajesAnteriores.forEach(msg => msg.remove());
    
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${tipo}`;
    messageDiv.textContent = mensaje;
    
    document.querySelector('.editor-panel').insertBefore(messageDiv, document.querySelector('.controls'));
    
    //Auto-eliminar despues de 5 segundos
    setTimeout(() => {
        if (messageDiv.parentNode) {
            messageDiv.remove();
        }
    }, 5000);
}

// Cerrar menus al hacer clic fuera de ellos
document.addEventListener('click', function(e) {
    if (!e.target.closest('.menu-item')) {
        document.querySelectorAll('.submenu.open').forEach(submenu => {
            submenu.classList.remove('open');
        });
        document.querySelectorAll('.menu-link.open, .submenu-link.open').forEach(link => {
            link.classList.remove('open');
        });
    }
});

//Inicializar la aplicacion cuando se carga la pagina
document.addEventListener('DOMContentLoaded', function() {
    cargarMenuData();
});