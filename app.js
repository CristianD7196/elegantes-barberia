function actualizarResumenTurno() {
    var selectServicio = document.getElementById("servicio");
    var resumenPrevio = document.getElementById("resumenPrevio");
    if (!selectServicio || !resumenPrevio) {
        return;
    }

    var opcion = selectServicio.options[selectServicio.selectedIndex];
    var precio = opcion.getAttribute("data-precio");

    if (precio != null && precio !== "") {
        resumenPrevio.innerHTML = 
        "<p><strong>Servicio:</strong> " + opcion.value + "</p>" +
      "<p><strong>Importe estimado:</strong> $" + Number(precio) + "</p>";
    } else {
        resumenPrevio.innerHTML = "<p>Seleccioná un servicio y horario para ver el importe estimado.</p>";
    }
}

function mostrarMensaje(texto, tipo) {
    var mensajeBox = document.getElementById("mensajeForm");
    if (!mensajeBox) {
        return;
    }
    mensajeBox.innerHTML = texto;
    mensajeBox.className = "alerta " + tipo;
}

function renderizarTurnos(turnosGuardados) {
    var listaTurnos = document.getElementById("listaTurnosCliente");
    if (!listaTurnos) {
        return;
    }

    listaTurnos.innerHTML = "";
    for (var i=0; i < turnosGuardados.length; i++){
        var t = turnosGuardados[i];
        var li = document.createElement("li");
        li.innerHTML = 
            "<strong>" + t.fecha + " - " + t.hora + " hs</strong> | " +
            t.servicio + " (" + t.barbero + ") — Cliente: " + t.nombre;
        listaTurnos.appendChild(li);
    }
}


function obtenerFechaDeHoy(){
    var hoy = new Date();
    var anio = hoy.getFullYear();
    var mes = hoy.getMonth() + 1;
    var dia = hoy.getDate();

    var mesTexto = mes < 10 ? "0" + mes: "" + mes;
    var diaTexto = dia < 10 ? "0" + dia: "" + dia;

    return anio + "-" + mesTexto + "-" + diaTexto;
}


function iniciarPaginaTurno() {
    var formTurno = document.getElementById("formTurno");
    if(!formTurno) {
        return;
    }

    var selectServicio = document.getElementById("servicio");
    var turnoGuardados = [];

    selectServicio.addEventListener("change", actualizarResumenTurno);

    formTurno.addEventListener("submit", function (evento){
        evento.preventDefault();

        var nombre = document.getElementById("nombre").value;
        var telefono = document.getElementById("telefono").value;
        var email = document.getElementById("email").value;
        var servicio = selectServicio.value;
        var barbero = document.getElementById("barbero").value;
        var fecha = document.getElementById("fecha").value;
        var hora = document.getElementById("hora").value;

        if (nombre.length < 3){
            mostrarMensaje("Ingresá un nombre y apellido válido (mínimo 3 caracteres).", "error");
            return;
        }

        if (telefono.length < 8 || isNaN(Number(telefono))){
            mostrarMensaje("El teléfono debe contener solo números (mínimo 8 digítos).", "error");
            return;
        }

        if (email.indexOf("@") === -1 || email.indexOf(".") === -1){
            mostrarMensaje("Ingresá un correo electrónico válido.", "error");
            return;
        }

        if (servicio === "" || barbero === "" || fecha === "" || hora === ""){
            mostrarMensaje("Completá servicio, barbero, fecha y horario.", "error");
            return;
        }

        var fechaHoy = obtenerFechaDeHoy();
        if (fecha < fechaHoy){
            mostrarMensaje("No podés seleccionar una fecha que ya pasó.", "error");
            return;
        }

        var ocupado = false;
        for (var i = 0; i < turnoGuardados.length; i++){
            if (
            turnoGuardados[i].barbero === barbero &&
            turnoGuardados[i].fecha === fecha &&
            turnoGuardados[i].hora === hora
            ){
                ocupado = true;
            }
        }

        if (ocupado) {
            mostrarMensaje ("Ese horario ya está reservado para el barbero elegio, Probá con otro.", "error");
            return;
        }

        var nuevoTurno = {
            nombre: nombre,
            telefono: telefono,
            email: email,
            servicio: servicio,
            barbero: barbero,
            fecha: fecha,
            hora: hora
        };

        turnoGuardados.push(nuevoTurno);
        renderizarTurnos(turnoGuardados);
        mostrarMensaje(
            "¡Turno reservado con éxito para " + nombre + " el " + fecha + " a las " + hora + " hs!",
            "exito"
        );
        formTurno.reset();
        actualizarResumenTurno();
    });
}


function iniciarPanelBarbero(){
    var formAtencion = document.getElementById("formAtencion");
    if(!formAtencion){
        return;
    }

    var contadorCortes = 0;
    var acumuladorComision = 0;
    var acumuladorPropinas = 0;
    var tablaBody = document.getElementById("tablaAtenciones");
    
    formAtencion.addEventListener("submit", function(evento){
        evento.preventDefault();

        var cliente = document.getElementById("clienteAtendido").value;
        var barbero = document.getElementById("barberoAtiende").value;
        var selectServ = document.getElementById("tipoServicio");
        var opcionServ = selectServ.options[selectServ.selectedIndex];
        var valor = Number(opcionServ.getAttribute("data-valor"));
        var aplicaComision = opcionServ.getAttribute("data-comision") === "true";
        var medioPago = document.getElementById("medioPago").value;
        var propina = Number(document.getElementById("propina").value);
        var nota = document.getElementById("notaCorte").value;

        if (cliente === "" || isNaN(propina) || propina < 0){
            alert("Verificá el nombre del cliente y que la propina no sea negativa.");
            return;
        }

        if (nota === ""){
            nota = "Sin comentarios";
        }

        var comision = 0;
        if (aplicaComision && barbero.indexOf("Staff") !== -1){
            comision = valor * 0.5;
        }

        if (contadorCortes === 0){
            tablaBody.innerHTML = "";
        }

        contadorCortes += 1;
        acumuladorComision += comision;
        acumuladorPropinas += propina;

        document.getElementById("totalCortes").innerHTML = contadorCortes;
        document.getElementById("totalComision").innerHTML = "$" + acumuladorComision;
        document.getElementById("totalPropinas").innerHTML = "$" +  acumuladorPropinas;

        var fila = document.createElement("tr");
        fila.innerHTML =
        "<td>" + cliente + "<br><small class='texto-secundario'>" + nota + "</small></td>" +
        "<td>" + opcionServ.value + "</td>" +
        "<td>" + medioPago + "</td>" +
        "<td>$" + comision + "</td>" +
        "<td>$" + propina + "</td>";

        tablaBody.appendChild(fila);
        formAtencion.reset();
    });
}

window.addEventListener("load", function(){
    iniciarPaginaTurno();
    iniciarPanelBarbero();
})