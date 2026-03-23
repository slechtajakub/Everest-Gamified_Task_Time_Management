<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json");

// --- KONFIGURACE DATABÁZE ---
$host = 'md395.wedos.net'; 
$db   = 'd385440_everest';
$user = 'a385440_everest';
$pass = '6mwcJCk4';
$charset = 'utf8mb4';

$dsn = "mysql:host=$host;dbname=$db;charset=$charset";
$options = [
    PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    PDO::ATTR_EMULATE_PREPARES   => false,
];

try {
     $pdo = new PDO($dsn, $user, $pass, $options);
} catch (\PDOException $e) {
     http_response_code(500);
     echo json_encode(['error' => 'Database connection failed: ' . $e->getMessage()]);
     exit;
}

$method = $_SERVER['REQUEST_METHOD'];
$action = $_GET['action'] ?? '';

if ($method === 'POST') {
    $data = json_decode(file_get_contents('php://input'), true);

    if ($action === 'login') {
        $stmt = $pdo->prepare("SELECT * FROM users WHERE username = ?");
        $stmt->execute([$data['username']]);
        $user = $stmt->fetch();
        
        if ($user && $data['password'] === $user['password']) {
            $stmtTasks = $pdo->prepare("SELECT id, category_id as categoryId, title, difficulty, meters, completed, created_at as createdAt FROM tasks WHERE user_id = ?");
            $stmtTasks->execute([$user['id']]);
            $tasks = $stmtTasks->fetchAll();
            foreach($tasks as &$t) $t['completed'] = (bool)$t['completed'];

            $stmtCats = $pdo->prepare("SELECT id, name, icon, color FROM categories WHERE user_id = ?");
            $stmtCats->execute([$user['id']]);
            $cats = $stmtCats->fetchAll();

            echo json_encode([
                'id' => $user['id'],
                'username' => $user['username'],
                'altitude' => (float)$user['altitude'],
                'summits' => (int)$user['summits'],
                'totalFocusSeconds' => (int)$user['total_focus_seconds'],
                'avatarId' => $user['avatar_id'],
                'tasks' => $tasks,
                'categories' => count($cats) > 0 ? $cats : null
            ]);
        } else {
            http_response_code(401);
            echo json_encode(['error' => 'Invalid credentials']);
        }
    }

    if ($action === 'signup') {
        $stmt = $pdo->prepare("INSERT INTO users (username, password) VALUES (?, ?)");
        try {
            $stmt->execute([$data['username'], $data['password']]);
            echo json_encode(['id' => $pdo->lastInsertId(), 'username' => $data['username']]);
        } catch (Exception $e) {
            http_response_code(400);
            echo json_encode(['error' => 'Climber nickname already exists']);
        }
    }

    if ($action === 'sync') {
        $userId = $data['userId'];
        if (!$userId) exit;

        $stmt = $pdo->prepare("UPDATE users SET altitude = ?, summits = ?, total_focus_seconds = ?, avatar_id = ? WHERE id = ?");
        $stmt->execute([$data['altitude'], $data['summits'], $data['totalFocusSeconds'], $data['avatarId'], $userId]);

        // Transaction for cleanup and re-insert
        $pdo->beginTransaction();
        try {
            $pdo->prepare("DELETE FROM categories WHERE user_id = ?")->execute([$userId]);
            foreach ($data['categories'] as $cat) {
                $stmt = $pdo->prepare("INSERT INTO categories (id, user_id, name, icon, color) VALUES (?, ?, ?, ?, ?)");
                $stmt->execute([$cat['id'], $userId, $cat['name'], $cat['icon'], $cat['color']]);
            }

            $pdo->prepare("DELETE FROM tasks WHERE user_id = ?")->execute([$userId]);
            foreach ($data['tasks'] as $task) {
                $stmt = $pdo->prepare("INSERT INTO tasks (id, user_id, category_id, title, difficulty, meters, completed, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)");
                $stmt->execute([
                    $task['id'], 
                    $userId, 
                    $task['categoryId'], 
                    $task['title'], 
                    $task['difficulty'], 
                    $task['meters'], 
                    $task['completed'] ? 1 : 0, 
                    $task['createdAt']
                ]);
            }
            $pdo->commit();
            echo json_encode(['status' => 'success']);
        } catch (Exception $e) {
            $pdo->rollBack();
            http_response_code(500);
            echo json_encode(['error' => $e->getMessage()]);
        }
    }
}
?>