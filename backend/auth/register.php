<?php
// CORS headers
header('Access-Control-Allow-Origin: http://localhost:4200');
header('Access-Control-Allow-Credentials: true');
header('Access-Control-Allow-Headers: Content-Type');
header('Access-Control-Allow-Methods: POST, OPTIONS');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

header('Content-Type: application/json');

$input = json_decode(file_get_contents('php://input'), true);

if (!isset($input['nom'], $input['email'], $input['password'], $input['role'])) {
    echo json_encode(['success' => false, 'message' => 'Tous les champs sont requis.']);
    exit;
}

$nom = $input['nom'];
$email = $input['email'];
$password = $input['password'];
$role = $input['role'];

try {
    $pdo = new PDO('mysql:host=127.0.0.1;dbname=gestion_formation;charset=utf8mb4', 'root', '', [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
    ]);
    // Email unique :
    $stmt = $pdo->prepare('SELECT id FROM utilisateurs WHERE email = ? LIMIT 1');
    $stmt->execute([$email]);
    if ($stmt->fetch()) {
        echo json_encode(['success' => false, 'message' => 'Cet email existe déjà.']);
        exit;
    }

    $hash = password_hash($password, PASSWORD_DEFAULT);
    $stmt = $pdo->prepare('INSERT INTO utilisateurs (nom, email, password, role, statut) VALUES (?, ?, ?, ?, "actif")');
    $stmt->execute([$nom, $email, $hash, $role]);

    echo json_encode(['success' => true, 'message' => 'Inscription réussie. Vous pouvez vous connecter.']);
} catch (Exception $e) {
    echo json_encode(['success' => false, 'message' => 'Erreur serveur: '.$e->getMessage()]);
}
?>
