<?php
require __DIR__ . '/vendor/autoload.php';

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

$mail = new PHPMailer(true);

// Collect and sanitize form data
$first_name   = htmlspecialchars(trim($_POST['first_name'] ?? ''));
$last_name    = htmlspecialchars(trim($_POST['last_name'] ?? ''));
$phone        = htmlspecialchars(trim($_POST['phone'] ?? ''));
$work_email   = filter_var(trim($_POST['work_email'] ?? ''), FILTER_VALIDATE_EMAIL) ? trim($_POST['work_email']) : '';
$company_name = htmlspecialchars(trim($_POST['company_name'] ?? ''));
$company_size = htmlspecialchars(trim($_POST['company_size'] ?? ''));
$additional_info = nl2br(htmlspecialchars(trim($_POST['additional_info'] ?? '')));
$options      = isset($_POST['ebrochure_option']) ? htmlspecialchars(implode(", ", $_POST['ebrochure_option'])) : "";
$oriOptions = isset($_POST['ebrochure_option']) ? $_POST['ebrochure_option'] : "";

$existingEmail = "no";
$customEmail = "no";

if (in_array('To work with an existing document', $oriOptions)) {
    $existingEmail = "yes";
}
if (in_array('To design a new document from scratch', $oriOptions)) {
    $customEmail = "yes";
}


// Admin email HTML template
$adminBody = "
<html>
<head>
    <meta charset='utf-8'>
    <style>
        body { font-family: Arial, sans-serif; color: #333; }
        .container { padding: 20px; }
        .heading { background:#0a66c2; color:#fff; padding:10px; border-radius:4px; }
        .field { margin:10px 0; }
        .label { font-weight:700; }
    </style>
</head>
<body>
<div style=\"border:1px solid #d5d5d5; font-family:Arial, sans-serif; font-size:14px;\">
        <div style=\"background:#f5f5f5; padding:12px 15px; font-size:18px; font-weight:700;\">
                New eBrochure Request
        </div>

        <table style=\"width:100%; border-collapse:collapse;\">
                <tr style=\"background:#f0f7ff;\">
                        <td style=\"padding:10px; font-weight:700; width:40%;\">First up, what's your name?</td>
                        <td style=\"padding:10px;\">{$first_name} {$last_name}</td>
                </tr>

                <tr style=\"background:#ffffff;\">
                        <td style=\"padding:10px; font-weight:700;\">And your email address?</td>
                        <td style=\"padding:10px;\">{$work_email}</td>
                </tr>

                <tr style=\"background:#f0f7ff;\">
                        <td style=\"padding:10px; font-weight:700;\">What's the best phone number to contact you on?</td>
                        <td style=\"padding:10px;\">{$phone}</td>
                </tr>

                <tr style=\"background:#ffffff;\">
                        <td style=\"padding:10px; font-weight:700;\">Would you like</td>
                        <td style=\"padding:10px;\">{$options}</td>
                </tr>

                <tr style=\"background:#f0f7ff;\">
                        <td style=\"padding:10px; font-weight:700;\">Company name</td>
                        <td style=\"padding:10px;\">{$company_name}</td>
                </tr>

                <tr style=\"background:#ffffff;\">
                        <td style=\"padding:10px; font-weight:700;\">Company size</td>
                        <td style=\"padding:10px;\">{$company_size}</td>
                </tr>

                <tr style=\"background:#f0f7ff;\">
                        <td style=\"padding:10px; font-weight:700;\">Additional information</td>
                        <td style=\"padding:10px;\">{$additional_info}</td>
                </tr>
        </table>
</div>
</body>
</html>
";

// Customer confirmation HTML template
$customerBodyExistingEmail = "
<html>
<head>
    <meta charset='utf-8'>
</head>
<body>
    <table style=\"background-color: #ffffff;\" role=\"presentation\" border=\"0\" width=\"100%\" cellspacing=\"0\" cellpadding=\"0\">
<tbody>
<tr>
<td align=\"center\">
<table style=\"max-width: 600px; background: #F5F4ED;\" role=\"presentation\" border=\"0\" width=\"600\" cellspacing=\"0\" cellpadding=\"0\">
<tbody>
<tr>
<td style=\"padding: 20px; text-align: left;\"><img style=\"display: block; border: 0; max-width: 180px;\" src=\"https://www.e-brochures.com.au/wp-content/uploads/2025/09/Group-1.png\" alt=\"eBrochures\" /></td>
<td style=\"padding: 20px; text-align: right; font-size: 12px;\"></td>
</tr>
<tr>
<td style=\"padding: 40px 30px 20px; text-align: left;\" colspan=\"2\">
<h1 style=\"margin: 0; font-size: 45px; font-weight: normal; color: #000; line-height: 1;\">Thanks for</h1>
<p style=\"font-weight: bold; color: #000; font-size: 45px; margin: 0;\">getting in touch</p>
<img style=\"max-width: 450px; margin-top: 40px; display: block;\" src=\"https://www.e-brochures.com.au/wp-content/uploads/2025/09/Group-1387.png\" alt=\"Illustration\" width=\"100%\" /></td>
</tr>
<tr>
<td style=\"padding: 20px 30px; font-size: 20px; line-height: 28px; color: #333333;\" colspan=\"2\">
<p style=\"margin: 0 0 15px; font-weight: bold;\">Hi {$first_name},</p>
<p style=\"margin: 0 0 15px;\">The eBrochures team has received your enquiry and we'll be in touch soon.</p>
<p style=\"margin: 0 0 15px;\">Got more details to share? Download our briefing template below, it's an easy way to get a head start on your project.</p>
<p style=\"margin: 0 0 15px;\">We're excited to help bring your content to life. Thanks for choosing eBrochures, the smarter way to go digital.</p>
</td>
</tr>
<tr>
<td style=\"padding: 10px 30px 0px;\" colspan=\"2\" align=\"left\"><a style=\"display: inline-block; background-color: #000000; color: #ffffff; text-decoration: none; padding: 12px 25px; border-radius: 100px; font-size: 18px; margin: 5px;\" href=\"https://www.e-brochures.com.au/thank-you-existing/\">DOWNLOAD BRIEFING FORM <img style=\"vertical-align: middle;\" src=\"https://www.e-brochures.com.au/wp-content/uploads/2025/09/arrow_outward.png\" /></a></td>
</tr>
<tr>
<td style=\"padding: 10px 30px 40px;\" colspan=\"2\" align=\"left\"><a style=\"display: inline-block; background-color: #000000; color: #ffffff; text-decoration: none; padding: 12px 55px; border-radius: 100px; font-size: 18px; margin: 5px;\" href=\"mailto:info@mmr.com.au\" target=\"_blank\" rel=\"noopener\">TALK WITH OUR TEAM <img style=\"vertical-align: middle;\" src=\"https://www.e-brochures.com.au/wp-content/uploads/2025/09/arrow_outward.png\" /></a></td>
</tr>
<tr>
<td style=\"background-color: #000000; color: #ffffff; padding: 70px 30px; text-align: left; font-size: 13px; line-height: 20px;\" colspan=\"2\"><img style=\"display: block;\" src=\"https://www.e-brochures.com.au/wp-content/uploads/2025/09/Group-463.png\" />
<p style=\"margin: 50px 0 0; letter-spacing: 2.25px; font-size: 15px;\">POWERED BY</p>
<p style=\"margin: 10px 0;\"><img src=\"https://www.e-brochures.com.au/wp-content/uploads/2025/09/MMR-Logo_RGB.png\" /></p>
<p style=\"margin-top: 20px; margin-bottom: 0;\">Copyright © 2026 eBrochures by MMR.</p>
<p style=\"margin: 0;\">All rights reserved. <a style=\"color: #ffffff; text-decoration: none;\" href=\"https://www.e-brochures.com.au/privacy-policy/\">Privacy Policy.</a></p>
<p style=\"font-size: 20px; font-weight: bold; margin: 50px 0 0 0;\">Follow Us</p>
<p style=\"margin: 10px 0;\"><a style=\"color: #ffffff; margin: 0 10px 0 0;\" href=\"https://www.linkedin.com/company/31168243/admin/\" target=\"_blank\" rel=\"noopener\"><img src=\"https://www.e-brochures.com.au/wp-content/uploads/2025/09/linkedin-icon.png\" /></a>
<a style=\"color: #ffffff; margin: 0 10px;\" href=\"https://www.facebook.com/eBrochures/\" target=\"_blank\" rel=\"noopener\"><img src=\"https://www.e-brochures.com.au/wp-content/uploads/2025/09/facebook-icon.png\" /></a>
<a style=\"color: #ffffff; margin: 0 10px;\" href=\"https://www.instagram.com/ebrochures/\" target=\"_blank\" rel=\"noopener\"><img src=\"https://www.e-brochures.com.au/wp-content/uploads/2025/09/instagram-icon.png\" /></a></p>
<p style=\"font-weight: bold; font-size: 14px; margin: 50px 0 0 0;\">You can find us at</p>
<p style=\"margin: 10px 0 0 0;\">50 Albert Street, South Melbourne Victoria, Australia, 3205</p>
</td>
</tr>
</tbody>
</table>
</td>
</tr>
</tbody>
</table>
</body>
</html>
";




// Customer confirmation HTML template
$customerBodyCustomEmail = "
<html>
<head>
    <meta charset='utf-8'>
</head>
<body>
    <table style=\"background-color: #ffffff;\" role=\"presentation\" border=\"0\" width=\"100%\" cellspacing=\"0\" cellpadding=\"0\">
<tbody>
<tr>
<td align=\"center\">
<table style=\"max-width: 600px; background: #F5F4ED;\" role=\"presentation\" border=\"0\" width=\"600\" cellspacing=\"0\" cellpadding=\"0\">
<tbody>
<tr>
<td style=\"padding: 20px; text-align: left;\"><img style=\"display: block; border: 0; max-width: 180px;\" src=\"https://www.e-brochures.com.au/wp-content/uploads/2025/09/Group-1.png\" alt=\"eBrochures\" /></td>
<td style=\"padding: 20px; text-align: right; font-size: 12px;\"></td>
</tr>
<tr>
<td style=\"padding: 40px 30px 20px; text-align: left;\" colspan=\"2\">
<h1 style=\"margin: 0; font-size: 45px; font-weight: normal; color: #000; line-height: 1;\">Thanks for</h1>
<p style=\"font-weight: bold; color: #000; font-size: 45px; margin: 0;\">getting in touch</p>
<img style=\"max-width: 450px; margin-top: 40px; display: block;\" src=\"https://www.e-brochures.com.au/wp-content/uploads/2025/09/Group-1387.png\" alt=\"Illustration\" width=\"100%\" /></td>
</tr>
<tr>
<td style=\"padding: 20px 30px; font-size: 20px; line-height: 28px; color: #333333;\" colspan=\"2\">
<p style=\"margin: 0 0 15px; font-weight: bold;\">Hi {$first_name},</p>
<p style=\"margin: 0 0 15px;\">The eBrochures team has received your enquiry and we'll be in touch soon.</p>
<p style=\"margin: 0 0 15px;\">Got more details to share? Download our briefing template below, it's an easy way to get a head start on your project.</p>
<p style=\"margin: 0 0 15px;\">We're excited to help bring your content to life. Thanks for choosing eBrochures, the smarter way to go digital.</p>
</td>
</tr>
<tr>
<td style=\"padding: 10px 30px 0px;\" colspan=\"2\" align=\"left\"><a style=\"display: inline-block; background-color: #000000; color: #ffffff; text-decoration: none; padding: 12px 25px; border-radius: 100px; font-size: 18px; margin: 5px;\" href=\"https://www.e-brochures.com.au/thank-you-custom/\">DOWNLOAD BRIEFING FORM <img style=\"vertical-align: middle;\" src=\"https://www.e-brochures.com.au/wp-content/uploads/2025/09/arrow_outward.png\" /></a></td>
</tr>
<tr>
<td style=\"padding: 10px 30px 40px;\" colspan=\"2\" align=\"left\"><a style=\"display: inline-block; background-color: #000000; color: #ffffff; text-decoration: none; padding: 12px 55px; border-radius: 100px; font-size: 18px; margin: 5px;\" href=\"mailto:info@mmr.com.au\" target=\"_blank\" rel=\"noopener\">TALK WITH OUR TEAM <img style=\"vertical-align: middle;\" src=\"https://www.e-brochures.com.au/wp-content/uploads/2025/09/arrow_outward.png\" /></a></td>
</tr>
<tr>
<td style=\"background-color: #000000; color: #ffffff; padding: 70px 30px; text-align: left; font-size: 13px; line-height: 20px;\" colspan=\"2\"><img style=\"display: block;\" src=\"https://www.e-brochures.com.au/wp-content/uploads/2025/09/Group-463.png\" />
<p style=\"margin: 50px 0 0; letter-spacing: 2.25px; font-size: 15px;\">POWERED BY</p>
<p style=\"margin: 10px 0;\"><img src=\"https://www.e-brochures.com.au/wp-content/uploads/2025/09/MMR-Logo_RGB.png\" /></p>
<p style=\"margin-top: 20px; margin-bottom: 0;\">Copyright © 2026 eBrochures by MMR.</p>
<p style=\"margin: 0;\">All rights reserved. <a style=\"color: #ffffff; text-decoration: none;\" href=\"https://www.e-brochures.com.au/privacy-policy/\">Privacy Policy.</a></p>
<p style=\"font-size: 20px; font-weight: bold; margin: 50px 0 0 0;\">Follow Us</p>
<p style=\"margin: 10px 0;\"><a style=\"color: #ffffff; margin: 0 10px 0 0;\" href=\"https://www.linkedin.com/company/31168243/admin/\" target=\"_blank\" rel=\"noopener\"><img src=\"https://www.e-brochures.com.au/wp-content/uploads/2025/09/linkedin-icon.png\" /></a>
<a style=\"color: #ffffff; margin: 0 10px;\" href=\"https://www.facebook.com/eBrochures/\" target=\"_blank\" rel=\"noopener\"><img src=\"https://www.e-brochures.com.au/wp-content/uploads/2025/09/facebook-icon.png\" /></a>
<a style=\"color: #ffffff; margin: 0 10px;\" href=\"https://www.instagram.com/ebrochures/\" target=\"_blank\" rel=\"noopener\"><img src=\"https://www.e-brochures.com.au/wp-content/uploads/2025/09/instagram-icon.png\" /></a></p>
<p style=\"font-weight: bold; font-size: 14px; margin: 50px 0 0 0;\">You can find us at</p>
<p style=\"margin: 10px 0 0 0;\">50 Albert Street, South Melbourne Victoria, Australia, 3205</p>
</td>
</tr>
</tbody>
</table>
</td>
</tr>
</tbody>
</table>
</body>
</html>
";

// SMTP settings (consider moving credentials to environment variables)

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

$response = [
    "title1" => "Thanks for",
    "title2" => "reaching out",
    "description" => "We have received your message and one of our team members will get back to you shortly. In the free time, feel free to explore our demo eBrochure and see what's possible.",
    "btnText" => "View Demo eBrochure",
    "btnLink" => "#"
];

try {
    // Send to admin
    $mailAdmin = new PHPMailer(true);
    configureMailer($mailAdmin, $smtpHost, $smtpUser, $smtpPass, $smtpPort, $smtpSecure);
    $mailAdmin->addAddress('info@mmr.com.au'); // admin
    if ($work_email) {
        $mailAdmin->addReplyTo($work_email, "{$first_name} {$last_name}");
    }
    $mailAdmin->Subject = 'New eBrochure Form Submission';
    $mailAdmin->Body    = $adminBody;
    $mailAdmin->AltBody = strip_tags(str_replace(["<br>", "<br/>", "</p>", "</div>"], "\n", $adminBody));
    $mailAdmin->send();

    // Send confirmation to customer if email provided
    if ($work_email && $existingEmail == "yes") {
        $mailCustomer = new PHPMailer(true);
        configureMailer($mailCustomer, $smtpHost, $smtpUser, $smtpPass, $smtpPort, $smtpSecure);
        $mailCustomer->addAddress($work_email, "{$first_name} {$last_name}");
        $mailCustomer->Subject = 'We received your eBrochure request';
        $mailCustomer->Body    = $customerBodyExistingEmail;
        $mailCustomer->AltBody = "Thank you {$first_name}. We received your eBrochure request.";
        $mailCustomer->send();
    }


    if ($work_email && $customEmail == "yes") {
        $mailCustomer = new PHPMailer(true);
        configureMailer($mailCustomer, $smtpHost, $smtpUser, $smtpPass, $smtpPort, $smtpSecure);
        $mailCustomer->addAddress($work_email, "{$first_name} {$last_name}");
        $mailCustomer->Subject = 'We received your eBrochure request';
        $mailCustomer->Body    = $customerBodyCustomEmail;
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

