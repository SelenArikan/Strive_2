-- STRIVE Database Schema for MSSQL
-- Run this script to create the required tables

-- Create Products Table
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'products')
BEGIN
    CREATE TABLE products (
        id BIGINT PRIMARY KEY,
        name NVARCHAR(255) NOT NULL,
        main_category NVARCHAR(100),
        category NVARCHAR(100),
        sizes NVARCHAR(MAX),  -- JSON array: [5, 7]
        court_type NVARCHAR(50),
        price DECIMAL(10,2) NOT NULL,
        original_price DECIMAL(10,2),
        rating DECIMAL(2,1) DEFAULT 4.5,
        description NVARCHAR(MAX),
        features NVARCHAR(MAX),  -- JSON array
        image NVARCHAR(500),
        media NVARCHAR(MAX),  -- JSON array
        in_stock BIT DEFAULT 1,
        created_at DATETIME2 DEFAULT GETDATE()
    );
    PRINT 'Products table created successfully';
END
GO

-- Create Analytics Table
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'analytics')
BEGIN
    CREATE TABLE analytics (
        id INT IDENTITY(1,1) PRIMARY KEY,
        type NVARCHAR(50) NOT NULL,
        product_id BIGINT,
        timestamp DATETIME2 DEFAULT GETDATE(),
        FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE SET NULL
    );
    PRINT 'Analytics table created successfully';
END
GO

-- Create Index for faster queries
IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'IX_products_created_at')
BEGIN
    CREATE INDEX IX_products_created_at ON products(created_at DESC);
END
GO

IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'IX_analytics_timestamp')
BEGIN
    CREATE INDEX IX_analytics_timestamp ON analytics(timestamp DESC);
END
GO

-- Insert Sample Product Data
-- Uncomment and run this to add sample products

/*
INSERT INTO products (id, name, main_category, category, sizes, court_type, price, original_price, rating, description, image, media, in_stock, created_at)
VALUES 
(1768461859858, 'Strive for Success', 'Basketbol Topu', 'Homedoor', '[5]', 'Indoor (Pro)', 1000.00, 1000.00, 4.5, 
 'Premium sessiz basketbol topu, evde antrenman için ideal.', 
 '/assets/uploads/product_1768461646681_603uij.png',
 '[{"type":"image","url":"/assets/uploads/product_1768461646681_603uij.png"}]',
 1, GETDATE());
*/

PRINT 'Database schema setup complete!';
