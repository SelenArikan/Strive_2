<?php
/**
 * STRIVE API - Product Controller
 * Handles all product-related API endpoints
 */

require_once __DIR__ . '/../config/database.php';

class ProductController {
    private $db;

    public function __construct() {
        $this->db = Database::getInstance()->getConnection();
    }

    /**
     * GET /api/products - Get all products
     */
    public function index() {
        try {
            $stmt = $this->db->prepare("
                SELECT * FROM products 
                ORDER BY created_at DESC
            ");
            $stmt->execute();
            $products = $stmt->fetchAll(PDO::FETCH_ASSOC);
            
            // Transform to frontend format
            $formattedProducts = array_map([$this, 'toFrontendFormat'], $products);
            
            return $this->jsonResponse([
                'products' => $formattedProducts,
                'sizes' => [],
                'courtTypes' => []
            ]);
        } catch (Exception $e) {
            return $this->errorResponse('Failed to fetch products', 500);
        }
    }

    /**
     * GET /api/products/{id} - Get single product
     */
    public function show($id) {
        try {
            $stmt = $this->db->prepare("SELECT * FROM products WHERE id = ?");
            $stmt->execute([$id]);
            $product = $stmt->fetch(PDO::FETCH_ASSOC);
            
            if (!$product) {
                return $this->errorResponse('Product not found', 404);
            }
            
            return $this->jsonResponse([
                'product' => $this->toFrontendFormat($product)
            ]);
        } catch (Exception $e) {
            return $this->errorResponse('Failed to fetch product', 500);
        }
    }

    /**
     * POST /api/products - Create new product
     */
    public function store($data) {
        try {
            $stmt = $this->db->prepare("
                INSERT INTO products (
                    id, name, main_category, category, sizes, court_type,
                    price, original_price, rating, description, features,
                    image, media, in_stock, created_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, GETDATE())
            ");
            
            $stmt->execute([
                $data['id'],
                $data['name'],
                $data['mainCategory'] ?? null,
                $data['category'] ?? null,
                json_encode($data['sizes'] ?? []),
                $data['courtType'] ?? null,
                $data['price'],
                $data['originalPrice'] ?? null,
                $data['rating'] ?? 4.5,
                $data['description'] ?? null,
                json_encode($data['features'] ?? []),
                $data['image'],
                json_encode($data['media'] ?? []),
                $data['inStock'] ?? true
            ]);
            
            return $this->jsonResponse(['success' => true, 'id' => $data['id']]);
        } catch (Exception $e) {
            return $this->errorResponse('Failed to create product: ' . $e->getMessage(), 500);
        }
    }

    /**
     * PUT /api/products/{id} - Update product
     */
    public function update($id, $data) {
        try {
            $stmt = $this->db->prepare("
                UPDATE products SET
                    name = ?,
                    main_category = ?,
                    category = ?,
                    sizes = ?,
                    court_type = ?,
                    price = ?,
                    original_price = ?,
                    rating = ?,
                    description = ?,
                    features = ?,
                    image = ?,
                    media = ?,
                    in_stock = ?
                WHERE id = ?
            ");
            
            $stmt->execute([
                $data['name'],
                $data['mainCategory'] ?? null,
                $data['category'] ?? null,
                json_encode($data['sizes'] ?? []),
                $data['courtType'] ?? null,
                $data['price'],
                $data['originalPrice'] ?? null,
                $data['rating'] ?? 4.5,
                $data['description'] ?? null,
                json_encode($data['features'] ?? []),
                $data['image'],
                json_encode($data['media'] ?? []),
                $data['inStock'] ?? true,
                $id
            ]);
            
            return $this->jsonResponse(['success' => true]);
        } catch (Exception $e) {
            return $this->errorResponse('Failed to update product', 500);
        }
    }

    /**
     * DELETE /api/products/{id} - Delete product
     */
    public function destroy($id) {
        try {
            $stmt = $this->db->prepare("DELETE FROM products WHERE id = ?");
            $stmt->execute([$id]);
            
            return $this->jsonResponse(['success' => true]);
        } catch (Exception $e) {
            return $this->errorResponse('Failed to delete product', 500);
        }
    }

    /**
     * Transform database row to frontend format
     */
    private function toFrontendFormat($product) {
        return [
            'id' => (int)$product['id'],
            'name' => $product['name'],
            'mainCategory' => $product['main_category'],
            'category' => $product['category'],
            'sizes' => json_decode($product['sizes'] ?? '[]', true),
            'courtType' => $product['court_type'],
            'price' => (float)$product['price'],
            'originalPrice' => $product['original_price'] ? (float)$product['original_price'] : null,
            'rating' => (float)($product['rating'] ?? 4.5),
            'description' => $product['description'],
            'features' => json_decode($product['features'] ?? '[]', true),
            'image' => $product['image'],
            'media' => json_decode($product['media'] ?? '[]', true),
            'inStock' => (bool)$product['in_stock'],
            'createdAt' => $product['created_at']
        ];
    }

    private function jsonResponse($data, $status = 200) {
        http_response_code($status);
        header('Content-Type: application/json');
        header('Access-Control-Allow-Origin: *');
        header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
        header('Access-Control-Allow-Headers: Content-Type');
        echo json_encode($data);
        exit;
    }

    private function errorResponse($message, $status = 400) {
        return $this->jsonResponse(['error' => $message], $status);
    }
}
