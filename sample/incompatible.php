<!DOCTYPE html>
    <?php include 'config.php' ?>

    <html lang="en">
        <head>
            <meta charset="utf-8">

            <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1">

            <title><?php echo $config['client']; ?> - <?php echo $config['title']; ?></title>

            <link href="assets/css/main.css" rel="stylesheet">
            <script src="assets/js/vendor/modernizr.js"></script>

           <?php 
        $host = $_SERVER['HTTP_HOST']; 
        // echo $host;
         //if($host == "tennis.com.au" or $host == "ebrochure.tennis.com.au") {
        if($host == "e-brochures.com.au" or $host == "read.e-brochures.com.au" or $host == "prospectus.steadfastconvention.com" or $host == "steadfastconvention.com" ) {
        $gtagtracker = $config['analytics']['client_tracker'];
        }
        else {
        $gtagtracker = $config['analytics']['eb_tracker'];   
        }
        ?>
        
      <!-- Global site tag (gtag.js) - Google Analytics -->
<script async src="https://www.googletagmanager.com/gtag/js?id=<?php echo $gtagtracker; ?>"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());

  gtag('config', '<?php echo $gtagtracker; ?>');
</script>


        <?php if ($config['analytics']['enabled']): ?>
            <script type="text/javascript">
              var _gaq = _gaq || [];
              _gaq.push(['_setAccount', '<?php echo $config['analytics']['eb_tracker']; ?>']);
              _gaq.push(['_trackPageview']);
            
              (function() {
                var ga = document.createElement('script'); ga.type = 'text/javascript'; ga.async = true;
                ga.src = ('https:' == document.location.protocol ? 'https://ssl' : 'http://www') + '.google-analytics.com/ga.js';
                var s = document.getElementsByTagName('script')[0]; s.parentNode.insertBefore(ga, s);
              })();
            </script>
            <?php endif; ?>

        </head>

        <body class="incompatible">

            <div class="incompatible-browser">

                <a href="https://e-brochures.com.au/" title="E-Brochures" target="_blank"><img class="main_logo" src="assets/images/elements/eblogo-2020.svg" alt="E-Brochures"></a>
             

                <div class="notice">
                    <p><strong>You are using an unsupported web browser.</strong></p>
                    <p>This e-Brochure supports the following web browsers:</p>

                    <ul class="browser-list">
                        <li><img src="assets/images/ui/browser-chrome.png"> Google Chrome</li>
                        <li><img src="assets/images/ui/browser-firefox.png"> Mozilla Firefox</li>
                        <li><img src="assets/images/ui/browser-safari.png"> Apple Safari</li>
                        <li><img src="assets/images/ui/browser-ie.png"> Internet Explorer 10+</li>
                    </ul>

                </div>

                <div class="download">
                    <a href="<?php echo $config['pdf_url']; ?>" target="_blank">
                        <p><img src="assets/images/ui/download-icon.png"></p>
                        <p>
                            Alternatively, download the<br>
                            <strong><?php echo $config['client']; ?> - <?php echo $config['title']; ?></strong>
                        </p>
                    </a>
                </div>

            </div>

        </body>

    </html>
