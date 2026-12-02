-- Base de datos de Ferretería Isabella
-- Compatible con el contrato actual del backend Express/MySQL.
-- Este script reinicia completamente la base de datos.

DROP DATABASE IF EXISTS proyectof;

CREATE DATABASE proyectof
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE proyectof;

-- ─── TABLAS PRINCIPALES ──────────────────────────────────────────────────────

CREATE TABLE Roles (
    idRoles INT PRIMARY KEY AUTO_INCREMENT,
    Nombre_Rol VARCHAR(50) NOT NULL UNIQUE
) ENGINE = InnoDB;

CREATE TABLE Categoria (
    idCategoria INT PRIMARY KEY AUTO_INCREMENT,
    Nombre_Categoria VARCHAR(50) NOT NULL UNIQUE,
    Descripcion VARCHAR(50) NOT NULL DEFAULT '',
    Simbologia VARCHAR(50) NOT NULL DEFAULT '📦'
) ENGINE = InnoDB;

CREATE TABLE Proveedor (
    idProveedor INT PRIMARY KEY AUTO_INCREMENT,
    Nombre_Proveedor VARCHAR(50) NOT NULL UNIQUE,
    Contacto VARCHAR(30) NULL
) ENGINE = InnoDB;

CREATE TABLE Usuarios (
    idUsuarios INT PRIMARY KEY AUTO_INCREMENT,
    Nombre VARCHAR(50) NOT NULL UNIQUE,
    Email VARCHAR(100) NOT NULL UNIQUE,
    Roles_idRoles INT NOT NULL,
    Contrasena VARCHAR(255) NOT NULL,
    Activo TINYINT(1) NOT NULL DEFAULT 1,

    CONSTRAINT chk_usuario_activo
        CHECK (Activo IN (0, 1)),

    CONSTRAINT fk_usuario_rol
        FOREIGN KEY (Roles_idRoles)
        REFERENCES Roles(idRoles)
        ON DELETE RESTRICT
        ON UPDATE CASCADE
) ENGINE = InnoDB;

CREATE TABLE Producto (
    idProducto INT PRIMARY KEY AUTO_INCREMENT,
    Nombre_Producto VARCHAR(50) NOT NULL UNIQUE,
    Imagen LONGTEXT NULL,
    Stock_Minimo INT NOT NULL DEFAULT 0,
    ubicacion VARCHAR(50) NOT NULL DEFAULT 'Estante 1',
    price DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    wholesalePrice DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    profit DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    Categoria_idCategoria INT NULL,
    Proveedor_idProveedor INT NULL,

    CONSTRAINT chk_producto_stock_minimo
        CHECK (Stock_Minimo >= 0),

    CONSTRAINT chk_producto_precio
        CHECK (price >= 0),

    CONSTRAINT chk_producto_precio_mayorista
        CHECK (wholesalePrice >= 0),

    CONSTRAINT chk_producto_ganancia
        CHECK (profit >= 0),

    CONSTRAINT fk_producto_categoria
        FOREIGN KEY (Categoria_idCategoria)
        REFERENCES Categoria(idCategoria)
        ON DELETE RESTRICT
        ON UPDATE CASCADE,

    CONSTRAINT fk_producto_proveedor
        FOREIGN KEY (Proveedor_idProveedor)
        REFERENCES Proveedor(idProveedor)
        ON DELETE RESTRICT
        ON UPDATE CASCADE
) ENGINE = InnoDB;

CREATE TABLE Movimiento_Inventario (
    idMovimiento_Inventario INT PRIMARY KEY AUTO_INCREMENT,
    Fecha_Movimiento DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    Tipo_Movimiento ENUM('Entrada', 'Salida') NOT NULL,
    Cantidad_Movimiento INT NOT NULL,
    Metodo_Pago ENUM(
        'Efectivo',
        'Nequi',
        'Daviplata',
        'Tarjeta Débito',
        'Tarjeta Crédito',
        'Transferencia'
    ) NULL,
    Usuarios_idUsuarios INT NULL,
    Producto_idProducto INT NOT NULL,

    CONSTRAINT chk_movimiento_cantidad
        CHECK (Cantidad_Movimiento > 0),

    CONSTRAINT fk_movimiento_usuario
        FOREIGN KEY (Usuarios_idUsuarios)
        REFERENCES Usuarios(idUsuarios)
        ON DELETE SET NULL
        ON UPDATE CASCADE,

    CONSTRAINT fk_movimiento_producto
        FOREIGN KEY (Producto_idProducto)
        REFERENCES Producto(idProducto)
        ON DELETE CASCADE
        ON UPDATE CASCADE
) ENGINE = InnoDB;

CREATE TABLE Alerta_stock (
    idAlerta_stock INT PRIMARY KEY AUTO_INCREMENT,
    Fecha_alerta DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    Stock INT NOT NULL DEFAULT 0,
    Estado_alerta ENUM('Bajo', 'Normal') NOT NULL DEFAULT 'Bajo',
    Producto_idProducto INT NOT NULL UNIQUE,

    CONSTRAINT chk_alerta_stock
        CHECK (Stock >= 0),

    CONSTRAINT fk_alerta_producto
        FOREIGN KEY (Producto_idProducto)
        REFERENCES Producto(idProducto)
        ON DELETE CASCADE
        ON UPDATE CASCADE
) ENGINE = InnoDB;

CREATE TABLE password_resets (
    id INT PRIMARY KEY AUTO_INCREMENT,
    usuario_id INT NOT NULL,
    token VARCHAR(255) NOT NULL UNIQUE,
    expiracion DATETIME NOT NULL,

    CONSTRAINT fk_password_reset_usuario
        FOREIGN KEY (usuario_id)
        REFERENCES Usuarios(idUsuarios)
        ON DELETE CASCADE
        ON UPDATE CASCADE
) ENGINE = InnoDB;

-- ─── ÍNDICES ──────────────────────────────────────────────────────────────────

CREATE INDEX idx_movimiento_fecha
    ON Movimiento_Inventario (Fecha_Movimiento);

CREATE INDEX idx_movimiento_producto
    ON Movimiento_Inventario (Producto_idProducto);

CREATE INDEX idx_movimiento_usuario
    ON Movimiento_Inventario (Usuarios_idUsuarios);

CREATE INDEX idx_password_reset_expiracion
    ON password_resets (expiracion);

-- ─── DATOS INICIALES ──────────────────────────────────────────────────────────

INSERT INTO Roles (Nombre_Rol) VALUES
    ('Administrador'),
    ('Encargado del inventario');

INSERT INTO Categoria (
    Nombre_Categoria,
    Descripcion,
    Simbologia
) VALUES
    (
        'Herramientas',
        'Martillos, destornilladores, llaves',
        '🔨'
    ),
    (
        'Ferretería',
        'Tornillos, clavos, tuercas',
        '🔩'
    ),
    (
        'Herramientas Eléctricas',
        'Taladros, sierras, amoladoras',
        '⚡'
    ),
    (
        'Pinturas',
        'Pinturas, esmaltes, solventes',
        '🎨'
    );

INSERT INTO Proveedor (
    Nombre_Proveedor,
    Contacto
) VALUES
    ('Proveedor A', '32214224'),
    ('Proveedor B', '32323332'),
    ('Proveedor C', '31423132'),
    ('Proveedor D', '34534252');

INSERT INTO Producto (
    Nombre_Producto,
    Imagen,
    Stock_Minimo,
    ubicacion,
    price,
    wholesalePrice,
    profit,
    Categoria_idCategoria,
    Proveedor_idProveedor
) VALUES
    (
        'Martillo',
        NULL,
        10,
        'Estante 1',
        45000.00,
        35000.00,
        10000.00,
        1,
        1
    ),
    (
        'Clavos 2"',
        NULL,
        30,
        'Estante 2',
        8000.00,
        5000.00,
        3000.00,
        2,
        2
    ),
    (
        'Taladro',
        NULL,
        5,
        'Estante 1',
        180000.00,
        140000.00,
        40000.00,
        3,
        3
    ),
    (
        'Pintura Blanca',
        NULL,
        10,
        'Estante 3',
        35000.00,
        25000.00,
        10000.00,
        4,
        4
    ),
    (
        'Brocha',
        NULL,
        15,
        'Estante 3',
        12000.00,
        8000.00,
        4000.00,
        4,
        4
    );

-- Stock inicial del sistema.
-- Usuarios_idUsuarios queda NULL porque todavía no existe un usuario
-- autenticado que haya realizado estos movimientos.
INSERT INTO Movimiento_Inventario (
    Fecha_Movimiento,
    Tipo_Movimiento,
    Cantidad_Movimiento,
    Usuarios_idUsuarios,
    Producto_idProducto
) VALUES
    (
        CURRENT_TIMESTAMP,
        'Entrada',
        25,
        NULL,
        1
    ),
    (
        CURRENT_TIMESTAMP,
        'Entrada',
        100,
        NULL,
        2
    ),
    (
        CURRENT_TIMESTAMP,
        'Entrada',
        12,
        NULL,
        3
    ),
    (
        CURRENT_TIMESTAMP,
        'Entrada',
        30,
        NULL,
        4
    ),
    (
        CURRENT_TIMESTAMP,
        'Entrada',
        40,
        NULL,
        5
    );

-- ─── PROCEDIMIENTOS ───────────────────────────────────────────────────────────

DROP PROCEDURE IF EXISTS sp_registrar_movimiento;

DELIMITER $$

CREATE PROCEDURE sp_registrar_movimiento(
    IN p_fecha DATETIME,
    IN p_tipo VARCHAR(20),
    IN p_cantidad INT,
    IN p_usuario INT,
    IN p_producto INT
)
BEGIN
    DECLARE v_producto INT DEFAULT NULL;
    DECLARE v_stock INT DEFAULT 0;

    IF p_tipo IS NULL
       OR p_tipo NOT IN ('Entrada', 'Salida') THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Tipo de movimiento inválido';
    END IF;

    IF p_cantidad IS NULL OR p_cantidad <= 0 THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'La cantidad debe ser mayor que cero';
    END IF;

    SELECT idProducto
    INTO v_producto
    FROM Producto
    WHERE idProducto = p_producto
    FOR UPDATE;

    IF v_producto IS NULL THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'El producto no existe';
    END IF;

    SELECT COALESCE(SUM(
        CASE
            WHEN Tipo_Movimiento = 'Entrada'
                THEN Cantidad_Movimiento
            WHEN Tipo_Movimiento = 'Salida'
                THEN -Cantidad_Movimiento
            ELSE 0
        END
    ), 0)
    INTO v_stock
    FROM Movimiento_Inventario
    WHERE Producto_idProducto = p_producto;

    IF p_tipo = 'Salida'
       AND p_cantidad > v_stock THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Stock insuficiente';
    END IF;

    INSERT INTO Movimiento_Inventario (
        Fecha_Movimiento,
        Tipo_Movimiento,
        Cantidad_Movimiento,
        Usuarios_idUsuarios,
        Producto_idProducto
    ) VALUES (
        COALESCE(p_fecha, CURRENT_TIMESTAMP),
        p_tipo,
        p_cantidad,
        p_usuario,
        p_producto
    );
END$$

DELIMITER ;

DROP PROCEDURE IF EXISTS sp_stock_producto;

DELIMITER $$

CREATE PROCEDURE sp_stock_producto(
    IN p_producto INT
)
BEGIN
    SELECT
        p.idProducto,
        p.Nombre_Producto,
        COALESCE(SUM(
            CASE
                WHEN m.Tipo_Movimiento = 'Entrada'
                    THEN m.Cantidad_Movimiento
                WHEN m.Tipo_Movimiento = 'Salida'
                    THEN -m.Cantidad_Movimiento
                ELSE 0
            END
        ), 0) AS Stock_Actual
    FROM Producto p
    LEFT JOIN Movimiento_Inventario m
        ON p.idProducto = m.Producto_idProducto
    WHERE p.idProducto = p_producto
    GROUP BY
        p.idProducto,
        p.Nombre_Producto;
END$$

DELIMITER ;

DROP PROCEDURE IF EXISTS sp_generar_alerta;

DELIMITER $$

CREATE PROCEDURE sp_generar_alerta(
    IN p_producto INT
)
BEGIN
    DECLARE v_stock INT DEFAULT 0;
    DECLARE v_minimo INT DEFAULT 0;
    DECLARE v_estado VARCHAR(20);

    SELECT COALESCE(SUM(
        CASE
            WHEN Tipo_Movimiento = 'Entrada'
                THEN Cantidad_Movimiento
            WHEN Tipo_Movimiento = 'Salida'
                THEN -Cantidad_Movimiento
            ELSE 0
        END
    ), 0)
    INTO v_stock
    FROM Movimiento_Inventario
    WHERE Producto_idProducto = p_producto;

    SELECT Stock_Minimo
    INTO v_minimo
    FROM Producto
    WHERE idProducto = p_producto;

    IF v_stock <= v_minimo THEN
        SET v_estado = 'Bajo';
    ELSE
        SET v_estado = 'Normal';
    END IF;

    INSERT INTO Alerta_stock (
        Stock,
        Estado_alerta,
        Producto_idProducto
    ) VALUES (
        v_stock,
        v_estado,
        p_producto
    )
    ON DUPLICATE KEY UPDATE
        Fecha_alerta = CURRENT_TIMESTAMP,
        Stock = VALUES(Stock),
        Estado_alerta = VALUES(Estado_alerta);
END$$

DELIMITER ;

-- Para crear el primer administrador:
-- 1. Registra un usuario desde la aplicación.
-- 2. Ejecuta esta consulta reemplazando el correo:
--
-- UPDATE Usuarios u
-- JOIN Roles r ON r.Nombre_Rol = 'Administrador'
-- SET u.Roles_idRoles = r.idRoles
-- WHERE u.Email = 'correo-del-administrador@ejemplo.com';
--
-- Migración: registrar el costo real pagado en cada compra a proveedor
--
-- Antes de este cambio, reponer stock (Entrada) no guardaba ningún costo:
-- solo sumaba unidades. Con esto, cada Entrada puede guardar el costo
-- unitario real que se pagó (por defecto el precio mayorista del
-- producto, pero editable en el momento de la compra).
--
-- Es seguro correr esto sobre tu base de datos actual: la columna es
-- opcional (NULL), así que los movimientos que ya existen no se ven
-- afectados y seguirán mostrándose como "estimado" en el reporte.
--
-- Cómo aplicarla:
--   mysql -u tu_usuario -p tu_base_de_datos < migracion_costo_proveedor.sql

ALTER TABLE Movimiento_Inventario
    ADD COLUMN Costo_Unitario DECIMAL(10, 2) NULL
        AFTER Cantidad_Movimiento;

ALTER TABLE Movimiento_Inventario
    ADD CONSTRAINT chk_movimiento_costo_unitario
        CHECK (Costo_Unitario IS NULL OR Costo_Unitario >= 0);