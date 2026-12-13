const botonGuardar = document.getElementById("guardar-venta");

botonGuardar.addEventListener("click", async function () {
    const clienteId = Number(document.getElementById("ClientesModelId").value);
    const fecha = document.getElementById("fechaVenta").value;
    const metodoPago = document.getElementById("metodoPago").value;
    const filas = document.querySelectorAll("#productosTable tbody tr[data-id]");
    const productos = [];

    if (!clienteId || !fecha || !metodoPago || filas.length === 0) {
        alert("Seleccione el cliente, la fecha, el método de pago y al menos un producto.");
        return;
    }

    for (const fila of filas) {
        const cantidad = Number(fila.querySelector('input[name="Cantidad[]"]').value);

        if (!Number.isSafeInteger(cantidad) || cantidad <= 0 || cantidad > 2147483647) {
            alert("Ingrese una cantidad válida para cada producto.");
            return;
        }

        productos.push({
            productosModelId: Number(fila.dataset.id),
            nombre: fila.cells[0].textContent.trim(),
            cantidad: cantidad
        });
    }

    botonGuardar.disabled = true;

    try {
        const respuesta = await fetch(botonGuardar.dataset.api, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                fechaVenta: fecha + "T00:00:00",
                codigo_Venta: "",
                notas: "",
                estado_Venta: "COMPLETA",
                descuento: 0,
                metodo_Pago: metodoPago,
                clientesModelId: clienteId,
                productos_Vendidos: productos
            })
        });

        if (!respuesta.ok) {
            alert("No se pudo guardar la venta. Revise los productos y su stock.");
            return;
        }

        const venta = await respuesta.json();
        window.location.href = botonGuardar.dataset.factura + "?id=" + venta.id;
    } catch {
        alert("No se pudo confirmar el registro. Consulte la lista de ventas.");
    } finally {
        botonGuardar.disabled = false;
    }
});
