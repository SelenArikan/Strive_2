<?php
/**
 * STRIVE API - Database Configuration
 * MSSQL Connection using PDO
 */

class Database
{
    private static $instance = null;
    private $connection;

    // MSSQL Configuration - Update these values for your server
    private $config = [
        'host' => 'localhost',          // Your MSSQL server address
        'port' => '1433',               // Default MSSQL port
        'database' => 'strive_db',      // Database name
        'username' => 'sa',             // Database username
        'password' => 'your_password',  // Database password
        'charset' => 'UTF-8'
    ];

    private function __construct()
    {
        try {
            $dsn = "sqlsrv:Server={$this->config['host']},{$this->config['port']};Database={$this->config['database']}";

            $this->connection = new PDO($dsn, $this->config['username'], $this->config['password'], [
                PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                PDO::SQLSRV_ATTR_ENCODING => PDO::SQLSRV_ENCODING_UTF8
            ]);
        } catch (PDOException $e) {
            die(json_encode([
                'error' => 'Database connection failed',
                'message' => $e->getMessage()
            ]));
        }
    }

    public static function getInstance()
    {
        if (self::$instance === null) {
            self::$instance = new self();
        }
        return self::$instance;
    }

    public function getConnection()
    {
        return $this->connection;
    }
}
