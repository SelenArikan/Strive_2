<?php
/**
 * STRIVE API - Analytics Controller
 * Handles analytics tracking
 */

require_once __DIR__ . '/../config/database.php';

class AnalyticsController
{
    private $db;

    public function __construct()
    {
        $this->db = Database::getInstance()->getConnection();
    }

    /**
     * POST /api/analytics - Track an event
     */
    public function store($data)
    {
        try {
            $stmt = $this->db->prepare("
                INSERT INTO analytics (type, product_id, timestamp)
                VALUES (?, ?, GETDATE())
            ");

            $stmt->execute([
                $data['type'] ?? 'view',
                $data['productId'] ?? null
            ]);

            return $this->jsonResponse(['success' => true]);
        } catch (Exception $e) {
            return $this->errorResponse('Failed to track event', 500);
        }
    }

    /**
     * GET /api/analytics - Get analytics summary
     */
    public function index()
    {
        try {
            // Get total events by type
            $stmt = $this->db->prepare("
                SELECT type, COUNT(*) as count
                FROM analytics
                GROUP BY type
            ");
            $stmt->execute();
            $summary = $stmt->fetchAll(PDO::FETCH_ASSOC);

            // Get recent events
            $stmt = $this->db->prepare("
                SELECT TOP 50 * FROM analytics
                ORDER BY timestamp DESC
            ");
            $stmt->execute();
            $recent = $stmt->fetchAll(PDO::FETCH_ASSOC);

            return $this->jsonResponse([
                'summary' => $summary,
                'recent' => $recent
            ]);
        } catch (Exception $e) {
            return $this->errorResponse('Failed to fetch analytics', 500);
        }
    }

    private function jsonResponse($data, $status = 200)
    {
        http_response_code($status);
        header('Content-Type: application/json');
        header('Access-Control-Allow-Origin: *');
        header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
        header('Access-Control-Allow-Headers: Content-Type');
        echo json_encode($data);
        exit;
    }

    private function errorResponse($message, $status = 400)
    {
        return $this->jsonResponse(['error' => $message], $status);
    }
}
