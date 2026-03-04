<?php
// api/submit_quote.php

function clean($v) {
  return trim(str_replace(["\r","\n"], " ", (string)$v));
}

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
  http_response_code(405);
  echo "Method Not Allowed";
  exit;
}

$fullName = clean($_POST["fullName"] ?? "");
$phone = clean($_POST["phone"] ?? "");
$email = clean($_POST["email"] ?? "");
$address = clean($_POST["address"] ?? "");
$preferredDate = clean($_POST["preferredDate"] ?? "");
$notes = clean($_POST["notes"] ?? "");
$estimatedTotal = clean($_POST["estimatedTotal"] ?? "0");

if ($fullName === "" || $phone === "" || $address === "") {
  http_response_code(400);
  echo "請填寫必要欄位。";
  exit;
}

$date = date("Y-m-d H:i:s");
$line = [$date, "QUOTE", $fullName, $phone, $email, $address, $preferredDate, $estimatedTotal, $notes];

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
  <title>報價請求已提交 | 中薈環保服務</title>
  <link rel="stylesheet" href="../assets/style.css" />
</head>
<body>
  <main class="section">
    <div class="container">
      <div class="card pad" style="text-align:center;">
        <h1>✅ 報價請求已提交</h1>
        <p>
          多謝 <strong><?php echo htmlspecialchars($fullName); ?></strong>！
        </p>
        <p class="muted">
          我們已收到您的報價請求，將於1個工作天內致電確認詳情及最終報價。
        </p>
        <p><strong>預計費用：</strong>HK$ <?php echo htmlspecialchars($estimatedTotal); ?></p>
        <div class="spacer"></div>
        <div class="row" style="justify-content:center;">
          <a class="btn primary" href="../index.html">返回首頁</a>
          <a class="btn" href="tel:+85239570978">致電查詢</a>
        </div>
      </div>
    </div>
  </main>
</body>
</html>