document.addEventListener('DOMContentLoaded', function () {
    const selectTipo = document.getElementById('select-tipo-separacion');
    const vigenciaContainer = document.getElementById('vigenciaContainer');
    const vigenciaTitle = document.getElementById('vigenciaTitle');
    const containerDesde = document.getElementById('container-desde');
    const containerHasta = document.getElementById('container-hasta');

    const btnRegistrar = document.querySelector('.btn-main');

    // Manejo de Vigencia Dinámica
    if (selectTipo) {
        selectTipo.addEventListener('change', function () {
            const val = this.value;

            if (val === 'temp-per') {
                // Caso: Separación Temporal - Periodo
                vigenciaContainer.classList.remove('hidden');
                vigenciaTitle.innerText = 'Vigencia por Periodo';
                containerDesde.innerHTML = '<select class="input-vigencia"><option>Seleccione periodo de inicio</option><option>2025-1</option></select>';
                containerHasta.innerHTML = '<select class="input-vigencia"><option>Seleccione periodo de fin</option><option>2026-I</option></select>';
            }
            else if (val === 'temp-fec') {
                // Caso: Separación Temporal - Por fechas
                vigenciaContainer.classList.remove('hidden');
                vigenciaTitle.innerText = 'Vigencia por Fechas';
                containerDesde.innerHTML = '<input type="date">';
                containerHasta.innerHTML = '<input type="date">';
            }
            else {
                // Caso: Definitiva o Indefinida (Ocultar sección)
                vigenciaContainer.classList.add('hidden');
            }
        });
    }

    // Contador de Caracteres en tiempo real
    const textarea = document.querySelector('textarea');
    const charCounter = document.getElementById('char-counter');

    if (textarea && charCounter) {
        textarea.addEventListener('input', function () {
            const length = this.value.length;
            charCounter.innerText = `${length} / 500 caracteres`;
        });
    }

    // Simulador de Limpieza
    const btnLimpiar = document.querySelector('.btn-secondary');
    if (btnLimpiar) {
        btnLimpiar.addEventListener('click', function () {
            if (confirm('¿Está seguro de limpiar todos los campos?')) {
                location.reload();
            }
        });
    }

    // Función auxiliar para cargar modales dinámicamente
    async function loadModal(url, modalId) {
        let modal = document.getElementById(modalId);
        if (!modal) {
            try {
                const response = await fetch(url);
                if (!response.ok) throw new Error('Network response was not ok');
                const html = await response.text();
                const parser = new DOMParser();
                const doc = parser.parseFromString(html, 'text/html');
                modal = doc.getElementById(modalId);

                if (modal) {
                    modal.classList.add('hidden'); // Oculto por defecto
                    document.body.appendChild(modal);
                }
            } catch (error) {
                console.error(`Error al cargar el modal ${url}:`, error);
                alert(`No se pudo cargar el modal. Si estás abriendo el archivo localmente (file://), necesitas usar un servidor web local.`);
            }
        }
        return modal;
    }

    // Evento para Registrar Separación (abrir modal confirmación)
    if (btnRegistrar) {
        btnRegistrar.addEventListener('click', async function (e) {
            e.preventDefault();
            const modalConfirm = await loadModal('modal-confirmacion.html', 'modalConfirmacion');
            if (modalConfirm) {
                modalConfirm.classList.remove('hidden');
                console.log("Abriendo confirmación de registro...");

                const btnCerrarX = modalConfirm.querySelector('#btnCloseModal');
                const btnCancelar = modalConfirm.querySelector('#btnCancelModal');

                const cerrarModal = () => modalConfirm.classList.add('hidden');

                if (btnCerrarX) {
                    // Remover listeners previos para evitar duplicidad si el modal fue inyectado múltiples veces
                    btnCerrarX.replaceWith(btnCerrarX.cloneNode(true));
                    modalConfirm.querySelector('#btnCloseModal').addEventListener('click', cerrarModal);
                }
                if (btnCancelar) {
                    btnCancelar.replaceWith(btnCancelar.cloneNode(true));
                    modalConfirm.querySelector('#btnCancelModal').addEventListener('click', cerrarModal);
                }
            }
        });
    }

    // Eventos para los botones de "Detalle" (abrir modal detalle)
    const viewButtons = document.querySelectorAll('.btn-icon-view');
    if (viewButtons.length > 0) {
        viewButtons.forEach(btn => {
            btn.addEventListener('click', async function (e) {
                e.preventDefault();
                const modalAlerta = await loadModal('modal-detalle.html', 'modalAlerta');
                if (modalAlerta) {
                    // Extract data from row if possible
                    const row = btn.closest('.table-grid-row');
                    if (row) {
                        const nameEl = row.querySelector('.col-alumno .name');
                        const codeEl = row.querySelector('.col-alumno .sub-text');
                        const careerEl = row.querySelector('.col-carrera');
                        const badgeEl = row.querySelector('.status-badge-table');
                        const periodEl = row.querySelector('.col-periodo');
                        const docTypeEl = row.querySelector('.col-doc .doc-type');
                        const docSubEl = row.querySelector('.col-doc .sub-text');

                        // Modal Elements
                        const modalAlertContainer = modalAlerta.querySelector('#modalAlertContainer');
                        const titleEl = modalAlerta.querySelector('.alert-title');
                        const strongTipoSep = modalAlerta.querySelector('#txtTipoSeparacion');
                        const fullnameEl = modalAlerta.querySelector('.student-fullname');
                        const metaEl = modalAlerta.querySelector('.student-meta');
                        const valTipoSep = modalAlerta.querySelector('#valTipoSeparacion');
                        const techValues = modalAlerta.querySelectorAll('.tech-value');
                        const docLinkSpan = techValues.length > 2 ? techValues[2] : null;

                        // Default to red
                        let colorClass = 'modal-red';
                        let tipoTexto = badgeEl ? badgeEl.innerText.trim() : 'Separación';

                        if (badgeEl) {
                            if (badgeEl.classList.contains('red')) colorClass = 'modal-red';
                            else if (badgeEl.classList.contains('teal')) colorClass = 'modal-teal';
                            else if (badgeEl.classList.contains('amber')) colorClass = 'modal-amber';
                        }

                        if (modalAlertContainer) {
                            modalAlertContainer.classList.remove('modal-red', 'modal-teal', 'modal-amber');
                            modalAlertContainer.classList.add(colorClass);
                        }

                        if (fullnameEl && nameEl) fullnameEl.innerText = nameEl.innerText;
                        if (metaEl && codeEl && careerEl) {
                            metaEl.innerHTML = `Código: <strong>${codeEl.innerText.replace('Cod. ', '')}</strong> | Carrera: <strong>${careerEl.innerText}</strong>`;
                        }

                        if (strongTipoSep) strongTipoSep.innerText = tipoTexto;
                        if (valTipoSep) valTipoSep.innerText = tipoTexto;

                        if (techValues.length > 1 && periodEl) {
                            techValues[1].innerText = periodEl.innerText;
                        }

                        if (docLinkSpan && docTypeEl && docSubEl) {
                            docLinkSpan.innerHTML = `
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2-2V8z"></path>
                                  <polyline points="14 2 14 8 20 8"></polyline>
                                </svg>
                                ${docTypeEl.innerText} ${docSubEl.innerText}
                            `;
                        }

                        // Update title depending on color
                        if (titleEl) {
                            if (colorClass === 'modal-red') titleEl.innerText = 'Alumno con restricción de matrícula detectado';
                            else if (colorClass === 'modal-teal') titleEl.innerText = 'Alumno con separación temporal registrada';
                            else if (colorClass === 'modal-amber') titleEl.innerText = 'Alumno con separación indefinida registrada';
                        }
                    }

                    modalAlerta.classList.remove('hidden');
                    console.log("Abriendo detalle del registro...");

                    const btnCerrarX = modalAlerta.querySelector('#btnCloseAlerta');
                    const btnCancelAlerta = modalAlerta.querySelector('#btnCancelAlerta');

                    const cerrarModalAlerta = () => modalAlerta.classList.add('hidden');

                    if (btnCerrarX) {
                        btnCerrarX.replaceWith(btnCerrarX.cloneNode(true));
                        modalAlerta.querySelector('#btnCloseAlerta').addEventListener('click', cerrarModalAlerta);
                    }
                    if (btnCancelAlerta) {
                        btnCancelAlerta.replaceWith(btnCancelAlerta.cloneNode(true));
                        modalAlerta.querySelector('#btnCancelAlerta').addEventListener('click', cerrarModalAlerta);
                    }
                }
            });
        });
    }
});