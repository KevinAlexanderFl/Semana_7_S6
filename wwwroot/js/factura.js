const moneda = new Intl.NumberFormat("es-EC", {
    style: "currency",
    currency: "USD"
});

function mostrarTexto(id, texto) {
    document.getElementById(id).textContent = texto;
}

function mostrarFactura(venta) {
    const cliente = venta.clientesModel;
    const codigo = venta.codigo_Venta || venta.id;
    const fecha = venta.fechaVenta.slice(0, 10).split("-").reverse().join("/");

    document.title = "Factura " + codigo;
    mostrarTexto("codigo", codigo);
    mostrarTexto("fecha", fecha);
    mostrarTexto("pago", venta.metodo_Pago || "—");
    mostrarTexto("estado", venta.estado_Venta || "—");
    mostrarTexto("cliente", cliente?.nombres || "—");
    mostrarTexto("identificacion", cliente?.cedula_RUC || "—");
    mostrarTexto("direccion", cliente?.direccion || "—");
    mostrarTexto("subtotal", moneda.format(venta.sub_Total_Venta));
    mostrarTexto("descuento", moneda.format(venta.descuento ?? 0));
    mostrarTexto("total", moneda.format(venta.total_Venta));

    const productos = document.getElementById("productos");

    for (const producto of venta.productos_Vendidos) {
        const fila = productos.insertRow();
        fila.insertCell().textContent = producto.nombre;
        fila.insertCell().textContent = producto.cantidad;
        fila.insertCell().textContent = moneda.format(producto.precio);
        fila.insertCell().textContent = moneda.format(producto.monto);
    }

    if (productos.rows.length === 0) {
        const celda = productos.insertRow().insertCell();
        celda.colSpan = 4;
        celda.textContent = "No hay productos registrados para esta venta.";
    }

    document.getElementById("mensaje").hidden = true;
    document.getElementById("factura").hidden = false;
    document.getElementById("imprimir").hidden = false;
}

async function cargarFactura() {
    const id = new URLSearchParams(window.location.search).get("id");

    if (!id || !/^\d+$/.test(id) || Number(id) < 1 || Number(id) > 2147483647) {
        mostrarTexto("mensaje", "El identificador de la venta no es válido.");
        return;
    }

    try {
        const respuesta = await fetch("api/VentasAPI/" + id, { cache: "no-store" });

        if (respuesta.status === 404) {
            mostrarTexto("mensaje", "No se encontró la venta.");
            return;
        }

        if (!respuesta.ok) {
            throw new Error();
        }

        const venta = await respuesta.json();
        mostrarFactura(venta);
    } catch {
        mostrarTexto("mensaje", "No se pudo cargar la factura.");
    }
}

document.getElementById("imprimir").addEventListener("click", function () {
    window.print();
});

cargarFactura();
