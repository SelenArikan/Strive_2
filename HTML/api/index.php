<?php
/**
 * STRIVE API - Main Entry Point
 * Routes all API requests to appropriate controllers
 */

// CORS Headers
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Content-Type: application/json');

// Handle preflight requests
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

// Autoload controllers
require_once __DIR__ . '/app/Controllers/ProductController.php';
require_once __DIR__ . '/app/Controllers/AnalyticsController.php';

// Get request method and URI
$method = $_SERVER['REQUEST_METHOD'];
$uri = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);

// Remove /api prefix if present
$uri = preg_replace('/^\/api/', '', $uri);

// Parse request body for POST/PUT
$body = json_decode(file_get_contents('php://input'), true) ?? [];

// Simple Router
try {
    // Products Routes
    if (preg_match('/^\/products\/?$/', $uri)) {
        $controller = new ProductController();

        switch ($method) {
            case 'GET':
                $controller->index();
                break;
            case 'POST':
                $controller->store($body);
                break;
            default:
                http_response_code(405);
                echo json_encode(['error' => 'Method not allowed']);
        }
    }
    // Single Product Routes
    elseif (preg_match('/^\/products\/(\d+)\/?$/', $uri, $matches)) {
        $controller = new ProductController();
        $id = $matches[1];

        switch ($method) {
            case 'GET':
                $controller->show($id);
                break;
            case 'PUT':
                $controller->update($id, $body);
                break;
            case 'DELETE':
                $controller->destroy($id);
                break;
            default:
                http_response_code(405);
                echo json_encode(['error' => 'Method not allowed']);
        }
    }
    // Analytics Routes
    elseif (preg_match('/^\/analytics\/?$/', $uri)) {
        $controller = new AnalyticsController();

        switch ($method) {
            case 'GET':
                $controller->index();
                break;
            case 'POST':
                $controller->store($body);
                break;
            default:
                http_response_code(405);
                echo json_encode(['error' => 'Method not allowed']);
        }
    }
    // Not Found
    else {
        http_response_code(404);
        echo json_encode(['error' => 'Endpoint not found', 'uri' => $uri]);
    }
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        'error' => 'Internal server error',
        'message' => $e->getMessage()
    ]);
}
