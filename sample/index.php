<?php
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PATCH, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Origin, Content-Type, X-Auth-Token');

    $compatible_browser = true;

    // check IE version
    if(preg_match('/^(?i)msie [1-8]$/',$_SERVER['HTTP_USER_AGENT'])) $compatible_browser = false;

    //$compatible_browser = false;

    // config
    require('config.php');

    if(! $compatible_browser)
    {

        // display incompatible message
        //include('incompatible.php');
		header("Location: " .$config['impcompatible_url']);

    }
    else
    {
        // generate html pages array in config
        $toPagesConfig = [];
        for ($p = 0; $p < $config['pages']; $p++) {

            $page_num = str_pad($p + 1, 3, '0', STR_PAD_LEFT);

            $page_num_no_zeros = $p+1;
            $pageType = $config['pages_type']['page'.$page_num_no_zeros];

            $typeNumber = (int) filter_var($pageType, FILTER_SANITIZE_NUMBER_INT);
            $page_num_new = str_pad($typeNumber, 3, '0', STR_PAD_LEFT);

            $typeString = preg_replace('/[0-9]+/', '', $pageType);
            $custom_page_url = 'content-'.$typeString.'/pages/page-' . $page_num_new . '.html';

            // if (in_array($page_num, $config['pages_custom'])) {
            //     $custom_page_url = 'content-custom/pages/page-' . $page_num . '.html';
            // } else {
            //     $custom_page_url = 'content-master/pages/page-' . $page_num . '.html';
            // }

            if (file_exists($custom_page_url)) {
                $config['page_options'][$page_num] = array('pageURL' => $custom_page_url);
            }
        }

        $nn = 2;
        // var_dump($config['pages_type']['page'.$nn]);

        // generate pages array
        $pages = array();
    
        for($p=0; $p < $config['pages']; $p++) :
    
            $page_num = str_pad($p+1, 3, '0', STR_PAD_LEFT);

            $page_num_no_zeros = $p+1;
            $pageType = $config['pages_type']['page'.$page_num_no_zeros];

            $typeNumber = (int) filter_var($pageType, FILTER_SANITIZE_NUMBER_INT);
            $page_num_new = str_pad($typeNumber, 3, '0', STR_PAD_LEFT);

            $typeString = preg_replace('/[0-9]+/', '', $pageType);
            

            $page = array(
                'pageBG' => ($config['use_page_backgrounds']) ? 'content-'.$typeString.'/normal/page-' . $page_num_new . '.jpg' : false,
                'thumb' => 'content-'.$typeString.'/thumbs/page-' . $page_num_new . '.jpg',
                'type' => 'content-'.$typeString,
                'template_number' => $typeNumber
            );

            // set page URL
            $custom_page_url = (isset($config['page_options'][$page_num]['pageURL'])) ? $config['page_options'][$page_num]['pageURL'] : false;
            if( $config['use_html_pages'] || $custom_page_url ) :
                $page['pageURL'] = ($custom_page_url) ? $custom_page_url : 'content-'.$typeString.'/pages/page-' . $page_num_new . '.html';
            endif;

            // if (in_array($page_num, $config['pages_custom'])) {

            //     $page = array(
            //         'pageBG' => ($config['use_page_backgrounds']) ? 'content-custom/normal/page-' . $page_num . '.jpg' : false,
            //         'thumb' => 'content-custom/thumbs/' . $page_num . '.jpg',
            //         'type' => 'content-custom'
            //     );

            //     // set page URL
            //     $custom_page_url = (isset($config['page_options'][$page_num]['pageURL'])) ? $config['page_options'][$page_num]['pageURL'] : false;
            //     if( $config['use_html_pages'] || $custom_page_url ) :
            //         $page['pageURL'] = ($custom_page_url) ? $custom_page_url : 'content-custom/pages/page-' . $page_num . '.html';
            //     endif;

            // } else {

            //     $page = array(
            //         'pageBG' => ($config['use_page_backgrounds']) ? 'content-master/normal/page-' . $page_num . '.jpg' : false,
            //         'thumb' => 'content-master/thumbs/' . $page_num . '.jpg',
            //         'type' => 'content-master'
            //     );

            //     // set page URL
            //     $custom_page_url = (isset($config['page_options'][$page_num]['pageURL'])) ? $config['page_options'][$page_num]['pageURL'] : false;
            //     if( $config['use_html_pages'] || $custom_page_url ) :
            //         $page['pageURL'] = ($custom_page_url) ? $custom_page_url : 'content-master/pages/page-' . $page_num . '.html';
            //     endif;

            // }
    
            // set page options
            if(isset($config['page_options'][$page_num])) :
                $page = array_merge($page, $config['page_options'][$page_num]);
            endif;
    
            $pages[] = $page;
    
        endfor;

        $ebrochurePages = json_encode($pages);
    
        // generate ebrochure config
        $ebrochure_config = array();

        $ebrochure_config['ebURL'] = "'" . $config['url'] . "'";
        $ebrochure_config['ebClient'] = "'" . $config['client'] . "'";
        $ebrochure_config['ebTitle'] = "'" . $config['title'] . "'";
        $ebrochure_config['ebDescription'] = "'" . $config['description'] . "'";
        $ebrochure_config['pages'] = $ebrochurePages;
        $ebrochure_config['numPages'] = $config['pages'];
        $ebrochure_config['pageWidth'] = $config['width'];
        $ebrochure_config['pageHeight'] = $config['height'];
        $ebrochure_config['thumbWidth'] = $config['thumbnails']['width'];
        $ebrochure_config['thumbHeight'] = $config['thumbnails']['height'];
        $ebrochure_config['btnDownloadURL'] = "'" . $config['pdf_url'] . "'";
        $ebrochure_config['btnClientLogoURL'] = "'" . $config['client_url'] . "'";

        //$ebrochure_config = json_encode($ebrochure_config, JSON_UNESCAPED_SLASHES);

        $ebrochureJs = array();

        foreach($ebrochure_config as $key => $val) :
            $ebrochureJs[] = $key . ':' . $val;
        endforeach;

        $ebrochure_config = '{' . implode(',', $ebrochureJs) . '}';

        //echo $ebrochure_config; exit;

        // include main html file
        include('main.php');

    }

    exit;

?>