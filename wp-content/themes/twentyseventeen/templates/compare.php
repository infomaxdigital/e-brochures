<?php 
/*Template Name: Compare */
get_header()
?>
<section class="s-benifit-hero pt-60 pb-60">
        <div class="container">
            <div class="row">
                <div class="col-md-6 text-col">
                    <div class="text-wrapper">
                        <h1><?php echo get_field('compare_hero_section_title'); ?></h1>
                        <?php echo get_field('compare_hero_section_desciption'); ?>
                    </div>
                </div>
                <div class="col-md-6 img-col">
                    <script>
                        // Tell JS the correct path to your animation assets
                        var assetPath = "<?php echo get_template_directory_uri(); ?>/assets/animation/compare/";
                    </script>

                    <div class="img-wrapper text-center">
                        <div id="compare_animation_container" class="animation_container" >
                            <canvas id="compare_canvas" class="canvas_container"></canvas>
                            <div id="compare_dom_overlay_container" class="animation_dom_container"></div>
                        </div>
                    </div>
                    <script>
    var canvas, stage, exportRoot, anim_container, dom_overlay_container;

    function initExamplesAnimation() {
        canvas = document.getElementById("compare_canvas");
        anim_container = document.getElementById("compare_animation_container");
        dom_overlay_container = document.getElementById("compare_dom_overlay_container");

        var comp = AdobeAn.getComposition("4FFB2FCF9DC1B44B99C2487E70F388EE");
        var lib = comp.getLibrary();
        var loader = new createjs.LoadQueue(false);

        loader.addEventListener("fileload", function (evt) {
            handleFileLoad(evt, comp);
        });

        loader.addEventListener("complete", function (evt) {
            handleComplete(evt, comp);
        });

        loader.loadManifest(lib.properties.manifest);
    }

    function handleFileLoad(evt, comp) {
        var images = comp.getImages();
        if (evt.item.type === "image") {
            images[evt.item.id] = evt.result;
        }
    }

    function handleComplete(evt, comp) {
        var lib = comp.getLibrary();
        var ss = comp.getSpriteSheet();
        var queue = evt.target;
        var ssMetadata = lib.ssMetadata;

        for (i = 0; i < ssMetadata.length; i++) {
            ss[ssMetadata[i].name] = new createjs.SpriteSheet({
                images: [queue.getResult(ssMetadata[i].name)],
                frames: ssMetadata[i].frames
            });
        }

        exportRoot = new lib.CompareIllustration_730x720();
        stage = new lib.Stage(canvas);

        stage.addChild(exportRoot);
        createjs.Ticker.framerate = lib.properties.fps;
        createjs.Ticker.addEventListener("tick", stage);

        // ⭐ Fully responsive + Retina scaling (same as other optimized scripts)
        function resizeCanvas() {
            var containerWidth = anim_container.offsetWidth;

            var originalWidth = lib.properties.width;
            var originalHeight = lib.properties.height;

            // Determine how much to scale
            var scale = containerWidth / originalWidth;

            // Proportional height
            var newHeight = originalHeight * scale;

            // Retina
            var ratio = window.devicePixelRatio || 1;

            // High resolution canvas internal size
            canvas.width = containerWidth * ratio;
            canvas.height = newHeight * ratio;

            // CSS display size
            canvas.style.width = containerWidth + "px";
            canvas.style.height = newHeight + "px";

            // Scale stage content
            stage.scaleX = stage.scaleY = scale * ratio;

            // Prevent cutting / hiding
            anim_container.style.height = newHeight + "px";
            dom_overlay_container.style.height = newHeight + "px";

            stage.update();
        }

        resizeCanvas();
        window.addEventListener("resize", resizeCanvas);

        AdobeAn.compositionLoaded(lib.properties.id);
    }

    window.addEventListener("DOMContentLoaded", initExamplesAnimation);
</script>

                </div>
            </div>
        </div>
    </section>

    <section class="s-comapre-table pb-60" data-aos="fade-up" data-aos-duration="3000">
        <div class="container">
            <div class="row">
                <div class="col-md-12">
                    <div class="title-section">
                        <h2 class="common-heading"><?php echo  get_field('compare_table_section_title');
                        ?></h2>
                    </div>
                    <div class="table-scroll-container">
                    <div class="table-wrapper">
                        <table>
                            <tr>
                                <th class="maintable-head">Feature</th>
                                <th>eBrochures</th>
                                <th>Flipbooks</th>
                                <th>ISSUU Optimum</th>
                            </tr>
                             <?php while( have_rows('feature_comparison_table') ): the_row(); ?>
                            <tr>
                                <td class="maintable-head"><?php  echo get_sub_field('feature_name_'); ?></td>
                                <td>
                                    <?php if(get_sub_field('ebrochures')) { ?>
                                    <img src="<?php echo get_template_directory_uri(); ?>/assets/images/Group 740.svg" class="img-fluid"> Yes
                                    <?php }else{ ?>
                                    <img src="<?php echo get_template_directory_uri(); ?>/assets/images/Group 680.svg" class="img-fluid"> No    
                                    <?php } ?>
                                </td>
                                <td>
                                    <?php if(get_sub_field('flipbooks')) { ?>
                                    <img src="<?php echo get_template_directory_uri(); ?>/assets/images/Group 740.svg" class="img-fluid"> Yes
                                    <?php }else{ ?>
                                    <img src="<?php echo get_template_directory_uri(); ?>/assets/images/Group 680.svg" class="img-fluid"> No    
                                    <?php } ?>
                                </td>
                                <td>
                                    <?php if(get_sub_field('issuu_optimum')) { ?>
                                    <img src="<?php echo get_template_directory_uri(); ?>/assets/images/Group 740.svg" class="img-fluid"> Yes
                                    <?php }else{ ?>
                                    <img src="<?php echo get_template_directory_uri(); ?>/assets/images/Group 680.svg" class="img-fluid"> No    
                                    <?php } ?>
                                </td>
                            </tr>
                            <?php endwhile; ?>
                        </table>
                    </div>
                     <div class="table-navigation-mobile">
                        <div class="navigation-box">
                            <button class="scroll-btn left" aria-label="Scroll left"><img src="<?php echo get_template_directory_uri(); ?>/assets/images/Group 827.svg"></button>
                            <button class="scroll-btn right" aria-label="Scroll right"><img src="<?php echo get_template_directory_uri(); ?>/assets/images/Group 826.svg"></button>
                        </div>    
                     </div> 
                    </div>
                    <div class="btn-wrapper">
                            <a href="<?php echo  get_field('compare_table_button_link'); ?>" class="btn-primary"><?php echo  get_field('compare_table_button_text'); ?> <img src="<?php echo get_template_directory_uri(); ?>/assets/images/arrow_outward.svg"></a>
                        </div>
                </div>
            </div>
        </div>
    </section>
<?php get_footer() ?>