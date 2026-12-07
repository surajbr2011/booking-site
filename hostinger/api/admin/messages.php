<?php
// GET  /api/admin/messages.php
// POST /api/admin/messages.php {id, action: read|unread|delete}
require dirname(__DIR__) . '/_lib/bootstrap.php';
require_method('GET', 'POST');
require_admin();
if (method() === 'POST') {
    $in = body();
    $id = int_in($in, 'id', 1, PHP_INT_MAX);
    $action = str_in($in, 'action', 10);
    if ($action === 'read' || $action === 'unread') q('UPDATE contact_messages SET is_read = ? WHERE id = ?', [$action === 'read' ? 1 : 0, $id]);
    elseif ($action === 'delete') q('DELETE FROM contact_messages WHERE id = ?', [$id]);
    else fail('Unknown action');
}
$rows = q('SELECT id, name, email, phone, subject, message, is_read, created_at FROM contact_messages ORDER BY created_at DESC LIMIT 500')->fetchAll();
foreach ($rows as &$r) { $r['id'] = (int) $r['id']; $r['is_read'] = (bool) $r['is_read']; }
json_out(['messages' => $rows]);
