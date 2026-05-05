<!DOCTYPE html>

<html lang="en">

    <head>

        <meta charset="utf-8">



        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1">



        <title><?php echo $config['title']; ?> - <?php echo $config['client']; ?></title>



        <link href="assets/css/main.css" rel="stylesheet">

        <link href="assets/css/animate.css" rel="stylesheet">

        <link href="assets/css/custom.css?v=0.0.3" rel="stylesheet">



        <script src="https://cdnjs.cloudflare.com/ajax/libs/modernizr/2.8.3/modernizr.min.js"></script>

        <script src="assets/js/vendor/jquery.js"></script>

        <script src="assets/js/e-brochure.js?v=0.0.3"></script>

        <script src="assets/js/countup.js"></script>

        

        <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>

        <script src="https://cdn.jsdelivr.net/npm/chartjs-plugin-datalabels@2"></script>

        <script src="https://code.createjs.com/1.0.0/createjs.min.js"></script>

        <script src="assets/animation/home/Home Illustration 2_730x730.js"></script>

        <script src="assets/animation/Page2/Page 2 Illustration_730x730.js"></script>

        <script src="assets/animation/Page5/Page 5 Illustration_730x730.js"></script>

        <script src="assets/animation/Page6/Page 6 Illustration_730x730.js"></script>

        <script src="assets/js/custom.js?v=0.0.3"></script>

        <!-- <script src="assets/animation/benefits/Benefits Illustration_730x760.js"></script>

        <script src="assets/animation/compare/Compare Illustration_730x720.js"></script>

        <script src="assets/animation/example/Examples Illustration_730x760.js"></script> -->

    

        

        

        <!-- favicons -->

        <link rel="shortcut icon" href="assets/favicon/favicon.ico">

        

        <!-- Facebook OpenGraph tags -->

        <meta property="og:title" content="<?php echo $config['client']; ?> - <?php echo $config['title']; ?>"/>

        <meta property="og:image" content="<?php echo $config['fb_thumbnail']; ?>"/>

        <meta property="og:site_name" content="E-brochures"/>

        <meta property="og:description" content="<?php echo $config['description']; ?>, view online or download PDF"/>

    



       <script type="text/javascript">var eBrochureConfig = <?php echo $ebrochure_config; ?>;</script>

        

        <?php 

        $host = $_SERVER['HTTP_HOST']; 

        // echo $host;

         //if($host == "tennis.com.au" or $host == "ebrochure.tennis.com.au") {

       /* if($host == "e-brochures.com.au" or $host == "read.e-brochures.com.au" or $host == "prospectus.steadfastconvention.com" or $host == "steadfastconvention.com" ) {

        $gtagtracker = $config['analytics']['client_tracker'];

        }

        else {

        $gtagtracker = $config['analytics']['eb_tracker'];   

        }*/

        $gtagtracker = 'K8ZDKHZ';

        ?>



        <!-- Global site tag (gtag.js) - Google Analytics -->

        <!-- <script async src="https://www.googletagmanager.com/gtag/js?id=<?php echo $gtagtracker; ?>"></script> -->
        <script>
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          //gtag('js', new Date());
          //gtag('config', '<?php echo $gtagtracker; ?>');
        </script>


<script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','GTM-K8ZDKHZ');</script>
<!-- End Google Tag Manager -->




        <?php if ($config['analytics']['enabled']): ?>

            <script type="text/javascript">

              /*var _gaq = _gaq || [];

              _gaq.push(['_setAccount', '<?php echo $config['analytics']['eb_tracker']; ?>']);

              _gaq.push(['_trackPageview']);

            

              (function() {

                var ga = document.createElement('script'); ga.type = 'text/javascript'; ga.async = true;

                ga.src = ('https:' == document.location.protocol ? 'https://ssl' : 'http://www') + '.google-analytics.com/ga.js';

                var s = document.getElementsByTagName('script')[0]; s.parentNode.insertBefore(ga, s);

              })();*/

            </script>

            <?php endif; ?>



        <!-- import js and css for video plugin -->

        <link type="text/css" rel="stylesheet" href="https://vjs.zencdn.net/4.12/video-js.css" />

        <script src="https://vjs.zencdn.net/4.12/video.js"></script>

        <!-- colors -->

        <style>

            .icon:before {color: <?php echo $config['nav_buttons_color']; ?> !important;}

            .eb-header .eb-controls .dropdown-menu, .eb-header .eb-share-dropdown:before {background-color: <?php echo $config['nav_buttons_color']; ?>;}

            .eb-header .eb-toc-dropdown:before {background-color: <?php echo $config['nav_buttons_color']; ?>;}

            .eb-thumbnails-wrap .flickity-page-dots .dot {background-color: <?php echo $config['nav_buttons_color']; ?>;}

             /* #fullsize-navigation {background-color: <?php echo $config['bg_color']; ?>;}*/



             #fullsize-navigation {background-color: #000000;}



            body {background-color: <?php echo $config['bg_color']; ?> !important;}

            .eb-overlay {background-color: <?php echo $config['bg_color']; ?>;}



            .eb-current-page {color: <?php echo $config['current_page_text_color']; ?>;}



            <?php for($j = 1; $j < 10; $j += 0.1) { $text = str_replace('.', '', sprintf('%s', $j)); ?>

            .animated.delay-<?php echo $text; ?>s { -webkit-animation-delay: <?php echo $j; ?>s; animation-delay: <?php echo $j; ?>s; }

            <?php } ?>

            .eb-header .eb-share-dropdown>li>a { color: #fff; }

            .eb-header .eb-share-dropdown>li>a:hover { color: #fff; }

            .eb-video { transition: .2s all; z-index: 9; }

            .eb-video:hover, .eb-link:hover { background: rgba(255, 255, 255, 0.15); }

             

             /* development highlights 

             a.eb-video {background-color: #FF0000; opacity: 0.5;}

             a.eb-link {background-color: #FF0000; opacity: 0.5;}*/



             a.t12-menu-link:hover { background-color: rgba(255, 255, 255, 0.15); }

             .menu-link:hover, .menu-ot-link:hover { background-color: rgba(0, 0, 0, 0.15); }

        </style>

        <link rel="preconnect" href="https://fonts.googleapis.com">

<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>

<!-- <link href="https://fonts.googleapis.com/css2?family=Open+Sans:ital,wght@0,300..800;1,300..800&display=swap" rel="stylesheet"> -->

<!-- <link rel="stylesheet" href="https://use.typekit.net/ihn7ihg.css"> -->

<!-- <link href="https://fonts.googleapis.com/css2?family=Fira+Sans+Condensed:wght@400;600&display=swap" rel="stylesheet"> -->

    </head>



    <body class="css3-transitions first-page">



        <div id="fullsize-navigation">

            <a href="javascript:void(0);" class="close-btn">&times;</a>

            <div class="container">

                <div class="row">

                    <div class="col-md-8 col-md-offset-2">

                        <div class="col-md-12">

                            <h3>Table of contents</h3>

                        </div>

                        <?php $divideToCols = ceil(sizeof($config['toc']) / $config['nav_columns']); ?>

                        <?php for ($i = 0; $i < $config['nav_columns']; $i++) { ?>

                            <div class="col-md-<?php echo 12 / $config['nav_columns']; ?>">

                                <ul>

                                    <?php for ($j = ($divideToCols * $i); $j < ($divideToCols * ($i + 1)); $j++) { ?>

                                        <li style="text-align: left;" class="<?php echo $config['toc'][$j]['class']; ?>">

                                            <a href="#page-<?php echo $config['toc'][$j]['page']; ?>" data-goto-page="<?php echo $config['toc'][$j]['page']; ?>"><?php echo $config['toc'][$j]['title']; ?></a>

                                        </li>

                                    <?php } ?>

                                </ul>

                            </div>

                        <?php } ?>

                    </div>

                </div>

            </div>

        </div>



        <header class="eb-header">

<div id="preload">

<img class="hidden-img" src="assets-additional/p01-01.png" style="width: 440px;top: 0px;left: 0px;">

<img class="hidden-img" src="assets-additional/p01-02.png" style="width: 440px;top: 0px;left: 0px;">

<img class="hidden-img" src="assets-additional/p01-03.png" style="width: 440px;top: 0px;left: 0px;">

<img class="hidden-img" src="assets-additional/p01-04.png" style="width: 440px;top: 0px;left: 0px;">

<img class="hidden-img" src="content-master/normal/page-001.jpg" style="width: 440px;top: 0px;left: 0px;">

</div>

            <div class="eb-logo">

                <a href="https://e-brochures.com.au/" title="Logo" target="_blank"><img class="main_logo" src="assets/images/elements/ebrochure-logo_white.svg" alt="E-Brochures"></a>

            </div>



            <nav class="eb-controls eb-main-controls">



                <ul>

                    <li><button class="icon icon-fullscreen controls-main eb-action-toggle-fullscreen">Fullscreen</button></li>

                    <li class="dropdown" id="ebTOC">

                        <button class="icon icon-toc controls-main eb-action-toggle-toc" onclick="showNavigationWindow();">Contents</button>

                        <ul class="dropdown-menu eb-toc-dropdown">

                            <?php foreach($config['toc'] as $link) : ?>

                            <li><a href="#page-<?php echo $link['page']; ?>" data-goto-page="<?php echo $link['page']; ?>"

                                class="<?php echo (array_key_exists('class', $link) ? $link['class'] : '' ); ?>"><?php echo $link['title']; ?></a></li>

                            <?php endforeach; ?>

                        </ul>

                    </li>

                    <li><button class="icon icon-thumbs controls-main eb-action-toggle-thumbs">Thumbnails</button></li>

                    <li><button class="icon icon-zoom-in controls-main eb-action-toggle-zoom">Zoom</button></li>

                    <li class="dropdown" id="ebShare">

                        <button class="icon icon-share controls-main eb-action-toggle-share" data-toggle="dropdown" data-target="#ebShare">Share</button>

                        <ul class="dropdown-menu eb-share-dropdown">

                            <li><a class="eb-share" data-platform="Facebook" href="https://www.facebook.com/dialog/feed?app_id=367882796666139&link=<?php echo $config['url']; ?>&picture=<?php echo $config['fb_thumbnail']; ?>&name=<?php echo $config['client'] . ' - ' . $config['title']; ?>&description=E-Brochure&redirect_uri=http://apps.facebook.com/e-brochures_com_au" target="_blank" title="Share on Facebook">Share on Facebook</a></li>

                            <li><a class="eb-share" data-platform="Twitter" href="http://twitter.com/?status=<?php echo urlencode($config['client'] . ' - ' . $config['title'] . ' | ' . $config['url']); ?>" target="_blank" title="Share on Twitter">Share on Twitter</a></li>

                            <li><a class="eb-share" data-platform="SendToFriend" id="sendtofriend-open" data-toggle="modal" data-target="#sendToFriendModal">Send to Friend</a> <!-- 2020-10 update -->

                            <li class="divider"></li>

                            <li><a class="download-pdf" href="<?php echo $config['pdf_url']; ?>" target="_blank"><strong>Download PDF</strong></a></li>

                        </ul>

                    </li>

                    <!-- <li class="eb-btn-fullscreen"><button class="icon icon-fullscreen controls-main eb-action-fullscreen">Fullscreen</button></li> -->

                </ul>



            </nav>



        </header>



        <div id="ebContainer"></div>



        <button class="eb-page-nav eb-page-prev icon icon-prev-page eb-action-prev-page">Previous Page</button>

        <button class="eb-page-nav eb-page-next icon icon-next-page eb-action-next-page">Next Page</button>



        <div class="eb-overlay" id="ebOverlay"></div>



        <div class="eb-zoom-wrap" id="ebZoomWrap">



            <header class="eb-header">



                 <div class="eb-logo">

                <a href="https://e-brochures.com.au/" title="E-Brochures" target="_blank"><img class="main_logo" src="assets/images/elements/eblogo-2020.svg" alt="E-Brochures"></a>

            </div>



                <nav class="eb-controls">

                    <ul>

                        <li><button class="icon icon-prev-page-sml eb-action-prev-page">Previous Page</button></li>

                        <li><button class="icon icon-next-page-sml eb-action-next-page">Next Page</button></li>

                        <li><button class="icon icon-zoom-in eb-action-zoom-in">Zoom In</button></li>

                        <li><button class="icon icon-zoom-out eb-action-zoom-out">Zoom Out</button></li>

                        <li><button class="icon icon-close eb-action-close-zoom">Close</button></li>

                    </ul>

                </nav>



                <div class="eb-header-bg"></div>



            </header>



            <div class="eb-zoom" id="ebZoom"></div>

        </div>



        <footer class="eb-footer" style="display:none;">

            <div class="eb-logo">

                <a href="https://e-brochures.com.au/" title="E-Brochures" target="_blank"><img class="main_logo" src="assets/images/elements/eblogo-2020.svg" alt="E-Brochures"></a>

            </div>

        </footer>



        <!-- Send to friend modal with iframe  -->

        <div class="modal fade" id="sendToFriendModal" class="sendToFriendModal" tabindex="-1" role="dialog" aria-labelledby="sendToFriendModal" aria-hidden="true">

            <div class="modal-dialog">

                <div class="modal-content">

                    <div class="modal-header">

                        <button type="button" class="close" data-dismiss="modal" aria-hidden="true">&times;</button>

                    </div>

                    <div class="modal-body">

                        <?php

                            $base_url = rawurlencode($config['url']);

                            $title = rawurlencode($config['title']);

                            $client = rawurlencode($config['client']);

                        ?>



                        <iframe id="sendtofriend-iframe" class="sendtofriend-iframe" src="//e-brochures.com.au/send2friend?client=<?php echo $client; ?>&title=<?php echo $title; ?>&base_url=<?php echo $base_url; ?>"

                        width="550" height="580" frameBorder="0" scrolling="yes"></iframe>



                    </div>

                </div>

            </div>

        </div>





        <div class="eb-thumbnails-wrap" id="ebThumbsWrap">



            <header class="eb-header">



                <div class="eb-logo">

                    <a href="https://www.e-brochures.com.au/" class="icon icon-eb-logo" target="_blank">E-Brochures</a>

                </div>



                <nav class="eb-controls">

                    <ul>

                        <li><button class="icon icon-close eb-action-close-thumbs">Close</button></li>

                    </ul>

                </nav>



            </header>



            <div class="eb-thumbnails" id="ebThumbs"></div>



        </div>



<script>

        function toggleSlides(slideId, slideClass) {

            var slide = document.querySelector(slideClass);

            var currentSlide = document.getElementById(slideId);

            if (slide) {

                slide.style.display = 'none';

                setTimeout(function() {

                    if (currentSlide.classList.contains('current-spread')) {

                        slide.style.display = 'block';

                    }

                }, 1200);

            }

        };



        function playVideoOnToggle(slideId, slideClass, videoClass) {

            var slide = document.querySelector(slideClass);

            var currentSlide = document.getElementById(slideId);

            var video = document.querySelector(videoClass);

            if (slide) {

                slide.style.display = 'none';

                setTimeout(function() {

                    if (currentSlide.classList.contains('current-spread')) {

                        slide.style.display = 'block';

                        //video.play();

                    }

                }, 1100);

            }

        };

        document.addEventListener('DOMContentLoaded', function(e) {

            playVideoOnToggle('page6', '.flipcontent', '.flipcontent');

            toggleSlides('page6', '.flipcontent');

        });

        document.addEventListener('click', function(e) {

            if (e.target.classList.contains('eb-page-nav') || e.target.classList.contains('eb-thumbnail-link') || e.target.classList.contains('go-to-page')) {

                playVideoOnToggle('page6', '.flipcontent', '.flipcontent');



                //toggleSlides('page2', '.video2__holder');

            }

        });

    </script>

        <script src="assets/js/main.js?v=0.0.6"></script>

    </body>



</html>

