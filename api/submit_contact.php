<?php
// api/submit_contact.php

function clean($v) {
  return trim(str_replace(["\r","\n"], " ", (string)$v));
}

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
  http_response_code(405);
  echo "Method Not Allowed";
  exit;
}

$name = clean($_POST["name"] ?? "");
$phone = clean($_POST["phone"] ?? "");
$email = clean($_POST["email"] ?? "");
$subject = clean($_POST["subject"] ?? "");
$message = clean($_POST["message"] ?? "");

if ($name === "" || $phone === "" || $message === "") {
  http_response_code(400);
  echo "請填寫必要欄位。";
  exit;
}

$date = date("Y-m-d H:i:s");
$line = [$date, "CONTACT", $name, $phone, $email, $subject, $message];

$dataDir = __DIR__ . "/../data";
$file = $dataDir . "/leads.csv";

if (!is_dir($dataDir)) {
  mkdir($dataDir, 0755, true);
}

$fp = fopen($file, "a");
if ($fp) {
  fputcsv($fp, $line);
  fclose($fp);
}

?>
<!DOCTYPE html>
<html lang="zh-Hant-HK">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>訊息已發送 | 中薈環保服務</title>
  <link rel="stylesheet" href="../assets/style.css" />
</head>
<body>
  <main class="section">
    <div class="container">
      <div class="card pad" style="text-align:center;">
        <h1>✅ 訊息已發送</h1>
        <p>
          多謝 <strong><?php echo htmlspecialchars($name); ?></strong>！
        </p>
        <p class="muted">
          我們已收到您的訊息，將會盡快回覆。
        </p>
        <div class="spacer"></div>
        <a class="btn primary" href="../index.html">返回首頁</a>
      </div>
    </div>
  </main>
</body>
</html>