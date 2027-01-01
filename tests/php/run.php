<?php
// Runs the backend unit tests with plain PHP (no extra tools needed):
//   php tests/php/run.php
// Exits with 1 if any test fails.

$GLOBALS['__tests'] = [];
$GLOBALS['__failures'] = 0;

function test(string $name, callable $fn): void { $GLOBALS['__tests'][] = [$name, $fn]; }

function assert_same($expected, $actual, string $message = ''): void
{
    if ($expected !== $actual) {
        throw new Exception(($message ? "$message: " : '') . 'expected ' . var_export($expected, true) . ', got ' . var_export($actual, true));
    }
}

function assert_true($value, string $message = 'expected true'): void
{
    if ($value !== true) throw new Exception($message);
}

foreach (glob(__DIR__ . '/*_test.php') as $file) require $file;

foreach ($GLOBALS['__tests'] as [$name, $fn]) {
    try {
        $fn();
        echo "ok   $name\n";
    } catch (Throwable $e) {
        $GLOBALS['__failures']++;
        echo "FAIL $name\n     " . $e->getMessage() . "\n";
    }
}

$total = count($GLOBALS['__tests']);
echo "\n" . ($total - $GLOBALS['__failures']) . " of $total tests passed\n";
exit($GLOBALS['__failures'] > 0 ? 1 : 0);
