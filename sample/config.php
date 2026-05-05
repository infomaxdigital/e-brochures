
<?php
$config = array(

    // client

    'client' => 'MMR Interactive Brochures',
    'title' => 'MMR Interactive Brochures',
    'description' => 'e-Brochure',
    'url' => 'https://www.e-brochures.com.au/sample',
    'client_url' => 'https://www.mmr.com.au/',

    // social

    'fb_url' => 'https://www.facebook.com/eBrochures/', // modify
    'tw_url' => 'none', // modify
    'fb_thumbnail' => 'https://www.e-brochures.com.au/sample/content-master/large/page-001.jpg',
    //'pdf_url' => 'https://prospectus.steadfastconvention.com/pdf.pdf',
     
     'pdf_url' => 'https://www.e-brochures.com.au/sample/eBrochure_Brochure_Animations_Markups.pdf',
    'incompatible_url' => 'https://www.e-brochures.com.au/sample/incompatible.php',
    'favicon' => false, // modify
    'incompatible_logo' => true,

    // Theme colors

    'nav_buttons_color' => '#ffffff', // navigation buttons, icons color
    'bg_color' => '#000000', // background color
    'current_page_text_color' => '#ffffff', // in bottom current page text color

    // Navigation

    'nav_columns' => '1', // from 1 to 12

    // ebrochure 900x900

    'width' => 1191,
    'height' => 1486,
    'pages' => 16,
    'page_options' => array() ,
    'use_html_pages' => true,
    'use_page_backgrounds' => true, // should we use the default assets/images/pages/page-xxx.jpg as the page background
    'thumbnails' => array(
        'width' => 342,
        'height' => 484,
    ) ,

    'pages_type' => array( // custom1 or master3
        'page1' => 'master1',
        'page2' => 'master2',
        'page3' => 'master3',
        'page4' => 'master4',
        'page5' => 'master5',
        'page6' => 'master6',
        'page7' => 'master7',
        'page8' => 'master8',
        'page9' => 'master9',
        'page10' => 'master10',
        'page11' => 'master11',
        'page12' => 'master12',
        'page13' => 'master13',
        'page14' => 'master14',
        'page15' => 'master15',
        'page16' => 'master16',
        ),
    
    'analytics' => array(
        'enabled' => false, // if you want to turn off analytics make that value to 'false'
        'eb_tracker' => 'G-K8ZDKHZ', // not used, send stats to nowhere
        'client_tracker' => 'G-K8ZDKHZ', // UA-66847628-10 - tennis, UA-5333835-9 - eBR
    ) ,
    'toc' => array(
        array('page' => 1, 'class' => 'heading', 'title' => 'Home') ,
        array('page' => 2, 'class' => 'heading', 'title' => 'Welcome') ,
        array('page' => 2, 'class' => 'heading', 'title' => 'Contents') ,
        array('page' => 5, 'class' => 'heading', 'title' => 'Bring it to life with animation') ,
        array('page' => 6, 'class' => 'heading', 'title' => 'Made to be shared') ,
        array('page' => 7, 'class' => 'heading', 'title' => 'Know what’s working') ,
        array('page' => 7, 'class' => 'heading', 'title' => 'Control who sees what') ,
        array('page' => 8, 'class' => 'heading', 'title' => 'Create a visual story') ,
        array('page' => 10, 'class' => 'heading', 'title' => 'Lights, camera, action') ,
        array('page' => 11, 'class' => 'heading', 'title' => 'Link it all together') ,
        array('page' => 12, 'class' => 'heading', 'title' => 'Your world, clickable'),
        array('page' => 13, 'class' => 'heading', 'title' => 'Folding folders'),
        array('page' => 14, 'class' => 'heading', 'title' => 'Bring your data to life'), 
        array('page' => 15, 'class' => 'heading', 'title' => 'Want one like this?')
    ) ,
);
