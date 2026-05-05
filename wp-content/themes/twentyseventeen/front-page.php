<?php
/**
 * The front page template file
 *
 * If the user has selected a static page for their homepage, this is what will
 * appear.
 * Learn more: https://developer.wordpress.org/themes/basics/template-hierarchy/
 *
 * @package WordPress
 * @subpackage Twenty_Seventeen
 * @since Twenty Seventeen 1.0
 * @version 1.0
 */

get_header(); ?>

<div id="primary" class="content-area">
	<section class="s-home-hero pt-120 pb-120">
        <div class="container">
            <div class="row">
                <div class="col-md-12 col-lg-6 text-col">
                    <div class="text-wrapper">
                        <h1><?php echo get_field('home_hero_section_title'); ?></h1>
                        <?php echo get_field('home_hero_section_description'); ?>
                        <div class="btn-section">
                            <a href="<?php echo get_field('home_hero_button_one_link'); ?>" class="btn-primary"><?php echo get_field('home_hero_button_one_text'); ?> <img src="<?php echo get_template_directory_uri(); ?>/assets/images/arrow_outward.svg"></a>
                            <a href="<?php echo get_field('home_hero_button_two_link'); ?>" class="btn-primary"><?php echo get_field('home_hero_button_two_text'); ?> <img src="<?php echo get_template_directory_uri(); ?>/assets/images/arrow_outward.svg"></a>
                        </div>
                    </div>
                </div>
                <div class="col-md-12 col-lg-6">
                    <script>
                        // Tell JS the correct path to your animation assets
                        var assetPath_hero = "<?php echo get_template_directory_uri(); ?>/assets/animation/homehero/";
                    </script>
                    <script>
(function(){
    let canvas, stage, exportRoot, anim_container, dom_overlay_container;

    function initHomeHeroAnimation() {
        canvas = document.getElementById("homehero_canvas");
        anim_container = document.getElementById("homehero_animation_container");
        dom_overlay_container = document.getElementById("homehero_dom_overlay_container");

        var comp = AdobeAn.getComposition("E1AA5C9B81EC5F47883A959C02786722");
        var lib = comp.getLibrary();
        var loader = new createjs.LoadQueue(false);

        loader.on("fileload", e => handleFileLoad(e, comp));
        loader.on("complete", e => handleComplete(e, comp));
        loader.loadManifest(lib.properties.manifest);
    }

    function handleFileLoad(evt, comp) {
        var images = comp.getImages();
        if (evt.item.type === "image") images[evt.item.id] = evt.result;
    }

    function handleComplete(evt, comp) {
        var lib = comp.getLibrary();
        var ss = comp.getSpriteSheet();
        var queue = evt.target;

        lib.ssMetadata.forEach(meta => {
            ss[meta.name] = new createjs.SpriteSheet({
                images: [queue.getResult(meta.name)],
                frames: meta.frames
            });
        });

        exportRoot = new lib.AnimationTest();
        stage = new lib.Stage(canvas);

        stage.addChild(exportRoot);
        createjs.Ticker.framerate = lib.properties.fps;
        createjs.Ticker.on("tick", stage);

        resizeCanvas();
        window.addEventListener("resize", resizeCanvas);

        AdobeAn.compositionLoaded(lib.properties.id);
    }

    function resizeCanvas() {
        var lib = AdobeAn.getComposition("E1AA5C9B81EC5F47883A959C02786722").getLibrary();

        let containerWidth = anim_container.offsetWidth;
        let scale = containerWidth / lib.properties.width;
        let newHeight = lib.properties.height * scale;
        let ratio = window.devicePixelRatio || 1;

        canvas.width = containerWidth * ratio;
        canvas.height = newHeight * ratio;
        canvas.style.width = containerWidth + "px";
        canvas.style.height = newHeight + "px";

        anim_container.style.height = newHeight + "px";
        dom_overlay_container.style.height = newHeight + "px";

        stage.scaleX = stage.scaleY = scale * ratio;
        stage.update();
    }

    window.addEventListener("DOMContentLoaded", initHomeHeroAnimation);
})();
</script>



                    <div class="img-wrapper">
                      <div id="homehero_animation_container" class="animation_container" >
                        <canvas id="homehero_canvas" class="canvas_container"></canvas>
                        <div id="homehero_dom_overlay_container" class="animation_dom_container"></div>
                      </div>
                </div>

    </div>
            </div>
        </div>
    </section>

    <section class="s-home-experience pb-120"  data-aos="fade-up" data-aos-duration="3000">
        <div class="container">
            <div class="row">
                <div class="col-md-12">
                    <div class="title-wrapper text-center">
                        <h2 class="common-heading mb-3"><?php echo get_field('home_exp_section_title'); ?></h2>
                        <?php echo get_field('home_exp_section_description'); ?>
                    </div>                    
                </div>
            </div>
            <div class="row box-row">
                <div class="col-md-12">
                    <!-- Slider main container -->
                        <div class="swiper experience-slider">
                          <!-- Additional required wrapper -->
                          <div class="swiper-wrapper">
                            <!-- Slides -->
                            <?php while( have_rows('experience_card') ): the_row(); ?>
                            <div class="swiper-slide">
                                <div class="box-section">
                                    <div class="img-wrapper">
                                        <?php $card_image = get_sub_field('card_image'); ?>
                                        <img src="<?php echo $card_image['url']; ?>" alt="<?php echo $card_image['alt']; ?>" class="img-fluid">
                                    </div>
                                    <div class="text-wrapper">
                                        <h3><?php echo get_sub_field('card_title'); ?></h3>
                                        <?php echo get_sub_field('card_description'); ?>
                                    </div>
                                </div>
                            </div>
                            <?php endwhile; ?>
                            

                          </div>
                          <div class="swiper-navigation">
                          <div class="swiper-button-prev experience-prev"><img src="<?php echo get_template_directory_uri(); ?>/assets/images/Group 827.svg"></div>
                          <div class="swiper-button-next experience-next"><img src="<?php echo get_template_directory_uri(); ?>/assets/images/Group 826.svg"></div>
                        </div>
                        </div>
                        
                </div>
            </div>
        </div>
    </section>

    <section class="s-home-brochure-feature mb-120"  data-aos="fade-up" data-aos-duration="3000">
        <div class="container">
            <div class="row">
                <div class="col-md-6">
                    <div class="text-wrapper">
                        <h2 class="common-heading"><?php echo get_field('home_brochure_section_title'); ?></h2>
                        <?php echo get_field('home_brochure_section_description'); ?>
                        <div class="btn-wrapper desktop-btn">
                        		<a href="<?php echo get_field('home_brochure_button_link'); ?>" class="btn-primary"><?php echo get_field('home_brochure_button_text'); ?> <img src="<?php echo get_template_directory_uri(); ?>/assets/images/arrow_outward.svg"></a>
                        </div>		
                        <div class="vector-img-wrapper">
                            <?php $home_brochure_section_small_image = get_field('home_brochure_section_small_image'); ?>
                            <img src="<?php echo $home_brochure_section_small_image['url']; ?>"  alt="<?php echo $home_brochure_section_small_image['alt']; ?>" class="img-fluid">
                        </div>
                    </div>
                </div>
                <div class="col-md-6">
                	<div class="img-wrapper">
                        <?php $home_brochure_section_large_image = get_field('home_brochure_section_large_image'); ?>
                		<img src="<?php echo $home_brochure_section_large_image['url']; ?>"  alt="<?php echo $home_brochure_section_large_image['alt']; ?>" class="img-fluid">
                	</div>
                    <div class="btn-wrapper mobile-btn">
                                <a href="<?php echo get_field('home_brochure_button_link'); ?>" class="btn-primary"><?php echo get_field('home_brochure_button_text'); ?> <img src="<?php echo get_template_directory_uri(); ?>/assets/images/arrow_outward.svg"></a>
                    </div>
                </div>
            </div>
        </div>
    </section>

    <section class="s-home-partner pb-120">
    	<div class="container">
    		<div class="row">
    			<div class="col-md-12" data-aos="fade-up" data-aos-duration="3000">
    				<div class="title-wrapper text-center">
    					<h2 class="common-heading"><?php echo get_field('home_partner_section_title'); ?></h2>
    				</div>
    			</div>
    		</div>
    		<div class="row partners-box-row" data-aos="fade-up" data-aos-duration="3000">
    			<div class="col-md-12">
                    <div class="swiper-wrapper-wrapper">
                      <!-- Custom Navigation Arrows -->
                      <div class="swiper-button-prev custom-prev">
                        <img src="<?php echo get_template_directory_uri(); ?>/assets/images/Group 827.svg">
                      </div>
    				<div class="swiper partner-slider">
                          <!-- Additional required wrapper -->
                          <div class="swiper-wrapper">
                            <!-- Slides -->
                            <?php while( have_rows('home_partner_list') ): the_row(); 
                                $partner_image = get_sub_field('partner_image');
                            ?>
                            <div class="swiper-slide">
                                <div class="box-section">
                                    <a href="<?php echo get_sub_field('partner_brochure_link'); ?>" target="_blank"><img src="<?php echo $partner_image['url']; ?>" alt="<?php echo $partner_image['alt']; ?>" class="img-fluid"></a>
                                </div>
                            </div>
                             <?php endwhile; ?>
                            
                          </div>
                          
                    </div>
                    <div class="swiper-button-next custom-next">
                        <img src="<?php echo get_template_directory_uri(); ?>/assets/images/Group 826.svg">
                      </div>
                    </div>
    			</div>
    		</div>
    		<div class="row partner-logo-row" data-aos="fade-up" data-aos-duration="3000">
    			<div class="container">
    				<div class="row">
    					<div class="col-md-12">
    						<div class="swiper logo-slider">
                          			<!-- Additional required wrapper -->
                          		<div class="swiper-wrapper">
                            		<!-- Slides -->
                                    <?php 
                                    $home_partner_logo_list = get_field('home_partner_logo_list');
                                    foreach($home_partner_logo_list as $logo_list){
                                    ?>
	                            	<div class="swiper-slide">
	                                	<div class="box-section">
	                                    	<img src="<?php echo $logo_list['url']; ?>" alt="<?php echo $logo_list['alt']; ?>" class="img-fluid">
	                                	</div>
	                            	</div>
                                    <?php } ?>
		                            
                          </div>
                    </div>
    					</div>
    				</div>
    			</div>
    		</div>
    		<div class="row btn-row" data-aos="fade-up" data-aos-duration="3000">
    			<div class="col-md-12">
    				<div class="btn-wrapper text-center">
    					<a href="<?php echo get_field('home_partner_button_link'); ?>" class="btn-primary"><?php echo get_field('home_partner_button_text'); ?> <img src="<?php echo get_template_directory_uri(); ?>/assets/images/arrow_outward.svg"></a>
    				</div>
    			</div>
    		</div>
    	</div>
    </section>

    <section class="s-home-testimonials pb-120" data-aos="fade-up" data-aos-duration="3000">
    	<div class="container">
    		<div class="row">
    			<div class="col-md-12">
    				<div class="title-section text-center mb-5">
    					<h2 class="common-heading"><?php echo get_field('home_testi_section_title'); ?></h2>
    				</div>
    			</div>
    		</div>
    		<div class="row testimonials-box">
    			<div class="col-md-12">
    				<div class="swiper-wrapper-wrapper">
                      <!-- Custom Navigation Arrows -->
                      <div class="swiper-button-prev custom-prev">
                        <img src="<?php echo get_template_directory_uri(); ?>/assets/images/Group 827.svg">
                      </div>

                      <div class="swiper testimonials-slider">
                        <div class="swiper-wrapper">
                          <?php while( have_rows('testimonials_list') ): the_row(); 
                            $testimonials_logo = get_sub_field('testimonials_logo');
                          ?>
                            <div class="swiper-slide">
                              <div class="box-section">
                                <div class="text-wrapper">
                                  <p><?php echo get_sub_field('testimonials_text'); ?></p>
                                </div>
                                <div class="testi-info">
                                  <div class="testi-img">
                                    <img src="<?php echo $testimonials_logo['url']; ?>" alt="<?php echo $testimonials_logo['alt']; ?>" class="img-fluid">
                                  </div>
                                  <div class="testi-person-name">
                                    <h3><?php echo get_sub_field('testimonials_name_'); ?></h3>
                                    <p><?php echo get_sub_field('testimonials_desgination'); ?></p>
                                  </div>
                                </div>
                              </div>
                            </div>
                          <?php endwhile; ?>
                        </div>
                      </div>

                      <div class="swiper-button-next custom-next">
                        <img src="<?php echo get_template_directory_uri(); ?>/assets/images/Group 826.svg">
                      </div>
                    </div>
    			</div>
    		</div>
    	</div>
    </section>

    <section class="s-home-feature pb-120"  data-aos="fade-up" data-aos-duration="3000">
    	<div class="container">
    		<div class="row align-items-center">
    <div class="col-md-12 col-lg-6">
                    <script>
                        // Tell JS the correct path to your animation assets
                        var assetPath = "<?php echo get_template_directory_uri(); ?>/assets/animation/home/";
                    </script>

                    <div class="img-wrapper">
                      <div id="home_animation_container" class="animation_container">
                        <canvas id="home_canvas" class="canvas_container"></canvas>
                        <div id="home_dom_overlay_container" class="animation_dom_container"></div>
                      </div>
                    </div>
                    <script>
(function(){
    let canvas, stage, exportRoot, anim_container, dom_overlay_container;

    function initHomeAnimation() {
        canvas = document.getElementById("home_canvas");
        anim_container = document.getElementById("home_animation_container");
        dom_overlay_container = document.getElementById("home_dom_overlay_container");

        var comp = AdobeAn.getComposition("4FFB2FCF9DC1B44B99C2487E70F388EE");
        var lib = comp.getLibrary();
        var loader = new createjs.LoadQueue(false);

        loader.on("fileload", e => handleFileLoad(e, comp));
        loader.on("complete", e => handleComplete(e, comp));
        loader.loadManifest(lib.properties.manifest);
    }

    function handleFileLoad(evt, comp) {
        var images = comp.getImages();
        if (evt.item.type === "image") images[evt.item.id] = evt.result;
    }

    function handleComplete(evt, comp) {
        var lib = comp.getLibrary();
        var ss = comp.getSpriteSheet();
        var queue = evt.target;

        lib.ssMetadata.forEach(meta => {
            ss[meta.name] = new createjs.SpriteSheet({
                images: [queue.getResult(meta.name)],
                frames: meta.frames
            });
        });

        exportRoot = new lib.HomeIllustration2_730x730();
        stage = new lib.Stage(canvas);

        stage.addChild(exportRoot);
        createjs.Ticker.framerate = lib.properties.fps;
        createjs.Ticker.on("tick", stage);

        resizeCanvas();
        window.addEventListener("resize", resizeCanvas);

        AdobeAn.compositionLoaded(lib.properties.id);
    }

    function resizeCanvas() {
        var lib = AdobeAn.getComposition("4FFB2FCF9DC1B44B99C2487E70F388EE").getLibrary();

        let containerWidth = anim_container.offsetWidth;
        let scale = containerWidth / lib.properties.width;
        let newHeight = lib.properties.height * scale;
        let ratio = window.devicePixelRatio || 1;

        canvas.width = containerWidth * ratio;
        canvas.height = newHeight * ratio;
        canvas.style.width = containerWidth + "px";
        canvas.style.height = newHeight + "px";

        anim_container.style.height = newHeight + "px";
        dom_overlay_container.style.height = newHeight + "px";

        stage.scaleX = stage.scaleY = scale * ratio;
        stage.update();
    }

    window.addEventListener("DOMContentLoaded", initHomeAnimation);
})();
</script>
    </div>

    <div class="col-md-12 col-lg-6">
        <div class="text-wrapper">
            <h2 class="common-heading"><?php echo get_field('home_why_section_title'); ?></h2>
            <div class="box-wrapper">
                <?php while( have_rows('home_why_features_card') ): the_row(); ?>
                <div class="box">
                    <div class="img-box">
                        <img src="<?php echo get_template_directory_uri(); ?>/assets/images/Group 665.png" class="img-fluid">
                    </div>
                    <div class="text-box">
                        <h3><?php echo get_sub_field('card_title'); ?></h3>
                        <?php echo get_sub_field('card_description'); ?>
                    </div>  
                </div>
                <?php endwhile; ?>
            </div>
        </div>
    </div>
</div>
    	</div>
    </section>
    <section class="s-home-form pt-120 pb-120">
    	<div class="container">
    		<div class="row">
    			<div class="col-md-6">
    				<div class="text-wrapper">
    					<h2 class="common-heading mb-4"><?php echo get_field('home_form_section_title'); ?></h2>
    					<?php echo get_field('home_form_section_description'); ?>
    					<div class="btn-wrapper">
                        
    						<a href="<?php echo get_field('home_form_button_link'); ?>" class="btn-primary"><?php echo get_field('home_form_button_text'); ?> <img src="<?php echo get_template_directory_uri(); ?>/assets/images/arrow_outward.svg"></a>
    					</div>
    				</div>
    			</div>
    			<div class="col-md-4 mx-auto">
    				<div class="question-form">
    					<?php echo do_shortcode(get_field('home_footer_form_shortcode')); ?>
    				</div>
    			</div>
    		</div>
    	</div>
    </section>
</div><!-- #primary -->

<?php
get_footer();
