<?php
// Removes a customer's name and email address from saved quotations and the
// email history, for a deletion request. Command line only.
//
//   php server/tools/anonymise_customer.php customer@example.com           (shows what would change)
//   php server/tools/anonymise_customer.php customer@example.com --apply   (makes the change)
//
// Quotation amounts and items are kept for the business records.
if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit;
}

require_once __DIR__ . '/../config.php';

$email = trim($argv[1] ?? '');
$apply = in_array('--apply', $argv, true);
if ($email === '' || filter_var($email, FILTER_VALIDATE_EMAIL) === false) {
    fwrite(STDERR, "Usage: php server/tools/anonymise_customer.php customer@example.com [--apply]\n");
    exit(1);
}

$pdo = db();
$q = $pdo->prepare("SELECT id, reference, customer_name FROM quotations WHERE customer_email = ? OR last_sent_to = ?");
$q->execute([$email, $email]);
$quotations = $q->fetchAll();
$e = $pdo->prepare("SELECT COUNT(*) FROM quotation_emails WHERE sent_to = ?");
$e->execute([$email]);
$emailRows = (int)$e->fetchColumn();

echo count($quotations) . " quotation(s) and $emailRows email history row(s) mention this address.\n";
foreach ($quotations as $row) echo "  " . $row['reference'] . "\n";

if (!$apply) {
    echo "Nothing changed. Run again with --apply to remove the name and address.\n";
    exit(0);
}

$pdo->beginTransaction();
try {
    $pdo->prepare("UPDATE quotations SET customer_name = NULL, customer_email = NULL, updated_at = NOW() WHERE customer_email = ?")->execute([$email]);
    $pdo->prepare("UPDATE quotations SET last_sent_to = NULL WHERE last_sent_to = ?")->execute([$email]);
    $pdo->prepare("UPDATE quotation_emails SET sent_to = 'removed on request' WHERE sent_to = ?")->execute([$email]);
    $pdo->commit();
    echo "Done. The name and address were removed.\n";
} catch (Throwable $ex) {
    $pdo->rollBack();
    fwrite(STDERR, 'Failed, nothing was changed: ' . $ex->getMessage() . "\n");
    exit(1);
}
