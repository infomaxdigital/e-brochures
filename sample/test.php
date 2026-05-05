<?php
require __DIR__ . '/vendor/autoload.php';

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

$mail = new PHPMailer(true);



// SMTP settings (consider moving credentials to environment variables)
// $smtpHost = 'mail.nemizon2.com.au';
// $smtpUser = 'ebrochure@nemizon2.com.au';
// $smtpPass = 'LcE6xFJ5^b0k';
// $smtpPort = 587;
// $smtpSecure = PHPMailer::ENCRYPTION_STARTTLS;

$smtpHost = 'smtp.gmail.com';
$smtpUser = 'website@mmr.com.au';
$smtpPass = 'pkntwgvrbogrgwyy';
$smtpPort = 587;
$smtpSecure = PHPMailer::ENCRYPTION_STARTTLS;

// Helper to configure a PHPMailer instance
function configureMailer(PHPMailer $m, $host, $user, $pass, $port, $secure) {
    $m->isSMTP();
    $m->Host       = $host;
    $m->SMTPAuth   = true;
    $m->Username   = $user;
    $m->Password   = $pass;
    $m->SMTPSecure = $secure;
    $m->Port       = $port;
    $m->setFrom($user, 'eBrochure Form');
    $m->isHTML(true);
    $m->CharSet = 'UTF-8';
}


try {
    // Send to admin
    $mailAdmin = new PHPMailer(true);
    configureMailer($mailAdmin, $smtpHost, $smtpUser, $smtpPass, $smtpPort, $smtpSecure);
    //$mailAdmin->addAddress('info@mmr.com.au'); // admin
    $mailAdmin->addAddress('testadminuse@yopmail.com'); // admin
    if ($work_email) {
        $mailAdmin->addReplyTo($work_email, "{$first_name} {$last_name}");
    }
    $mailAdmin->Subject = 'New eBrochure Form Submission';
    $mailAdmin->Body    = "Hello Admin";
    $mailAdmin->AltBody = strip_tags(str_replace(["<br>", "<br/>", "</p>", "</div>"], "\n", $adminBody));
    $mailAdmin->send();

    // Send confirmation to customer if email provided
    if ($work_email) {
        $mailCustomer = new PHPMailer(true);
        configureMailer($mailCustomer, $smtpHost, $smtpUser, $smtpPass, $smtpPort, $smtpSecure);
        $mailCustomer->addAddress($work_email, "{$first_name} {$last_name}");
        $mailCustomer->Subject = 'We received your eBrochure request';
        $mailCustomer->Body    = "Hello user";
        $mailCustomer->AltBody = "Thank you {$first_name}. We received your eBrochure request.";
        $mailCustomer->send();
    }

    echo json_encode($response);
} catch (Exception $e) {
    // Log $e->getMessage() to a file or error logger in production
    echo json_encode([
        "title1" => "❌ Error",
        "title2" => "",
        "description" => $e->getMessage(),
        "btnText" => "Close",
        "btnLink" => "#"
    ]);
}

